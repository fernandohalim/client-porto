// From Piggy Wallet's lib/db/repository.ts: the name an automatic expense is saved under.
import { dayKey } from "./date";

export const recurringOccurrenceId = (ruleId: string, occurredAt: number) =>
  `rec_${ruleId}_${dayKey(occurredAt)}`;
