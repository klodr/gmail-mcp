import { quotaRefusal } from "../quota.js";

/** Preserve successful fan-out results only for quota refusals. */
export async function collectPartial<T>(ids: string[], requests: Promise<T>[]) {
  const settled = await Promise.allSettled(requests);
  const values: T[] = [];
  const missing: string[] = [];
  let reason: string | undefined;
  let retryAt: string | undefined;
  let firstError: unknown;
  for (const [index, result] of settled.entries()) {
    if (result.status === "fulfilled") values.push(result.value);
    else {
      const refusal = quotaRefusal(result.reason);
      if (!refusal) throw result.reason;
      reason ??= refusal.reason;
      firstError ??= result.reason;
      missing.push(ids[index] ?? "");
      if (!retryAt || refusal.retryAt > retryAt) retryAt = refusal.retryAt;
    }
  }
  if (missing.length > 0 && values.length === 0) throw firstError;
  return { values, ...(missing.length > 0 ? { missing, retryAt, reason } : {}) };
}
