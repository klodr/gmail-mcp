import { quotaRefusal } from "./quota.js";

export interface BatchOutcome<T, U> {
  successes: U[];
  failures: { item: T; error: Error }[];
  unknown: T[];
  refused: T[];
  notAttempted: T[];
  retryAt?: string;
  reason?: string;
}

function definiteRejection(error: unknown): boolean {
  const status = (error as { response?: { status?: number } } | null)?.response?.status;
  return status !== undefined && status >= 400 && status < 500 && status !== 408;
}

export async function processBatches<T, U>(
  items: T[],
  batchSize: number,
  processFunction: (batch: T[]) => Promise<U[]>,
  perItem = false,
): Promise<BatchOutcome<T, U>> {
  if (!Number.isSafeInteger(batchSize) || batchSize < 1) {
    throw new RangeError("processBatches: batchSize must be a positive integer");
  }
  const outcome: BatchOutcome<T, U> = {
    successes: [],
    failures: [],
    unknown: [],
    refused: [],
    notAttempted: [],
  };
  const record = (batch: T[], error: unknown) => {
    const refusal = quotaRefusal(error);
    if (refusal) {
      outcome.reason ??= refusal.reason;
      outcome.refused.push(...batch);
      if (!outcome.retryAt || refusal.retryAt > outcome.retryAt) outcome.retryAt = refusal.retryAt;
    } else if (definiteRejection(error)) {
      outcome.failures.push(
        ...batch.map((item) => ({
          item,
          error: error instanceof Error ? error : new Error(String(error)),
        })),
      );
    } else outcome.unknown.push(...batch);
  };
  const settle = async (batch: T[]) => {
    const results = await Promise.allSettled(batch.map((item) => processFunction([item])));
    for (const [index, result] of results.entries()) {
      if (result.status === "fulfilled") outcome.successes.push(...result.value);
      else record(batch.slice(index, index + 1), result.reason);
    }
  };
  for (let index = 0; index < items.length; index += batchSize) {
    const batch = items.slice(index, index + batchSize);
    if (perItem) await settle(batch);
    else {
      try {
        outcome.successes.push(...(await processFunction(batch)));
      } catch (error) {
        if (!quotaRefusal(error) && definiteRejection(error) && batch.length > 1)
          await settle(batch);
        else record(batch, error);
      }
    }
    if (outcome.refused.length > 0) {
      outcome.notAttempted.push(...items.slice(index + batchSize));
      break;
    }
  }
  return outcome;
}

export function batchStoppedText(outcome: BatchOutcome<string, unknown>): string {
  return [
    ...(
      [
        ["Outcome unknown", outcome.unknown],
        ["Refused", outcome.refused],
        ["Not attempted", outcome.notAttempted],
      ] as const
    )
      .filter(([, ids]) => ids.length > 0)
      .map(
        ([label, ids]) =>
          `${label}: ${ids.length} messages${ids.length > 0 ? `\n${ids.map((id) => `- ${id.slice(0, 16)}...`).join("\n")}` : ""}`,
      ),
    ...(outcome.retryAt
      ? [`Gmail quota refusal (${outcome.reason}). Retry after ${outcome.retryAt}`]
      : []),
  ].join("\n");
}
