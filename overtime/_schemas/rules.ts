//  Form <-> API mapping

import {
  type HourRuleFormValues,
  type HourRuleType,
  OVERTIME_RULE_TYPE,
  type OvertimePolicyFormValues,
  type OvertimeRuleType,
  type OvertimeStrategy,
} from "../_types";

/** Rule as it comes back from the API (flat `OvertimeRule[]`, discriminated by `type`). */
export interface ApiOvertimeRule {
  id?: string;
  type: OvertimeRuleType;
  label?: string | null;
  threshold: number;
  multiplier: number;
}

export interface ApiOvertimePolicy {
  id: string;
  name: string;
  effectiveDate: string;
  expiryDate?: string | null;
  strategy: OvertimeStrategy;
  weekStartDay?: string | null;
  standardDailyHours: number;
  standardWeeklyHours: number;
  status: boolean;
  OvertimeRule?: ApiOvertimeRule[];
  /** Some endpoints return the grouped shape instead - both are handled. */
  rules?: Partial<Record<OvertimeRuleType, ApiOvertimeRule[]>>;
}

const byThreshold = (a: { threshold: number }, b: { threshold: number }) =>
  a.threshold - b.threshold;

export function toDateInputValue(value?: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function mapPolicyToFormValues(
  policy: ApiOvertimePolicy,
): OvertimePolicyFormValues {
  const rulesOfType = (type: OvertimeRuleType): ApiOvertimeRule[] => {
    const grouped = policy.rules?.[type];
    if (grouped?.length) return [...grouped].sort(byThreshold);
    return (policy.OvertimeRule ?? [])
      .filter((rule) => rule.type === type)
      .sort(byThreshold);
  };

  const toHourRules = (type: HourRuleType): HourRuleFormValues[] =>
    rulesOfType(type).map((rule) => ({
      label: rule.label ?? "",
      hourTo: String(rule.threshold),
      multiplier: String(rule.multiplier),
    }));

  return {
    name: policy.name ?? "",
    effectiveDate: toDateInputValue(policy.effectiveDate),
    expiryDate: toDateInputValue(policy.expiryDate),
    strategy: policy.strategy ?? "",
    standardDailyHours:
      policy.standardDailyHours == null
        ? ""
        : String(policy.standardDailyHours),
    standardWeeklyHours:
      policy.standardWeeklyHours == null
        ? ""
        : String(policy.standardWeeklyHours),
    status: policy.status ?? true,
    rules: {
      daily: toHourRules(OVERTIME_RULE_TYPE.daily),
      weekly: toHourRules(OVERTIME_RULE_TYPE.weekly),
      holiday: toHourRules(OVERTIME_RULE_TYPE.holiday),
      consecutiveDay: rulesOfType(OVERTIME_RULE_TYPE.consecutiveDay).map(
        (rule) => ({
          label: rule.label ?? "",
          minConsecutiveDays: String(rule.threshold),
          multiplier: String(rule.multiplier),
        }),
      ),
    },
  };
}

export function buildOvertimePolicyPayload(values: OvertimePolicyFormValues) {
  const mapHourRules = (rules: HourRuleFormValues[]) =>
    rules
      .map((rule) => ({
        label: rule.label.trim() || undefined,
        threshold: Number(rule.hourTo),
        multiplier: Number(rule.multiplier),
      }))
      .sort(byThreshold);

  return {
    name: values.name.trim(),
    effectiveDate: values.effectiveDate,
    expiryDate: values.expiryDate || null,
    strategy: values.strategy,
    standardDailyHours: Number(values.standardDailyHours),
    standardWeeklyHours: Number(values.standardWeeklyHours),
    status: values.status,
    rules: {
      daily: mapHourRules(values.rules.daily),
      weekly: mapHourRules(values.rules.weekly),
      holiday: mapHourRules(values.rules.holiday),
      consecutiveDay: values.rules.consecutiveDay
        .map((rule) => ({
          label: rule.label.trim() || undefined,
          threshold: Number(rule.minConsecutiveDays),
          multiplier: Number(rule.multiplier),
        }))
        .sort(byThreshold),
    },
  };
}

export type OvertimePolicyPayload = ReturnType<
  typeof buildOvertimePolicyPayload
>;

export function deriveHourFrom(
  allHourTo: Array<string | number>,
  index: number,
): number | "" {
  const current = Number(allHourTo[index]);
  if (allHourTo[index] === "" || Number.isNaN(current)) return "";
  const lowerBounds = allHourTo
    .map(Number)
    .filter((value) => !Number.isNaN(value) && value < current);
  return lowerBounds.length ? Math.max(...lowerBounds) : 0;
}

export function highestHourTo(allHourTo: Array<string | number>): number {
  const values = allHourTo
    .map(Number)
    .filter((value) => !Number.isNaN(value) && value > 0);
  return values.length ? Math.max(...values) : 0;
}
