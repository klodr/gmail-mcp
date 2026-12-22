import { expect, it, vi } from "vitest";
import { OAuth2Client } from "google-auth-library";
import { gmail } from "@googleapis/gmail";
import {
  createQuotaOptions,
  runInToolCall,
  quotaRefusal,
  parseMaxRetryWaitMs,
} from "../src/quota.js";

const epoch = Date.UTC(2026, 11, 22);
function fixture({
  auth = "private-token" as string | OAuth2Client,
  statuses = [403, 200],
  reason = "rateLimitExceeded",
  header,
  message = "private-body",
  maxWaitMs = 45000,
  random = 0,
  sleep: customSleep,
  body,
}: {
  body?: string | null;
  auth?: string | OAuth2Client;
  statuses?: (number | Error)[];
  reason?: string;
  header?: string;
  message?: string;
  maxWaitMs?: number;
  random?: number;
  sleep?: (ms: number) => Promise<void>;
} = {}) {
  let time = epoch;
  const sleep = vi.fn(
    customSleep ??
      (async (ms: number) => {
        time += ms;
      }),
  );
  const log = vi.fn();
  const fetchImplementation = vi.fn(async () => {
    const status = statuses.shift() ?? 200;
    if (status instanceof Error) throw status;
    if (status !== 200 && body !== undefined)
      return new Response(body, {
        status,
        headers: { "content-type": "text/plain", "retry-after": "1" },
      });
    return Response.json(status === 200 ? {} : { error: { message, errors: [{ reason }] } }, {
      status,
      headers: header ? { "retry-after": header } : {},
    });
  });
  const client = gmail({
    version: "v1",
    auth,
    timeout: 10000,
    ...createQuotaOptions({ log, now: () => time, sleep, random: () => random, maxWaitMs }),
    fetchImplementation,
  });
  const call = (method = "GET") => {
    if (method === "POST")
      return client.users.messages.send({ userId: "me", requestBody: { raw: "private-body" } });
    if (method === "DELETE")
      return client.users.messages.delete({ userId: "me", id: "private-id" });
    if (method === "PUT")
      return client.users.labels.update({
        userId: "me",
        id: "private-id",
        requestBody: { name: "label" },
      });
    return client.users.messages.get({ userId: "me", id: "private-id" });
  };
  return { call, sleep, log, fetchImplementation };
}

it.each(["rateLimitExceeded", "userRateLimitExceeded"])(
  "retries GET and POST for %s",
  async (reason) => {
    for (const method of ["GET", "POST"]) {
      const f = fixture({ reason });
      await f.call(method);
      expect(f.fetchImplementation).toHaveBeenCalledTimes(2);
      expect(f.sleep).toHaveBeenCalledWith(1000);
    }
  },
);
it("leaves permission refusals untouched", async () => {
  const f = fixture({ reason: "insufficientPermissions" });
  await expect(f.call()).rejects.toThrow("private-body");
  expect(f.sleep).not.toHaveBeenCalled();
});
it.each([
  { header: "2", expected: 2000 },
  { header: "Tue, 22 Dec 2026 00:00:03 GMT", expected: 3000 },
  { message: "Retry after 2026-12-22T00:00:04.000Z", expected: 4000 },
  { header: "2", message: "Retry after 2026-12-22T00:00:04.000Z", expected: 4000 },
  { header: "0.1", expected: 1000 },
])("honors requested delay $expected", async ({ expected, ...opts }) => {
  const f = fixture(opts);
  await f.call();
  expect(f.sleep).toHaveBeenCalledWith(expected);
});
it.each([403, 429])("uses exponential jitter for %s", async (status) => {
  const f = fixture({ statuses: [status, status, status, 200], random: 0.5 });
  await f.call();
  expect(f.sleep.mock.calls.map(([ms]) => ms)).toEqual([1500, 2500, 4500]);
});
it.each([403, 429])("does not wait beyond the budget for %s", async (status) => {
  const f = fixture({ statuses: [status], header: "60" });
  const error = await f.call().catch((e) => e);
  expect(quotaRefusal(error)).toEqual({
    reason: "rateLimitExceeded",
    retryAt: "2026-12-22T00:01:00.000Z",
  });
  expect(f.fetchImplementation).toHaveBeenCalledTimes(1);
  expect(f.sleep).not.toHaveBeenCalled();
});
it("returns a retry time for a POST 429 without replay", async () => {
  const f = fixture({ statuses: [429] });
  await expect(f.call("POST")).rejects.toThrow(/Retry after/);
  expect(f.fetchImplementation).toHaveBeenCalledTimes(1);
});
it.each(["DELETE", "PUT", "POST"])("never replays uncertain %s writes", async (method) => {
  for (const status of [500, new Error("network"), new DOMException("timeout", "TimeoutError")]) {
    const f = fixture({ statuses: [status] });
    await expect(f.call(method)).rejects.toBeDefined();
    expect(f.fetchImplementation).toHaveBeenCalledTimes(1);
  }
});
it("keeps GET retries on 500", async () => {
  const f = fixture({ statuses: [500, 200] });
  await f.call();
  expect(f.fetchImplementation).toHaveBeenCalledTimes(2);
});
it("shares sequential waits within a tool call", async () => {
  const f = fixture({ statuses: [403, 200, 403], header: "1", maxWaitMs: 1000 });
  await runInToolCall({}, async () => {
    await f.call();
    await expect(f.call()).rejects.toThrow(/Retry after/);
  });
  expect(f.sleep).toHaveBeenCalledTimes(1);
});
it("separates tool call budgets and standalone request budgets", async () => {
  const f = fixture({
    statuses: [429, 200, 429, 200, 403, 200, 403, 200],
    header: "1",
    maxWaitMs: 1000,
  });
  await f.call();
  await f.call();
  await runInToolCall({}, () => f.call());
  await runInToolCall({}, () => f.call());
  expect(f.sleep).toHaveBeenCalledTimes(4);
});
it("counts overlapping concurrent waits once", async () => {
  const pending: (() => void)[] = [];
  const f = fixture({
    statuses: [403, 403, 200, 200],
    maxWaitMs: 1000,
    sleep: () => new Promise((resolve) => pending.push(resolve)),
  });
  const calls = runInToolCall({}, () => Promise.all([f.call(), f.call()]));
  await vi.waitFor(() => expect(pending).toHaveLength(2));
  pending.forEach((resolve) => resolve());
  await calls;
});
it("renews timeout signals", async () => {
  const f = fixture();
  await f.call();
  const calls = f.fetchImplementation.mock.calls as unknown as [unknown, { signal: AbortSignal }][];
  expect(calls[0][1].signal).not.toBe(calls[1][1].signal);
});
it.each([true, false])("reports progress only with a token (%s)", async (token) => {
  const f = fixture({ header: "11" });
  const sendNotification = vi.fn(async () => {});
  await runInToolCall({ _meta: token ? { progressToken: 0 } : {}, sendNotification }, () =>
    f.call(),
  );
  expect(sendNotification).toHaveBeenCalledTimes(token ? 3 : 0);
  if (token)
    expect(
      sendNotification.mock.calls.map(
        (call) => (call as unknown as [{ params: { progress: number } }])[0].params.progress,
      ),
    ).toEqual([1, 2, 3]);
});
it.each([403, 429])("stops a wait on abort (%s)", async (status) => {
  const controller = new AbortController();
  const sendNotification = vi.fn(async () => {});
  const f = fixture({
    statuses: [status],
    sleep: async () => {
      controller.abort();
    },
  });
  await expect(
    runInToolCall(
      { signal: controller.signal, _meta: { progressToken: "p" }, sendNotification },
      () => f.call(),
    ),
  ).rejects.toBeDefined();
  expect(f.fetchImplementation).toHaveBeenCalledTimes(1);
  expect(sendNotification).toHaveBeenCalledTimes(1);
});
it("ignores notification failures", async () => {
  const f = fixture();
  await runInToolCall(
    {
      _meta: { progressToken: 1 },
      sendNotification: async () => {
        throw Error("closed");
      },
    },
    () => f.call(),
  );
});
it("logs only sanitized refusal metadata", async () => {
  const f = fixture({ reason: "userRateLimitExceeded", header: "60" });
  await f.call().catch(() => {});
  const text = f.log.mock.calls.flat().join(" ");
  expect(text).toContain("reason=userRateLimitExceeded");
  expect(text).not.toMatch(/https|private|token|body|userId/);
});
it("sends 200 concurrent requests immediately without throttling", async () => {
  const f = fixture({ statuses: [] });
  await Promise.all(Array.from({ length: 200 }, () => f.call()));
  expect(f.fetchImplementation).toHaveBeenCalledTimes(200);
  expect(f.sleep).not.toHaveBeenCalled();
});
it("parses the wait budget", () => {
  const log = vi.fn();
  expect(parseMaxRetryWaitMs("0", log)).toBe(0);
  expect(parseMaxRetryWaitMs("invalid", log)).toBe(45000);
  expect(parseMaxRetryWaitMs("", log)).toBe(45000);
  expect(parseMaxRetryWaitMs(" \t ", log)).toBe(45000);
  expect(log).toHaveBeenCalledTimes(3);
  expect(log).toHaveBeenCalledWith(expect.stringContaining("falling back to 45000ms"));
});

it.each(["GET", "POST"])("does not refresh or replay a quota 403 for %s", async (method) => {
  const auth = new OAuth2Client();
  auth.setCredentials({ access_token: "access", refresh_token: "refresh" });
  const refresh = vi.spyOn(auth, "refreshAccessToken");
  const f = fixture({ auth, statuses: [403], header: "60" });
  const error = await f.call(method).catch((error: unknown) => error);
  expect(error).toHaveProperty("message", expect.stringContaining("HTTP 403"));
  expect(quotaRefusal(error)?.reason).toBe("rateLimitExceeded");
  expect(f.fetchImplementation).toHaveBeenCalledTimes(1);
  expect(refresh).not.toHaveBeenCalled();
});
it("recognizes retry times with numeric offsets", async () => {
  const message = "Retry after 2026-12-22T01:00:04.000+01:00";
  const f = fixture({ message });
  await f.call();
  expect(f.sleep).toHaveBeenCalledWith(4000);
  expect(
    quotaRefusal({
      response: {
        status: 403,
        data: {
          error: { message, errors: [{ reason: "rateLimitExceeded" }] },
        },
      },
    })?.retryAt,
  ).toBe("2026-12-22T00:00:04.000Z");
});

it.each(["quota exceeded", "", null])("handles non-object 429 body %s", async (body) => {
  const exhausted = fixture({ body, statuses: [429], maxWaitMs: 0 });
  const error = await exhausted.call().catch((error: unknown) => error);
  expect(quotaRefusal(error)).toEqual({ reason: "unknown", retryAt: "2026-12-22T00:00:01.000Z" });
  expect(exhausted.log).toHaveBeenCalledWith(expect.stringContaining("status=429"));
  expect(exhausted.fetchImplementation).toHaveBeenCalledTimes(1);
  const retried = fixture({ body, statuses: [429, 200] });
  await retried.call();
  expect(retried.fetchImplementation).toHaveBeenCalledTimes(2);
  expect(retried.sleep).toHaveBeenCalledWith(1000);
  expect(retried.log).toHaveBeenCalledWith(expect.stringContaining("status=429"));
});

it.each([403, 500])("preserves plain-text non-quota %s bodies", async (status) => {
  const f = fixture({ statuses: [status], body: "plain-text failure" });
  await expect(f.call("POST")).rejects.toHaveProperty("response.data", "plain-text failure");
});

it("sanitizes 429 reasons in progress and quota errors", async () => {
  const f = fixture({ statuses: [429, 429], reason: "unsafe\nreason", maxWaitMs: 1000 });
  const sendNotification = vi.fn(async () => {});
  const error = await runInToolCall({ _meta: { progressToken: "p" }, sendNotification }, () =>
    f.call(),
  ).catch((error: unknown) => error);
  expect(quotaRefusal(error)?.reason).toBe("unknown");
  expect(sendNotification).toHaveBeenCalledWith({
    method: "notifications/progress",
    params: {
      progressToken: "p",
      progress: 1,
      message: "unknown: retry at 2026-12-22T00:00:01.000Z",
    },
  });
});
