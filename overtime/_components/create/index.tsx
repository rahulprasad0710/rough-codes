import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { type FieldErrors, type Resolver, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import useCompanyParams from "@/hooks/company/use-company-params";
import { GET_ALL_OVERTIME_POLICIES_QUERY_KEY } from "@/hooks/overtime-policies/use-get-all-overtime-policies.hook";
import useGetOvertimePolicy, {
  GET_SINGLE_OVERTIME_POLICY_QUERY_KEY,
} from "@/hooks/overtime-policies/use-get-overtime-policy.hook";
import type { MutationError } from "@/types/api/response.types";
import { MakeDataTestId } from "@/utils/automation.utils";
import { overtimePolicyFormSchema } from "../../_schemas";
import {
  buildOvertimePolicyPayload,
  mapPolicyToFormValues,
} from "../../_schemas/rules";
import { createOvertimePolicy, updateOvertimePolicy } from "../../_services";
import {
  DEFAULT_POLICY_FORM_VALUES,
  EMPTY_HOUR_RULE,
  HOUR_RULE_TYPES,
  type OvertimePolicyFormValues,
  type OvertimeStrategy,
  REQUIRED_RULE_TYPES_BY_STRATEGY,
} from "../../_types";
import OvertimePolicyFirstPage from "../create-first-page";
import OvertimePolicySecondPage from "../create-second-page";

/** Fields validated before going to page 2. */
const FIRST_PAGE_FIELDS = [
  "name",
  "effectiveDate",
  "expiryDate",
  "strategy",
  "standardDailyHours",
  "standardWeeklyHours",
] as const;

const OvertimePolicyCreateMainPage = ({
  open,
  onOpenChange,
  policyId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  policyId?: string;
}) => {
  const companyId = useCompanyParams();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<1 | 2>(1);

  const isEditMode = Boolean(policyId);

  const { data: policyResponse, isLoading: isLoadingPolicy } =
    useGetOvertimePolicy({
      companyId,
      policyId: policyId ?? "",
    });

  const form = useForm<OvertimePolicyFormValues>({
    defaultValues: DEFAULT_POLICY_FORM_VALUES,
    resolver: zodResolver(
      overtimePolicyFormSchema,
    ) as unknown as Resolver<OvertimePolicyFormValues>,
    mode: "onTouched",
  });

  // Edit mode fills the form once the policy lands; create mode always opens clean.
  useEffect(() => {
    if (!open) return;
    if (isEditMode) {
      const policy = policyResponse?.data;
      if (policy) form.reset(mapPolicyToFormValues(policy));
    } else {
      form.reset(DEFAULT_POLICY_FORM_VALUES);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isEditMode, policyResponse?.data]);

  const mutation = useMutation({
    mutationFn: (values: OvertimePolicyFormValues) => {
      const payload = buildOvertimePolicyPayload(values);
      return isEditMode
        ? updateOvertimePolicy({
            companyId,
            policyId: policyId!,
            payload,
          })
        : createOvertimePolicy({ companyId, payload });
    },
    onSuccess: async (data) => {
      toast.success(
        data?.data?.message ??
          (isEditMode
            ? "Overtime Policy Updated."
            : "Overtime Policy Created."),
      );
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [GET_ALL_OVERTIME_POLICIES_QUERY_KEY],
        }),
        queryClient.invalidateQueries({
          queryKey: [GET_SINGLE_OVERTIME_POLICY_QUERY_KEY, companyId, policyId],
        }),
      ]);
      onClose();
    },
    onError: (error: MutationError) => {
      toast.error(error?.response?.data?.message);
    },
  });

  function onClose() {
    onOpenChange(false);
    setStep(1);
    form.reset(DEFAULT_POLICY_FORM_VALUES);
  }

  function seedRequiredRuleSections() {
    const strategy = form.getValues("strategy") as OvertimeStrategy;
    const requiredTypes = REQUIRED_RULE_TYPES_BY_STRATEGY[strategy] ?? [];

    requiredTypes.forEach((type) => {
      if (!HOUR_RULE_TYPES.includes(type as never)) return;
      const existing = form.getValues(`rules.${type}` as const);
      if (!existing?.length) {
        form.setValue(
          `rules.${type}` as const,
          [{ ...EMPTY_HOUR_RULE }] as never,
          { shouldDirty: false },
        );
      }
    });
  }

  async function handleNext() {
    const valid = await form.trigger(FIRST_PAGE_FIELDS as never);
    if (!valid) return;
    seedRequiredRuleSections();
    setStep(2);
  }

  const onSubmit = (values: OvertimePolicyFormValues) => {
    mutation.mutate(values);
  };

  const onInvalid = (errors: FieldErrors<OvertimePolicyFormValues>) => {
    const hasFirstPageError = FIRST_PAGE_FIELDS.some((field) => errors[field]);
    if (hasFirstPageError) {
      setStep(1);
      return;
    }
    // Errors exist but aren't visible on either page — never fail silently
    toast.error("Please fix the highlighted errors before saving.");
  };

  const isBusy = mutation.isPending || (isEditMode && isLoadingPolicy);

  return (
    <Sheet
      open={open}
      onOpenChange={(nextOpen) =>
        nextOpen ? onOpenChange(nextOpen) : onClose()
      }
    >
      <SheetContent className="sm:max-w-2xl flex flex-col">
        <SheetHeader>
          <SheetTitle
            {...MakeDataTestId({
              compType: "form",
              compName: "overtime-policy",
              eleType: "title",
            })}
          >
            {isEditMode ? "Edit Policy" : "Create New Policy"}
          </SheetTitle>
          <SheetDescription
            {...MakeDataTestId({
              compType: "form",
              compName: "overtime-policy",
              eleType: "sub-title",
            })}
          >
            {step === 1
              ? "Enter the details of the policy"
              : "Set the rates paid once standard hours are passed"}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <main className="flex-1 overflow-y-auto px-4  ">
            {isEditMode && isLoadingPolicy ? (
              <p className="text-sm text-muted-foreground">Loading policy…</p>
            ) : (
              <form
                id="overtime-policy-form"
                onSubmit={form.handleSubmit(onSubmit, onInvalid)}
              >
                {step === 1 ? (
                  <OvertimePolicyFirstPage />
                ) : (
                  <OvertimePolicySecondPage />
                )}
              </form>
            )}
          </main>
        </Form>

        <SheetFooter>
          {step === 1 ? (
            <>
              <Button
                {...MakeDataTestId({
                  compType: "form",
                  compName: "overtime-policy",
                  eleType: "button",
                  eleName: "cancel",
                })}
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                {...MakeDataTestId({
                  compType: "form",
                  compName: "overtime-policy",
                  eleType: "button",
                  eleName: "next",
                  disabled: isBusy ? "true" : "false",
                })}
                type="button"
                disabled={isBusy}
                onClick={(event) => {
                  event.preventDefault();
                  handleNext();
                }}
              >
                Next
              </Button>
            </>
          ) : (
            <>
              <Button
                {...MakeDataTestId({
                  compType: "form",
                  compName: "overtime-policy",
                  eleType: "button",
                  eleName: "back",
                })}
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
              >
                Back
              </Button>
              <Button
                {...MakeDataTestId({
                  compType: "form",
                  compName: "overtime-policy",
                  eleType: "button",
                  eleName: isEditMode ? "save" : "create",
                  disabled: isBusy ? "true" : "false",
                  state: mutation.isPending ? "loading" : undefined,
                })}
                type="submit"
                form="overtime-policy-form"
                loading={mutation.isPending}
                disabled={isBusy}
              >
                {isEditMode ? "Save" : "Create"}
              </Button>
            </>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default OvertimePolicyCreateMainPage;
