"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "@uidotdev/usehooks";
import {
  Calendar,
  CalendarCheck2,
  Clock,
  EllipsisVerticalIcon,
  Hourglass,
  PlusIcon,
  SearchIcon,
} from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useIsCompanyAdmin } from "@/components/layout/company-switcher/_store";
import PageWrapper from "@/components/layout/wrappers/page-wrapper";
import ArchiveDialog from "@/components/shared/archive-dialog";
import CustomBreadcrumbs from "@/components/shared/custom-breadcrumbs";
import EmptyContent from "@/components/shared/empty-content";
import ListInfo from "@/components/shared/list/info";
import ListPagination from "@/components/shared/list/pagination";
import LoadingScreen from "@/components/shared/loading-screen";
import StatusBadge from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ICONS } from "@/constants/icons.constants";
import useCompanyParams from "@/hooks/company/use-company-params";
import { GET_ALL_OVERTIME_POLICIES_QUERY_KEY } from "@/hooks/overtime-policies/use-get-all-overtime-policies.hook";
import useGetAllOvertimePolicyAssignedEmployee from "@/hooks/overtime-policies/use-get-all-overtime-policy-users.hook";
import useGetOvertimePolicy, {
  GET_SINGLE_OVERTIME_POLICY_QUERY_KEY,
} from "@/hooks/overtime-policies/use-get-overtime-policy.hook";
import { COMPANY_ROUTES } from "@/routes/company.routes";
import type { MutationError } from "@/types/api/response.types";
import { MakeDataTestId } from "@/utils/automation.utils";
import { FormatDateWithoutTimezone } from "@/utils/dates.utilts";
import AssignUserSheet from "../_components/assign-user";
import OvertimePolicyCreateMainPage from "../_components/create";
import SingleEmployeeCard from "../_components/single-employee-card";
import {
  archiveOvertimePolicy,
  changeOvertimePolicyStatus,
} from "../_services";
import { OVERTIME_STRATEGY_LABELS } from "../_types";

const OvertimePolicyViewPage = () => {
  const companyId = useCompanyParams();
  const isCompanyAdmin = useIsCompanyAdmin();
  const { "overtime-id": id } = useParams<{ "overtime-id": string }>();
  const [page, setPage] = useState(1);

  const [openEditModal, setOpenEditModal] = useState(false);

  const [search, setSearch] = useState("");
  const [showArchive, setShowArchive] = useState(false);
  const [showChangeStatus, setShowChangeStatus] = useState(false);
  const debouncedSearch = useDebounce(search, 300);
  const [showAssignUserModal, setShowAssignUserModal] = useState(false);

  const queryClient = useQueryClient();
  const query = useGetOvertimePolicy({ companyId, policyId: id });

  const assignedEmployeeQuery = useGetAllOvertimePolicyAssignedEmployee({
    companyId,
    policyId: id,
    params: {
      page,
      query: debouncedSearch,
    },
  });

  const archiveMutation = useMutation({
    mutationFn: () => archiveOvertimePolicy({ companyId, policyId: id }),
    onSuccess: async (data) => {
      toast.success(data.message);

      await queryClient.invalidateQueries({
        queryKey: [GET_ALL_OVERTIME_POLICIES_QUERY_KEY],
      });
      await queryClient.invalidateQueries({
        queryKey: [GET_SINGLE_OVERTIME_POLICY_QUERY_KEY, companyId, id],
      });

      setShowChangeStatus(false);
      setShowArchive(false);
    },
    onError: (error: MutationError) => {
      toast.error(error.response?.data?.message);
    },
  });

  const changeStatusMutation = useMutation({
    mutationFn: () => changeOvertimePolicyStatus({ companyId, policyId: id }),
    onSuccess: async (data) => {
      toast.success(data.message);

      await queryClient.invalidateQueries({
        queryKey: [GET_ALL_OVERTIME_POLICIES_QUERY_KEY],
      });
      await queryClient.invalidateQueries({
        queryKey: [GET_SINGLE_OVERTIME_POLICY_QUERY_KEY, companyId, id],
      });
      setShowChangeStatus(false);
      setShowArchive(false);
    },
    onError: (error: MutationError) => {
      toast.error(error.response?.data?.message);
    },
  });

  if (query.isLoading || !query.data) return <LoadingScreen></LoadingScreen>;

  if (query.isError || !query.data)
    return (
      <EmptyContent
        title="Overtime Policy not found"
        description="The requested overtime policy could not be found or may no longer exist."
      />
    );

  const policy = query.data.data;

  const assignedUsers = assignedEmployeeQuery.data?.data ?? [];
  const pagination = assignedEmployeeQuery.data?.pagination;

  return (
    <PageWrapper
      className="gap-6"
      {...MakeDataTestId({
        compType: "page",
        compName: "overtime-policy",
      })}
    >
      <header className="col-span-12 flex-between">
        <CustomBreadcrumbs
          items={[
            {
              label: "Overtime",
              href: COMPANY_ROUTES.OVERTIME.INDEX(companyId),
            },
            {
              label: policy.name,
            },
          ]}
        ></CustomBreadcrumbs>
      </header>
      <div className="col-span-12 flex flex-col gap-6">
        <Card className="pb-0">
          <CardHeader className="flex justify-between border-b items-center">
            <section className="left-section flex flex-col gap-2">
              <StatusBadge status={policy.status} />
              <CardTitle className="text-2xl font-semibold">
                {policy.name}
              </CardTitle>
            </section>
            <div>
              {isCompanyAdmin && !policy.archived && (
                <section className="right-section shrink-0">
                  <section className="right-section space-x-2">
                    <Button
                      onClick={() => setOpenEditModal(true)}
                      variant={"default"}
                    >
                      <ICONS.EDIT></ICONS.EDIT>
                      Edit Details
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost">
                          <EllipsisVerticalIcon />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setShowChangeStatus(true)}
                        >
                          <ICONS.ACTIVITIES />
                          Change Status
                        </DropdownMenuItem>
                        {!policy.archived && isCompanyAdmin && (
                          <DropdownMenuItem
                            onClick={() => setShowArchive(true)}
                            className="text-destructive!"
                          >
                            <ICONS.ARCHIVE className="text-destructive" />
                            Archive
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </section>
                </section>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
            </div>

            <div className="border-b">
              <span className="inline-block pb-3 text-sm font-medium border-b-2 border-foreground">
                Assigned Users
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
      <div className="col-span-12 flex flex-col gap-6">
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div className="relative w-full max-w-sm">
                <SearchIcon
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  placeholder="Search by name"
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {isCompanyAdmin && (
                <Button
                  onClick={() => setShowAssignUserModal(true)}
                  {...MakeDataTestId({
                    compType: "page",
                    compName: "overtime-policy",
                    eleType: "button",
                    eleName: "add-user",
                  })}
                >
                  <PlusIcon /> Add User
                </Button>
              )}
            </div>

            {assignedUsers.length === 0 ? (
              <EmptyContent
                title="No users assigned"
                description="User assigned will appear here"
              />
            ) : (
              <>
                <main className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {assignedUsers.map((user) => (
                    <SingleEmployeeCard
                      user={user}
                      key={user.id}
                      policyId={id}
                    ></SingleEmployeeCard>
                  ))}
                </main>
                {pagination && (
                  <ListPagination
                    className="mt-6"
                    hideLimit
                    pagination={pagination}
                    onPageChange={(page) => {
                      setPage(page);
                    }}
                  />
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <AssignUserSheet
        open={showAssignUserModal}
        onOpenChange={setShowAssignUserModal}
        policyId={id}
      />
      {/* ARCHIVE  */}

      <ArchiveDialog
        title="overtime policy"
        loading={archiveMutation.isPending}
        onConfirm={() => archiveMutation.mutate()}
        open={showArchive}
        onOpenChange={setShowArchive}
      ></ArchiveDialog>
      {/* CHANGE STATUS */}
      <ArchiveDialog
        customTitle={
          policy.status
            ? "Deactivate this overtime policy ?"
            : "Activate this overtime policy ?"
        }
        loading={changeStatusMutation.isPending}
        onConfirm={() => changeStatusMutation.mutate()}
        open={showChangeStatus}
        onOpenChange={setShowChangeStatus}
        customDescription={`Are you sure you want to ${policy.status ? "deactivate" : "activate"} this overtime policy ?`}
        customSubmitTitle={policy.status ? "Deactivate" : "Activate"}
        buttonVariant={policy.status ? "destructive" : "default"}
      ></ArchiveDialog>
      <OvertimePolicyCreateMainPage
        onOpenChange={setOpenEditModal}
        open={openEditModal}
        policyId={id}
      />
    </PageWrapper>
  );
};

export default OvertimePolicyViewPage;
