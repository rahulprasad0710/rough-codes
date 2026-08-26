"use client";
// overtime-fe
import {
  Calendar,
  CalendarCheck2,
  ChevronRightIcon,
  Clock,
  Hourglass,
  PlusIcon,
} from "lucide-react";
import { useState } from "react";
import { useIsCompanyAdmin } from "@/components/layout/company-switcher/_store";
import PageWrapper from "@/components/layout/wrappers/page-wrapper";
import CustomBreadcrumbs from "@/components/shared/custom-breadcrumbs";
import ListWrapper from "@/components/shared/list";
import ListInfo from "@/components/shared/list/info";
import StatusBadge from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import useCompanyParams from "@/hooks/company/use-company-params";
import { GET_ALL_OVERTIME_POLICIES_QUERY_KEY } from "@/hooks/overtime-policies/use-get-all-overtime-policies.hook";
import { TypedLink } from "@/routes/_link";
import { COMPANY_ROUTES } from "@/routes/company.routes";
import type { OvertimePolicyType } from "@/types/overtime-policy.types";
import { MakeDataTestId } from "@/utils/automation.utils";
import { FormatDateWithoutTimezone } from "@/utils/dates.utilts";
import CreateOvertimePolicyMainPage from "./_components/create";
import { getAllOvertimePolicies } from "./_services";
import { OVERTIME_STRATEGY_LABELS } from "./_types";

const OvertimePoliciesPage = () => {
  const companyId = useCompanyParams();
  const isCompanyAdmin = useIsCompanyAdmin();

  const [open, setOpen] = useState(false);
  return (
    <PageWrapper
      {...MakeDataTestId({
        compType: "page",
        compName: "overtime-policies",
      })}
    >
      <header className="flex-between col-span-12">
        <div>
          <CustomBreadcrumbs
            items={[
              {
                label: "Overtime",
              },
              {
                label: "Policies",
              },
            ]}
          ></CustomBreadcrumbs>
          <h2
            className="text-2xl font-semibold mt-2"
            {...MakeDataTestId({
              compType: "page",
              compName: "overtime-policies",
              eleType: "title",
            })}
          >
            Overtime Policies
          </h2>
        </div>
        {isCompanyAdmin && (
          <Button
            onClick={() => setOpen(true)}
            {...MakeDataTestId({
              compType: "page",
              compName: "overtime-policies",
              eleType: "button",
              eleName: "create-policy",
            })}
          >
            <PlusIcon /> Create Policy
          </Button>
        )}
      </header>
      <main className="col-span-12 space-y-4">
        <ListWrapper<OvertimePolicyType>
          module="overtime-policies"
          queryKey={GET_ALL_OVERTIME_POLICIES_QUERY_KEY}
          queryArgs={[companyId]}
          queryFn={(companyId, params) =>
            getAllOvertimePolicies({
              companyId,
              queryParams: params,
            })
          }
          renderItem={(policy, index) => (
            <Card
              key={policy.id}
              {...MakeDataTestId({
                compType: "list",
                compName: "overtime-policies",
                eleName: `${index}-name`,
              })}
              className="gap-8 pb-0"
            >
              <div className="w-full min-w-0">
                <div className="flex flex-col gap-8 flex-1 min-w-0">
                  <CardHeader className="gap-2 w-full min-w-0">
                    <StatusBadge status={policy.status} />
                    <TypedLink
                      passHref
                      href={COMPANY_ROUTES.OVERTIME.DETAILS(
                        companyId,
                        policy.id,
                      )}
                      {...MakeDataTestId({
                        compType: "list",
                        compName: "overtime-policies",
                        eleName: `${index}`,
                      })}
                      className="w-fit min-w-0"
                    >
                      <Typography className="text-2xl font-bold">
                        {policy.name}
                      </Typography>
                    </TypedLink>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <ListInfo
                      icon={Clock}
                      label="Strategy"
                      value={OVERTIME_STRATEGY_LABELS[policy.strategy]}
                    />
                    <ListInfo
                      icon={Calendar}
                      label="Effective Date"
                      value={
                        policy.effectiveDate &&
                        FormatDateWithoutTimezone(policy.effectiveDate)
                      }
                    />
                    {policy.weekStartDay && (
                      <ListInfo
                        icon={CalendarCheck2}
                        label="Week Start Day"
                        value={policy.weekStartDay}
                      />
                    )}
                    <ListInfo
                      icon={Hourglass}
                      label="Standard Daily Hours"
                      value={policy.standardDailyHours}
                    />
                    <ListInfo
                      icon={Hourglass}
                      label="Standard Weekly Hours"
                      value={policy.standardWeeklyHours}
                    />
                  </CardContent>
                </div>
              </div>

              <TypedLink
                passHref
                href={COMPANY_ROUTES.OVERTIME.DETAILS(companyId, policy.id)}
                className="block col-span-12"
                {...MakeDataTestId({
                  compType: "list",
                  compName: "overtime-policies",
                  eleName: `${index}`,
                })}
              >
                <CardFooter className="bg-card justify-between">
                  <Typography>View Details</Typography>
                  <ChevronRightIcon size={16} />
                </CardFooter>
              </TypedLink>
            </Card>
          )}
        />
      </main>
      <CreateOvertimePolicyMainPage open={open} onOpenChange={setOpen} />
    </PageWrapper>
  );
};

export default OvertimePoliciesPage;
