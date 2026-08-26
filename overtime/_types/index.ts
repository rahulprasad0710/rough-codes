export const OVERTIME_STRATEGY = {
  dailyOnly: "dailyOnly",
  weeklyOnly: "weeklyOnly",
  dailyThenWeekly: "dailyThenWeekly",
  weeklyThenDaily: "weeklyThenDaily",
} as const;

export type OvertimeStrategy =
  (typeof OVERTIME_STRATEGY)[keyof typeof OVERTIME_STRATEGY];

export const OVERTIME_STRATEGY_LABELS: Record<OvertimeStrategy, string> = {
  [OVERTIME_STRATEGY.dailyOnly]: "Daily only",
  [OVERTIME_STRATEGY.weeklyOnly]: "Weekly only",
  [OVERTIME_STRATEGY.dailyThenWeekly]: "Daily, then weekly",
  [OVERTIME_STRATEGY.weeklyThenDaily]: "Weekly, then daily",
};

export const OVERTIME_RULE_TYPE = {
  daily: "daily",
  weekly: "weekly",
  holiday: "holiday",
  consecutiveDay: "consecutiveDay",
} as const;

export type OvertimeRuleType =
  (typeof OVERTIME_RULE_TYPE)[keyof typeof OVERTIME_RULE_TYPE];

/** The three hour-based types share the 'Hours From / Hours To / Multiplier' shape. */
export const HOUR_RULE_TYPES = [
  OVERTIME_RULE_TYPE.daily,
  OVERTIME_RULE_TYPE.weekly,
  OVERTIME_RULE_TYPE.holiday,
] as const;

export type HourRuleType = (typeof HOUR_RULE_TYPES)[number];

/** Human-friendly names, used verbatim in validation messages (same wording as the backend). */
export const RULE_TYPE_LABELS: Record<OvertimeRuleType, string> = {
  [OVERTIME_RULE_TYPE.daily]: "Daily",
  [OVERTIME_RULE_TYPE.weekly]: "Weekly",
  [OVERTIME_RULE_TYPE.holiday]: "Holiday",
  [OVERTIME_RULE_TYPE.consecutiveDay]: "Consecutive day",
};

/**
 * The ceiling an hour-based type's rules must collectively reach for full coverage. A day/week can
 * never exceed these, so the top rule's 'Hours To' IS the ceiling - there is no unbounded tier.
 */
export const MAX_HOUR_THRESHOLD_BY_TYPE: Record<HourRuleType, number> = {
  [OVERTIME_RULE_TYPE.daily]: 24,
  [OVERTIME_RULE_TYPE.weekly]: 168,
  [OVERTIME_RULE_TYPE.holiday]: 24,
};

/**
 * Types that must have at least one rule for the strategy to ever produce overtime. Weekly Only
 * doesn't need daily rules (the engine never computes daily overtime for it), and vice versa.
 */
export const REQUIRED_RULE_TYPES_BY_STRATEGY: Record<
  OvertimeStrategy,
  OvertimeRuleType[]
> = {
  [OVERTIME_STRATEGY.dailyOnly]: [OVERTIME_RULE_TYPE.daily],
  [OVERTIME_STRATEGY.weeklyOnly]: [OVERTIME_RULE_TYPE.weekly],
  [OVERTIME_STRATEGY.dailyThenWeekly]: [
    OVERTIME_RULE_TYPE.daily,
    OVERTIME_RULE_TYPE.weekly,
  ],
  [OVERTIME_STRATEGY.weeklyThenDaily]: [
    OVERTIME_RULE_TYPE.daily,
    OVERTIME_RULE_TYPE.weekly,
  ],
};

export const WEEK_DAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

//   Form values
export interface HourRuleFormValues {
  label: string;
  hourTo: string;
  multiplier: string;
}

export interface ConsecutiveDayRuleFormValues {
  label: string;
  minConsecutiveDays: string;
  multiplier: string;
}

export interface OvertimePolicyFormValues {
  name: string;
  effectiveDate: string;
  expiryDate: string;
  strategy: string;
  standardDailyHours: string;
  standardWeeklyHours: string;
  status: boolean;
  // Page 2
  rules: {
    daily: HourRuleFormValues[];
    weekly: HourRuleFormValues[];
    holiday: HourRuleFormValues[];
    consecutiveDay: ConsecutiveDayRuleFormValues[];
  };
}

export const EMPTY_HOUR_RULE: HourRuleFormValues = {
  label: "",
  hourTo: "",
  multiplier: "",
};

export const EMPTY_CONSECUTIVE_DAY_RULE: ConsecutiveDayRuleFormValues = {
  label: "",
  minConsecutiveDays: "",
  multiplier: "",
};

export const DEFAULT_POLICY_FORM_VALUES: OvertimePolicyFormValues = {
  name: "",
  effectiveDate: "",
  expiryDate: "",
  strategy: "",
  standardDailyHours: "",
  standardWeeklyHours: "",
  status: true,
  rules: {
    daily: [],
    weekly: [],
    holiday: [],
    consecutiveDay: [],
  },
};
