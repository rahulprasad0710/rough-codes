import { z } from "zod";

import {
  HOUR_RULE_TYPES,
  type HourRuleType,
  MAX_HOUR_THRESHOLD_BY_TYPE,
  OVERTIME_RULE_TYPE,
  OVERTIME_STRATEGY,
  type OvertimeStrategy,
  REQUIRED_RULE_TYPES_BY_STRATEGY,
  RULE_TYPE_LABELS,
} from "../_types";

export const createUserSchema = z.object({
  userRoleId: z.array(z.string()),
});
export type createUserSchemaType = z.infer<typeof createUserSchema>;

// RULES
const toNumber = (value: string): number | null => {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const isValidDate = (value: string) => !Number.isNaN(new Date(value).getTime());

const numericString = (options: {
  requiredMessage: string;
  invalidMessage: string;
  positiveMessage?: string;
  max?: { value: number; message: string };
  min?: { value: number; message: string };
  integerMessage?: string;
}) =>
  z.string().superRefine((value, ctx) => {
    if (value.trim() === "") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.requiredMessage,
      });
      return;
    }
    const parsed = toNumber(value);
    if (parsed === null) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.invalidMessage,
      });
      return;
    }
    if (options.positiveMessage && parsed <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.positiveMessage,
      });
      return;
    }
    if (options.min && parsed < options.min.value) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.min.message,
      });
      return;
    }
    if (options.max && parsed > options.max.value) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.max.message,
      });
      return;
    }
    if (options.integerMessage && !Number.isInteger(parsed)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: options.integerMessage,
      });
    }
  });

const ruleLabelSchema = z
  .string()
  .max(100, "Label cannot be more than 100 characters");

const hourRuleSchema = z.object({
  label: ruleLabelSchema,
  hourTo: numericString({
    requiredMessage: "'Hours To' is required",
    invalidMessage: "'Hours To' should be a number",
    positiveMessage: "'Hours To' should be greater than 0",
  }),
  multiplier: numericString({
    requiredMessage: "Multiplier is required",
    invalidMessage: "Multiplier should be a number",
    min: { value: 1, message: "Multiplier should be at least 1" },
    max: { value: 10, message: "Multiplier should be less than 10" },
  }),
});

const consecutiveDayRuleSchema = z.object({
  label: ruleLabelSchema,
  minConsecutiveDays: numericString({
    requiredMessage: "Number of days is required",
    invalidMessage: "Number of days should be a number",
    positiveMessage: "Number of days should be greater than 0",
    integerMessage:
      "The number of days for a Consecutive day rule must be a whole number.",
  }),
  multiplier: numericString({
    requiredMessage: "Multiplier is required",
    invalidMessage: "Multiplier should be a number",
    min: { value: 1, message: "Multiplier should be at least 1" },
    max: { value: 10, message: "Multiplier should be less than 10" },
  }),
});

const overtimeRulesByTypeSchema = z
  .object({
    daily: z.array(hourRuleSchema),
    weekly: z.array(hourRuleSchema),
    holiday: z.array(hourRuleSchema),
    consecutiveDay: z.array(consecutiveDayRuleSchema),
  })
  .superRefine((rules, ctx) => {
    HOUR_RULE_TYPES.forEach((type: HourRuleType) => {
      const rulesOfType = rules[type];
      const ceiling = MAX_HOUR_THRESHOLD_BY_TYPE[type];

      rulesOfType.forEach((rule, index) => {
        const hourTo = toNumber(rule.hourTo);
        if (hourTo !== null && hourTo > ceiling) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `A ${RULE_TYPE_LABELS[type]} rule has 'Hours To' set to ${hourTo}, but it can't be more than ${ceiling} hours.`,
            path: [type, index, "hourTo"],
          });
        }
      });

      if (rulesOfType.length === 0) return;

      const hoursTo = rulesOfType.map((rule) => toNumber(rule.hourTo));
      if (hoursTo.some((value) => value === null)) return;
      const parsed = hoursTo as number[];

      const duplicates = [
        ...new Set(
          parsed.filter((value, index) => parsed.indexOf(value) !== index),
        ),
      ];
      if (duplicates.length > 0) {
        const isPlural = duplicates.length > 1;
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `More than one ${RULE_TYPE_LABELS[type]} rule ends at ${isPlural ? "the same hours" : "the same 'Hours To'"} (${duplicates.join(", ")}) - give each ${RULE_TYPE_LABELS[type].toLowerCase()} rule a different 'Hours To'.`,
          path: [type],
        });
      }

      // (3) full coverage up to the ceiling
      if (Math.max(...parsed) !== ceiling) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `${RULE_TYPE_LABELS[type]} rules don't go all the way up to ${ceiling} hours - add a ${RULE_TYPE_LABELS[type].toLowerCase()} rule with 'Hours To' set to ${ceiling}.`,
          path: [type],
        });
      }
    });

    // Duplicate check also applies to consecutive-day rules (backend loops every type)
    const days = rules.consecutiveDay.map((rule) =>
      toNumber(rule.minConsecutiveDays),
    );
    if (rules.consecutiveDay.length > 0 && !days.some((v) => v === null)) {
      const parsedDays = days as number[];
      const duplicateDays = [
        ...new Set(
          parsedDays.filter(
            (value, index) => parsedDays.indexOf(value) !== index,
          ),
        ),
      ];
      if (duplicateDays.length > 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `More than one Consecutive day rule uses the same number of days (${duplicateDays.join(", ")}) - give each consecutive day rule a different day count.`,
          path: [OVERTIME_RULE_TYPE.consecutiveDay],
        });
      }
    }
  });

// SCHEMA
export const overtimePolicyFormSchema = z
  .object({
    name: z
      .string()
      .min(1, "Name cannot be empty")
      .max(100, "Name cannot be more than 100 characters"),

    // ========================================

    effectiveDate: z
      .string()
      .min(1, "Effective date is required")
      .refine(isValidDate, "Please enter a valid effective date"),

    // ========================================

    expiryDate: z
      .string()
      .refine(
        (value) => value === "" || isValidDate(value),
        "Please enter a valid expiry date",
      ),

    // ========================================

    strategy: z
      .string()
      .min(1, "Strategy is required")
      .refine(
        (value) =>
          (Object.values(OVERTIME_STRATEGY) as string[]).includes(value),
        "Please provide a valid strategy",
      ),

    // ========================================

    standardDailyHours: numericString({
      requiredMessage: "Standard daily hours is required",
      invalidMessage: "Standard daily hours should be a number",
      positiveMessage: "Standard daily hours should be greater than 0",
      max: {
        value: 24,
        message: "Standard daily hours should be less than 24",
      },
    }),

    // ========================================

    standardWeeklyHours: numericString({
      requiredMessage: "Standard weekly hours is required",
      invalidMessage: "Standard weekly hours should be a number",
      positiveMessage: "Standard weekly hours should be greater than 0",
      max: {
        value: 168,
        message: "Standard weekly hours should be less than 168",
      },
    }),

    // ========================================

    status: z.boolean(),

    // ========================================

    rules: overtimeRulesByTypeSchema,
  })
  .superRefine((data, ctx) => {
    if (
      data.expiryDate &&
      isValidDate(data.expiryDate) &&
      isValidDate(data.effectiveDate) &&
      new Date(data.expiryDate).getTime() <=
        new Date(data.effectiveDate).getTime()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Expiry date must be after the effective date",
        path: ["expiryDate"],
      });
    }

    const requiredTypes =
      REQUIRED_RULE_TYPES_BY_STRATEGY[data.strategy as OvertimeStrategy] ?? [];
    requiredTypes.forEach((requiredType) => {
      if (!data.rules[requiredType]?.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `This policy needs at least one ${RULE_TYPE_LABELS[requiredType]} rule - none have been added yet.`,
          path: ["rules", requiredType],
        });
      }
    });
  });

export type OvertimePolicyFormSchemaType = z.infer<
  typeof overtimePolicyFormSchema
>;
