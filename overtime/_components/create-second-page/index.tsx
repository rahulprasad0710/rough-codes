import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ICONS } from "@/constants/icons.constants";
import { MakeDataTestId } from "@/utils/automation.utils";
import { deriveHourFrom, highestHourTo } from "../../_schemas/rules";
import {
  EMPTY_CONSECUTIVE_DAY_RULE,
  EMPTY_HOUR_RULE,
  type HourRuleType,
  MAX_HOUR_THRESHOLD_BY_TYPE,
  OVERTIME_RULE_TYPE,
  type OvertimePolicyFormValues,
  type OvertimeStrategy,
  REQUIRED_RULE_TYPES_BY_STRATEGY,
} from "../../_types";

const COMP = { compType: "form", compName: "overtime-policy" } as const;

type SectionErrorShape =
  | { root?: { message?: string }; message?: string }
  | undefined;

const SectionError = ({
  error,
  eleName,
}: {
  error: SectionErrorShape;
  eleName: string;
}) => {
  const message = error?.root?.message ?? error?.message;
  if (!message) return null;
  return (
    <p
      className="text-sm text-destructive"
      {...MakeDataTestId({
        ...COMP,
        eleType: "error-message",
        eleName,
        color: "red",
      })}
    >
      {message}
    </p>
  );
};

const SectionHeader = ({
  title,
  count,
  eleName,
}: {
  title: string;
  count: number;
  eleName: string;
}) => (
  <CollapsibleTrigger
    className="flex w-full items-center justify-between"
    {...MakeDataTestId({
      ...COMP,
      eleType: "alert",
      eleName,
    })}
  >
    <span className="text-base font-semibold">{title}</span>
    <div className="flex items-center gap-2">
      <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">
        {count} rule{count !== 1 && "s"}
      </span>
      <ChevronDown size={18} />
    </div>
  </CollapsibleTrigger>
);

const HourRulesSection = ({
  title,
  name,
  isRequired,
}: {
  title: string;
  name: HourRuleType;
  isRequired: boolean;
}) => {
  const {
    control,
    formState: { errors },
  } = useFormContext<OvertimePolicyFormValues>();

  const { fields, append, remove } = useFieldArray({
    control,
    name: `rules.${name}`,
  });

  const watched =
    useWatch({ control, name: `rules.${name}` }) ??
    ([] as OvertimePolicyFormValues["rules"][HourRuleType]);

  // Working hour daily or weekly according daily or weekly.
  const allHourTo = watched.map((rule) => rule?.hourTo ?? "");

  const ceiling = MAX_HOUR_THRESHOLD_BY_TYPE[name]; //24hr or 168 hr .
  const covered = highestHourTo(allHourTo);
  const coverage = Math.min(100, Math.round((covered / ceiling) * 100));

  const handleAppend = () => {
    append({ ...EMPTY_HOUR_RULE });
  };

  return (
    <Collapsible defaultOpen className="border-b py-4">
      <SectionHeader
        title={title}
        count={fields.length}
        eleName={`${name}-rules`}
      />

      <CollapsibleContent className="space-y-6 pt-4">
        {fields.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "error-message",
                  eleName: `${name}-rules-coverage`,
                })}
              >
                Covers up to {covered} of {ceiling} hours
              </span>
              <span>{coverage}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full transition-all ${
                  covered === ceiling ? "bg-primary" : "bg-destructive"
                }`}
                style={{ width: `${coverage}%` }}
              />
            </div>
          </div>
        )}

        {fields.map((field, index) => {
          const hourFrom = deriveHourFrom(allHourTo, index);

          return (
            <div key={field.id} className="space-y-3">
              <FormField
                control={control}
                name={`rules.${name}.${index}.label`}
                render={({ field: labelField }) => (
                  <FormItem>
                    <FormLabel
                      isOptional
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "label",
                        eleName: `${name}-rule-${index}-label`,
                        required: "false",
                      })}
                    >
                      Label
                    </FormLabel>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input
                          placeholder="eg. First two hours"
                          {...labelField}
                          {...MakeDataTestId({
                            ...COMP,
                            eleType: "input",
                            eleName: `${name}-rule-${index}-label`,
                            required: "false",
                          })}
                        />
                      </FormControl>
                      <Button
                        type="button"
                        aria-label={`Remove ${title.toLowerCase()} rule`}
                        variant={"ghost-destructive"}
                        onClick={() => remove(index)}
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "button",
                          eleName: `${name}-rule-${index}-remove`,
                        })}
                      >
                        <ICONS.ARCHIVE className="text-destructive"></ICONS.ARCHIVE>
                      </Button>
                    </div>
                    <FormMessage
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "error-message",
                        eleName: `${name}-rule-${index}-label`,
                        color: "red",
                      })}
                    />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-3 gap-3">
                {/* 'Hours From' is derived, never registered, never submitted */}
                <div className="space-y-2 mt-2">
                  <Label
                    {...MakeDataTestId({
                      ...COMP,
                      eleType: "label",
                      eleName: `${name}-rule-${index}-hours-from`,
                    })}
                  >
                    Hours From
                  </Label>
                  <Input
                    type="number"
                    value={hourFrom}
                    readOnly
                    // disabled
                    placeholder="0"
                    {...MakeDataTestId({
                      ...COMP,
                      eleType: "input",
                      eleName: `${name}-rule-${index}-hours-from`,
                    })}
                  />
                </div>
                <FormField
                  control={control}
                  name={`rules.${name}.${index}.hourTo`}
                  render={({ field: hourToField }) => (
                    <FormItem>
                      <FormLabel
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "label",
                          eleName: `${name}-rule-${index}-hours-to`,
                          required: "true",
                        })}
                      >
                        Hours To
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={0}
                          max={ceiling}
                          step={0.5}
                          placeholder={`e.g: ${ceiling}`}
                          {...hourToField}
                          {...MakeDataTestId({
                            ...COMP,
                            eleType: "input",
                            eleName: `${name}-rule-${index}-hours-to`,
                            required: "true",
                          })}
                        />
                      </FormControl>
                      <FormMessage
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "error-message",
                          eleName: `${name}-rule-${index}-hours-to`,
                          color: "red",
                        })}
                      />
                    </FormItem>
                  )}
                />
                <FormField
                  control={control}
                  name={`rules.${name}.${index}.multiplier`}
                  render={({ field: multiplierField }) => (
                    <FormItem>
                      <FormLabel
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "label",
                          eleName: `${name}-rule-${index}-multiplier`,
                          required: "true",
                        })}
                      >
                        Multiplier
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          max={10}
                          step={0.1}
                          placeholder="e.g: 1.5"
                          {...multiplierField}
                          {...MakeDataTestId({
                            ...COMP,
                            eleType: "input",
                            eleName: `${name}-rule-${index}-multiplier`,
                            required: "true",
                          })}
                        />
                      </FormControl>
                      <FormMessage
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "error-message",
                          eleName: `${name}-rule-${index}-multiplier`,
                          color: "red",
                        })}
                      />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          );
        })}

        {fields.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {isRequired
              ? `This strategy prices ${title.toLowerCase().replace(" rules", "")} overtime - add a rule to set the rate.`
              : `No ${title.toLowerCase()} yet. Add one to pay a different rate on these hours.`}
          </p>
        )}

        <SectionError
          error={errors.rules?.[name] as SectionErrorShape}
          eleName={`${name}-rules`}
        />

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => handleAppend()}
          {...MakeDataTestId({
            ...COMP,
            eleType: "button",
            eleName: `add-${name}-rule`,
          })}
        >
          <Plus size={16} className="mr-1" />
          Add rule
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
};

/** Consecutive-day rules price the Nth day worked in a row, so the threshold is a whole day count. */
const ConsecutiveDayRulesSection = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext<OvertimePolicyFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "rules.consecutiveDay",
  });

  return (
    <Collapsible defaultOpen className="border-b py-4">
      <SectionHeader
        title="Consecutive Day Rules"
        count={fields.length}
        eleName="consecutive-day-rules"
      />

      <CollapsibleContent className="space-y-6 pt-4">
        {fields.map((field, index) => (
          <div key={field.id} className="space-y-3">
            <FormField
              control={control}
              name={`rules.consecutiveDay.${index}.label`}
              render={({ field: labelField }) => (
                <FormItem>
                  <FormLabel
                    isOptional
                    {...MakeDataTestId({
                      ...COMP,
                      eleType: "label",
                      eleName: `consecutive-day-rule-${index}-label`,
                      required: "false",
                    })}
                  >
                    Label
                  </FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input
                        placeholder="eg. Seventh day worked"
                        {...labelField}
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "input",
                          eleName: `consecutive-day-rule-${index}-label`,
                          required: "false",
                        })}
                      />
                    </FormControl>
                    <Button
                      type="button"
                      variant={"ghost-destructive"}
                      onClick={() => remove(index)}
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "button",
                        eleName: `consecutive-day-rule-${index}-remove`,
                      })}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                  <FormMessage
                    {...MakeDataTestId({
                      ...COMP,
                      eleType: "error-message",
                      eleName: `consecutive-day-rule-${index}-label`,
                      color: "red",
                    })}
                  />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <FormField
                control={control}
                name={`rules.consecutiveDay.${index}.minConsecutiveDays`}
                render={({ field: daysField }) => (
                  <FormItem>
                    <FormLabel
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "label",
                        eleName: `consecutive-day-rule-${index}-min-days`,
                        required: "true",
                      })}
                    >
                      Min Consecutive Days
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        step={1}
                        placeholder="e.g: 7"
                        {...daysField}
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "input",
                          eleName: `consecutive-day-rule-${index}-min-days`,
                          required: "true",
                        })}
                      />
                    </FormControl>
                    <FormMessage
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "error-message",
                        eleName: `consecutive-day-rule-${index}-min-days`,
                        color: "red",
                      })}
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={control}
                name={`rules.consecutiveDay.${index}.multiplier`}
                render={({ field: multiplierField }) => (
                  <FormItem>
                    <FormLabel
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "label",
                        eleName: `consecutive-day-rule-${index}-multiplier`,
                        required: "true",
                      })}
                    >
                      Multiplier
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        max={10}
                        step={0.1}
                        placeholder="e.g: 2"
                        {...multiplierField}
                        {...MakeDataTestId({
                          ...COMP,
                          eleType: "input",
                          eleName: `consecutive-day-rule-${index}-multiplier`,
                          required: "true",
                        })}
                      />
                    </FormControl>
                    <FormMessage
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "error-message",
                        eleName: `consecutive-day-rule-${index}-multiplier`,
                        color: "red",
                      })}
                    />
                  </FormItem>
                )}
              />
            </div>
          </div>
        ))}

        {fields.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No consecutive day rules yet. Add one to pay more once someone works
            several days in a row.
          </p>
        )}

        <SectionError
          error={errors.rules?.consecutiveDay as SectionErrorShape}
          eleName="consecutive-day-rules"
        />

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={() => append({ ...EMPTY_CONSECUTIVE_DAY_RULE })}
          {...MakeDataTestId({
            ...COMP,
            eleType: "button",
            eleName: "add-consecutive-day-rule",
          })}
        >
          <Plus size={16} className="mr-1" />
          Add rule
        </Button>
      </CollapsibleContent>
    </Collapsible>
  );
};

const CreateOvertimePolicySecondPage = () => {
  const { control } = useFormContext<OvertimePolicyFormValues>();

  const strategy = useWatch({
    control,
    name: "strategy",
  }) as OvertimeStrategy;

  const requiredTypes = REQUIRED_RULE_TYPES_BY_STRATEGY[strategy] ?? [];

  return (
    <div>
      {requiredTypes?.includes("daily") && (
        <HourRulesSection
          title="Daily Rules"
          name={OVERTIME_RULE_TYPE.daily}
          isRequired={requiredTypes.includes(OVERTIME_RULE_TYPE.daily)}
        />
      )}

      {requiredTypes?.includes("weekly") && (
        <HourRulesSection
          title="Weekly Rules"
          name={OVERTIME_RULE_TYPE.weekly}
          isRequired={requiredTypes.includes(OVERTIME_RULE_TYPE.weekly)}
        />
      )}

      <ConsecutiveDayRulesSection />

      <HourRulesSection
        title="Holiday Rules"
        name={OVERTIME_RULE_TYPE.holiday}
        isRequired={false}
      />
    </div>
  );
};

export default CreateOvertimePolicySecondPage;
