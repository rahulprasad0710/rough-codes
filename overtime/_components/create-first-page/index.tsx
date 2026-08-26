import { useFormContext } from "react-hook-form";
import { DatePicker } from "@/components/ui/date-picker";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MakeDataTestId } from "@/utils/automation.utils";
import {
  OVERTIME_STRATEGY,
  OVERTIME_STRATEGY_LABELS,
  type OvertimePolicyFormValues,
  type OvertimeStrategy,
  REQUIRED_RULE_TYPES_BY_STRATEGY,
  RULE_TYPE_LABELS,
} from "../../_types";

const COMP = { compType: "form", compName: "overtime-policy" } as const;

const CreateOvertimePolicyFirstPage = () => {
  const { control, watch } = useFormContext<OvertimePolicyFormValues>();

  // Validation rules live entirely in the zod schema
  const strategy = watch("strategy") as OvertimeStrategy;

  const requiredTypes = REQUIRED_RULE_TYPES_BY_STRATEGY[strategy] ?? [];

  const effectiveDate = watch("effectiveDate");

  function parseDateOnly(value: string): Date | undefined {
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return undefined;
    return new Date(y, m - 1, d);
  }

  return (
    <div className="space-y-6">
      {requiredTypes.length > 0 && (
        <p
          className="text-xs text-green-400"
          {...MakeDataTestId({
            ...COMP,
            eleType: "card",
            eleName: "strategy-required-rules",
          })}
        >
          Needs at least one{" "}
          {requiredTypes
            .map((type) => RULE_TYPE_LABELS[type].toLowerCase())
            .join(" and one ")}{" "}
          rule on the next step.
        </p>
      )}
      <FormField
        control={control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel
              {...MakeDataTestId({
                ...COMP,
                eleType: "label",
                eleName: "name",
                required: "true",
              })}
            >
              Policy Name
            </FormLabel>
            <FormControl>
              <Input
                placeholder="eg. Weekly overtime"
                {...field}
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "input",
                  eleName: "name",
                  required: "true",
                })}
              />
            </FormControl>
            <FormMessage
              {...MakeDataTestId({
                ...COMP,
                eleType: "error-message",
                eleName: "name",
                color: "red",
              })}
            />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={control}
          name="effectiveDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col">
              <FormLabel
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "label",
                  eleName: "effective-date",
                  required: "true",
                })}
              >
                Effective Date
              </FormLabel>
              <FormControl>
                <DatePicker
                  id="effective-date"
                  modal
                  mode="single"
                  value={field.value}
                  onChange={(date) => {
                    field.onChange((date as string) ?? "");
                    field.onBlur();
                    // mark touched so onTouched validation kicks in
                  }}
                  placeholder="Select Date"
                  invalid={fieldState.invalid}
                  triggerClassName="w-full"
                  triggerDataTestId={MakeDataTestId({
                    ...COMP,
                    eleType: "input",
                    eleName: "effective-date",
                    required: "true",
                  })}
                />
              </FormControl>
              <FormMessage
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "error-message",
                  eleName: "effective-date",
                  color: "red",
                })}
              />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="expiryDate"
          render={({ field, fieldState }) => (
            <FormItem className="flex flex-col">
              <FormLabel
                isOptional
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "label",
                  eleName: "expiry-date",
                  required: "false",
                })}
              >
                Expiry Date
              </FormLabel>
              <FormControl>
                <DatePicker
                  id="expiry-date"
                  modal
                  mode="single"
                  value={field.value}
                  onChange={(date) => {
                    field.onChange((date as string) ?? "");
                    field.onBlur();
                  }}
                  placeholder="Select Date"
                  invalid={fieldState.invalid}
                  triggerClassName="w-full"
                  minDate={
                    effectiveDate ? parseDateOnly(effectiveDate) : undefined
                  }
                  triggerDataTestId={MakeDataTestId({
                    ...COMP,
                    eleType: "input",
                    eleName: "expiry-date",
                    required: "false",
                  })}
                />
              </FormControl>
              <FormMessage
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "error-message",
                  eleName: "expiry-date",
                  color: "red",
                })}
              />
            </FormItem>
          )}
        />
      </div>

      {/* Strategy */}
      <div>
        <FormField
          control={control}
          name="strategy"
          render={({ field }) => (
            <FormItem>
              <FormLabel
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "label",
                  eleName: "strategy",
                  required: "true",
                })}
              >
                Strategy
              </FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger
                    className="w-full"
                    {...MakeDataTestId({
                      ...COMP,
                      eleType: "input",
                      eleName: "strategy",
                      required: "true",
                    })}
                  >
                    <SelectValue placeholder="Select Strategy" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(OVERTIME_STRATEGY).map((value) => (
                    <SelectItem
                      key={value}
                      value={value}
                      {...MakeDataTestId({
                        ...COMP,
                        eleType: "option",
                        eleName: `strategy-${value}`,
                      })}
                    >
                      {OVERTIME_STRATEGY_LABELS[value]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "error-message",
                  eleName: "strategy",
                  color: "red",
                })}
              />
            </FormItem>
          )}
        />
      </div>

      {/* Standard hours */}
      <div className="grid grid-cols-2 gap-4">
        <FormField
          control={control}
          name="standardDailyHours"
          render={({ field }) => (
            <FormItem>
              <FormLabel
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "label",
                  eleName: "standard-daily-hours",
                  required: "true",
                })}
              >
                Standard Daily Hours
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  placeholder="eg: 8"
                  {...field}
                  {...MakeDataTestId({
                    ...COMP,
                    eleType: "input",
                    eleName: "standard-daily-hours",
                    required: "true",
                  })}
                />
              </FormControl>
              <FormMessage
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "error-message",
                  eleName: "standard-daily-hours",
                  color: "red",
                })}
              />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name="standardWeeklyHours"
          render={({ field }) => (
            <FormItem>
              <FormLabel
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "label",
                  eleName: "standard-weekly-hours",
                  required: "true",
                })}
              >
                Standard Weekly Hours
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={0}
                  max={168}
                  step={0.5}
                  placeholder="eg: 40"
                  {...field}
                  {...MakeDataTestId({
                    ...COMP,
                    eleType: "input",
                    eleName: "standard-weekly-hours",
                    required: "true",
                  })}
                />
              </FormControl>
              <FormMessage
                {...MakeDataTestId({
                  ...COMP,
                  eleType: "error-message",
                  eleName: "standard-weekly-hours",
                  color: "red",
                })}
              />
            </FormItem>
          )}
        />
      </div>
    </div>
  );
};

export default CreateOvertimePolicyFirstPage;
