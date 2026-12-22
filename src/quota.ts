import type { GaxiosOptions, GaxiosResponse } from "gaxios" with { "resolution-mode": "require" };
import { AsyncLocalStorage } from "node:async_hooks";
import { Readable } from "node:stream";

type Extra = {
  signal?: AbortSignal;
  _meta?: { progressToken?: string | number };
  sendNotification?: (notification: {
    method: "notifications/progress";
    params: { progressToken: string | number; progress: number; message: string };
  }) => Promise<unknown>;
};
type Budget = { waitedMs: number; waitingUntil: number; progress: number; extra?: Extra };
const context = new AsyncLocalStorage<Budget>();
export function runInToolCall<T>(extra: Extra, callback: () => T): T {
  return context.run({ waitedMs: 0, waitingUntil: 0, progress: 0, extra }, callback);
}
type Payload = { error?: { message?: string; errors?: { reason?: string }[] } };
function reasonFor(status: number | undefined, data: Payload): string | undefined {
  const reasons = data.error?.errors ?? [];
  if (status === 429) return reasons[0]?.reason ?? "unknown";
  if (status === 403)
    return reasons.find(
      (entry) => entry.reason === "rateLimitExceeded" || entry.reason === "userRateLimitExceeded",
    )?.reason;
}
export class QuotaError extends Error {
  constructor(
    public reason: string,
    public retryAt: string,
    public code = 429,
  ) {
    super(
      `Gmail quota refusal (HTTP ${code}, ${reason}). Retry after ${retryAt} (in ${Math.max(1, Math.ceil((Date.parse(retryAt) - Date.now()) / 1000))} seconds).`,
    );
  }
}
function retryTime(message: string): string | undefined {
  const raw = /Retry after (\d{4}-\d\d-\d\dT[\d:.]+(?:Z|[+-]\d\d:\d\d))/i.exec(message)?.[1];
  const time = raw ? Date.parse(raw) : Number.NaN;
  return Number.isFinite(time) ? new Date(time).toISOString() : undefined;
}
function safeReason(reason: string): string {
  return /^[A-Za-z_]{1,64}$/.test(reason) ? reason : "unknown";
}
export function quotaRefusal(error: unknown): { reason: string; retryAt: string } | undefined {
  if (error instanceof QuotaError) return { reason: error.reason, retryAt: error.retryAt };
  if ((error as { cause?: unknown } | null)?.cause instanceof QuotaError)
    return quotaRefusal((error as { cause: QuotaError }).cause);
  const err = error as { response?: { status?: number; data?: Payload }; message?: string } | null;
  const reason = reasonFor(err?.response?.status, err?.response?.data ?? {});
  if (!reason) return;
  const retryAt = retryTime(err?.response?.data?.error?.message ?? err?.message ?? "");
  return {
    reason: safeReason(reason),
    retryAt: retryAt ?? new Date(Date.now() + 60_000).toISOString(),
  };
}
export function parseMaxRetryWaitMs(
  raw: string | undefined,
  log: (message: string) => void,
): number {
  if (raw === undefined) return 45_000;
  const value = Number(raw);
  if (raw.trim() !== "" && Number.isSafeInteger(value) && value >= 0) return value;
  log(
    "Invalid GMAIL_MCP_MAX_RETRY_WAIT_MS (must be a non-negative integer); falling back to 45000ms.",
  );
  return 45_000;
}
export function createQuotaOptions({
  log,
  maxWaitMs = 45_000,
  now = Date.now,
  sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  random = Math.random,
}: {
  log: (message: string) => void;
  maxWaitMs?: number;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  random?: () => number;
}): Pick<GaxiosOptions, "adapter" | "retryConfig"> {
  const budgets = new WeakMap<object, Budget>();
  const refusalTimes = new WeakMap<object, ReturnType<typeof timing>>();
  const budgetFor = (opts: GaxiosOptions) => {
    const active = context.getStore();
    if (active) return active;
    const key = (opts.retryConfig ??= {});
    let budget = budgets.get(key);
    if (!budget) {
      budget = { waitedMs: 0, waitingUntil: 0, progress: 0 };
      budgets.set(key, budget);
    }
    return budget;
  };
  const timing = (headers: Headers, data: Payload, attempt: number) => {
    const header = headers.get("retry-after");
    const headerDelay =
      header === null
        ? Number.NaN
        : /^\d+(?:\.\d+)?$/.test(header)
          ? Number(header) * 1000
          : Date.parse(header) - now();
    const iso = retryTime(data.error?.message ?? "");
    const messageDelay = iso ? Date.parse(iso) - now() : Number.NaN;
    const known = Number.isFinite(headerDelay) || Number.isFinite(messageDelay);
    const delay = Math.max(
      1000,
      known
        ? Math.max(
            Number.isFinite(headerDelay) ? headerDelay : 0,
            Number.isFinite(messageDelay) ? messageDelay : 0,
          )
        : 1000 * 2 ** attempt + random() * 1000,
    );
    return {
      delay,
      retryAt: new Date(now() + (known ? delay : 60_000)).toISOString(),
      header,
      iso,
    };
  };
  const wait = async (budget: Budget, delay: number, reason: string) => {
    const start = now();
    const cost = Math.max(0, start + delay - Math.max(start, budget.waitingUntil));
    if (budget.extra?.signal?.aborted || budget.waitedMs + cost > maxWaitMs) return false;
    budget.waitedMs += cost;
    budget.waitingUntil = Math.max(budget.waitingUntil, start + delay);
    const signal = budget.extra?.signal;
    let abort: (() => void) | undefined;
    const aborted = new Promise<false>((resolve) => {
      abort = () => {
        resolve(false);
      };
      signal?.addEventListener("abort", abort, { once: true });
    });
    try {
      let remaining = delay;
      while (remaining > 0) {
        if (signal?.aborted) return false;
        const token = budget.extra?._meta?.progressToken;
        if (token !== undefined) {
          void budget.extra
            ?.sendNotification?.({
              method: "notifications/progress",
              params: {
                progressToken: token,
                progress: ++budget.progress,
                message: `${reason}: retry at ${new Date(start + delay).toISOString()}`,
              },
            })
            .catch(() => {});
        }
        const step = Math.min(5000, remaining);
        if (!(await Promise.race([sleep(step).then(() => true), aborted]))) return false;
        remaining -= step;
      }
      return !signal?.aborted;
    } finally {
      if (abort) signal?.removeEventListener("abort", abort);
    }
  };
  return {
    adapter: async <T>(
      opts: Parameters<NonNullable<GaxiosOptions["adapter"]>>[0],
      send: (options: typeof opts) => Promise<GaxiosResponse<T>>,
    ) => {
      const budget = budgetFor(opts);
      for (let attempt = 0; ; attempt++) {
        if (opts.timeout) opts.signal = AbortSignal.timeout(opts.timeout);
        const response = await send(opts);
        if (
          response.status === 429 &&
          (response.data === null || typeof response.data !== "object")
        )
          response.data = { error: {} } as T;
        const data = (response.data ?? {}) as Payload;
        const reason = reasonFor(response.status, data);
        if (!reason) return response;
        const time = timing(
          response.headers,
          data,
          response.status === 429 ? (opts.retryConfig?.currentRetryAttempt ?? 0) : attempt,
        );
        refusalTimes.set(data, time);
        const sanitizedReason = safeReason(reason);
        const safeHeader =
          time.header === null
            ? "absent"
            : /^[\w ,:.-]{1,128}$/.test(time.header)
              ? time.header
              : "invalid";
        log(
          `quota status=${response.status} reason=${sanitizedReason} retryAfterPresent=${time.header !== null} retryAfter=${safeHeader}${time.iso ? ` retryAt=${time.iso}` : ""}`,
        );
        if (
          response.status === 403 &&
          !(opts.body instanceof Readable) &&
          !(opts.body instanceof ReadableStream) &&
          (await wait(budget, time.delay, sanitizedReason))
        )
          continue;
        if (response.status === 403) throw new QuotaError(sanitizedReason, time.retryAt, 403);
        if (data.error)
          data.error.message = `Gmail quota refusal (HTTP ${response.status}, ${sanitizedReason}). Retry after ${time.retryAt} (in ${Math.max(1, Math.ceil((Date.parse(time.retryAt) - now()) / 1000))} seconds).`;
        return response;
      }
    },
    retryConfig: {
      retryBackoff: async (err, delay) => {
        if (err.cause instanceof QuotaError) throw err.cause;
        if (err.response?.status !== 429) {
          if (!["GET", "HEAD", "OPTIONS"].includes(err.config.method?.toUpperCase() ?? "GET")) {
            if (typeof err.config.errorRedactor === "function") err.config.errorRedactor(err);
            throw err;
          }
          await sleep(delay);
          return;
        }
        const data = (err.response.data ?? {}) as Payload;
        const reason = safeReason(reasonFor(429, data) ?? "unknown");
        const time =
          refusalTimes.get(data) ??
          timing(
            err.response.headers,
            data,
            Math.max(0, (err.config.retryConfig?.currentRetryAttempt ?? 1) - 1),
          );
        if (!(await wait(budgetFor(err.config), time.delay, reason)))
          throw new QuotaError(reason, time.retryAt);
      },
    },
  };
}
