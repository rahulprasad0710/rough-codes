import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { CheckIcon, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { type SubmitHandler, useForm } from "react-hook-form";
import LoadingScreen from "@/components/shared/loading-screen";
import Spinner from "@/components/shared/loading-screen/spinner";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { MultiSelect } from "@/components/ui/multi-select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  type SheetProps,
  SheetTitle,
} from "@/components/ui/sheet";
import { Typography } from "@/components/ui/typography";
import { ROLE_KEYS } from "@/constants/roles.constants";
import useCompanyParams from "@/hooks/company/use-company-params";
import { GET_ALL_OVERTIME_POLICIES_QUERY_KEY } from "@/hooks/overtime-policies/use-get-all-overtime-policies.hook";
import { GET_ALL_OVERTIME_POLICY_ASSIGNED_EMPLOYEE_QUERY_KEY } from "@/hooks/overtime-policies/use-get-all-overtime-policy-users.hook";
import { GET_SINGLE_OVERTIME_POLICY_QUERY_KEY } from "@/hooks/overtime-policies/use-get-overtime-policy.hook";
import useGetAllUsers from "@/hooks/users/use-get-all-users.hook";
import type { T_UseQueryError } from "@/types/api/response.types";
import type { T_DayStatus } from "@/types/timesheets.types";
import type { UserType } from "@/types/user.types";
import { mapFieldsOnError } from "@/utils/form.utils";
import { ConstructFullName, cn } from "@/utils/global.utils";
import { createUserSchema, type createUserSchemaType } from "../../_schemas";
import { assignEmployee } from "../../_services";

type UserStatusType = {
  user?: UserType;
  status: T_DayStatus;
  message?: string;
}[];

const AssignUserSheet = ({
  policyId,
  ...props
}: SheetProps & {
  policyId: string;
}) => {
  const companyId = useCompanyParams();
  const employeesQuery = useGetAllUsers({
    companyId,
    params: {
      limit: -1,
      archived: "false",
      roleKey: ROLE_KEYS.EMPLOYEE,
    },
  });

  const employees = employeesQuery?.data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: (payload: { userRoleId: string }) =>
      assignEmployee({ companyId, payload, policyId }),
  });

  const form = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      userRoleId: [],
    },
  });
  const selectedUserIds = form.watch("userRoleId");

  const allUserIds = useMemo(
    () => employees.map((e) => e.id) ?? [],
    [employees],
  );
  const selectAll =
    allUserIds.length > 0 &&
    allUserIds.every((id) => selectedUserIds.includes(id));
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      form.setValue("userRoleId", allUserIds);
    } else {
      form.setValue("userRoleId", []);
    }
  };

  const employeeOptions = useMemo(
    () =>
      employees.map((emp) => ({
        display: (
          <div className="flex items-center gap-2">
            <Avatar className="size-6">
              <AvatarImage src={emp?.user?.avatar} />
            </Avatar>
            <div>
              <Typography className="text-sm leading-none">
                {ConstructFullName(
                  emp?.user?.firstName,
                  emp?.user?.middleName,
                  emp?.user?.lastName,
                )}
              </Typography>
              <Typography variant="caption" className="leading-none text-xs">
                {emp?.user?.email}
              </Typography>
            </div>
          </div>
        ),
        label:
          ConstructFullName(
            emp?.user?.firstName,
            emp?.user?.middleName,
            emp?.user?.lastName,
          ) ?? "Unknown",
        value: emp.id,
      })),
    [employees],
  );

  const queryClient = useQueryClient();
  const [userStatuses, setUserStatuses] = useState<UserStatusType>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const onSubmit: SubmitHandler<createUserSchemaType> = async (payload) => {
    // Dedupe in case the same id ever ends up in the array twice.
    const selectedIds = Array.from(new Set(payload.userRoleId));

    const selectedUsers = selectedIds
      .map((id) => employees.find((employee) => employee.id === id))
      .filter(Boolean) as typeof employees;

    setUserStatuses(
      selectedUsers.map((u) => ({
        status: "loading",
        user: u.user,
        message: "",
      })),
    );
    setIsSubmitted(true);

    const results = await Promise.allSettled(
      selectedIds.map((id) =>
        createMutation.mutateAsync(
          { userRoleId: id },
          {
            onError: (error: any) => {
              mapFieldsOnError(error, form.setError);
            },
          },
        ),
      ),
    );

    const resolvedStateToSet: UserStatusType = results.map((result, index) => {
      const id = selectedIds[index];
      const employee = employees.find((e) => e.id === id);

      if (result.status === "fulfilled") {
        return {
          user: employee?.user,
          status: "success",
        };
      }

      const error = result.reason;
      let msg = "Failed to assign";
      if (error instanceof AxiosError) {
        msg =
          (error as AxiosError<T_UseQueryError>).response?.data.message ?? msg;
      }
      return {
        user: employee?.user,
        status: "error",
        message: msg,
      };
    });

    setUserStatuses(resolvedStateToSet);
  };

  if (employeesQuery.isLoading) return <LoadingScreen></LoadingScreen>;

  return (
    <Sheet
      {...props}
      modal
      onOpenChange={async (value) => {
        if (!value) {
          if (isSubmitted) {
            await queryClient.invalidateQueries({
              queryKey: [GET_ALL_OVERTIME_POLICIES_QUERY_KEY],
            });
            await queryClient.invalidateQueries({
              queryKey: [
                GET_SINGLE_OVERTIME_POLICY_QUERY_KEY,
                companyId,
                policyId,
              ],
            });
            await queryClient.invalidateQueries({
              queryKey: [
                GET_ALL_OVERTIME_POLICY_ASSIGNED_EMPLOYEE_QUERY_KEY,
                companyId,
                policyId,
              ],
            });
          }
          setIsSubmitted(false);
          setUserStatuses([]);
          form.reset({ userRoleId: [] });
        }
        props.onOpenChange?.(value);
      }}
    >
      <SheetContent>
        <SheetHeader className="border-b">
          <SheetTitle>Assign Users</SheetTitle>
          <SheetDescription>
            Select users who should be covered by this policy.
          </SheetDescription>
        </SheetHeader>
        <main className="py-0 px-4 overflow-auto">
          {isSubmitted ? (
            <section className="flex flex-col gap-4">
              {userStatuses.map((user, idx) => (
                <section
                  key={user.user?.id ?? idx}
                  className="flex flex-col gap-2"
                >
                  <Card
                    className={cn(
                      user.status === "error" &&
                        "border-destructive bg-destructive/10",
                    )}
                  >
                    <CardContent className={cn("flex-between")}>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarImage src={user.user?.avatar}></AvatarImage>
                        </Avatar>
                        <div>
                          <Typography
                            className={cn(
                              "text-sm",
                              user.status === "error" && "text-destructive",
                            )}
                          >
                            {ConstructFullName(
                              user.user?.firstName,
                              user.user?.middleName,
                              user.user?.lastName,
                            )}
                          </Typography>
                          <Typography
                            variant={"caption"}
                            className={cn(
                              "text-xs",
                              user.status === "error" && "text-destructive",
                            )}
                          >
                            {user.user?.email}
                          </Typography>
                        </div>
                      </div>
                      <div>
                        {user.status === "loading" ? (
                          <Spinner size={16}></Spinner>
                        ) : user.status === "success" ? (
                          <CheckIcon
                            size={16}
                            className="text-green-500"
                          ></CheckIcon>
                        ) : (
                          <TriangleAlert
                            size={16}
                            className="text-destructive"
                          ></TriangleAlert>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                  {user.status === "error" && (
                    <Typography className="text-destructive text-xs">
                      {user.message}
                    </Typography>
                  )}
                </section>
              ))}
            </section>
          ) : (
            <>
              <Label className="mb-3">Employee </Label>
              <MultiSelect
                popoverClassName="w-[var(--radix-popover-trigger-width)]"
                modalPopover
                responsive={false}
                maxCount={1}
                options={employeeOptions}
                value={selectedUserIds}
                searchPlaceholder="Search employees..."
                onValueChange={(values) => {
                  if (values.includes("select-all")) {
                    handleSelectAll(!selectAll);
                  } else {
                    form.setValue(
                      "userRoleId",
                      values.filter((v) => v !== "select-all"),
                    );
                  }
                }}
                placeholder="Select employees..."
              />
            </>
          )}
        </main>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant={"outline"}>
              {isSubmitted ? "Close" : "Cancel"}
            </Button>
          </SheetClose>
          {!isSubmitted && (
            <Button
              disabled={!form.watch("userRoleId").length}
              onClick={form.handleSubmit(onSubmit)}
            >
              Assign
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default AssignUserSheet;
