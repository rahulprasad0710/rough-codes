import { useMutation, useQueryClient } from "@tanstack/react-query";
import { EllipsisVerticalIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import ArchiveDialog from "@/components/shared/archive-dialog";
import StatusBadge from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Typography } from "@/components/ui/typography";
import { ICONS } from "@/constants/icons.constants";
import useCompanyParams from "@/hooks/company/use-company-params";
import { GET_ALL_OVERTIME_POLICY_ASSIGNED_EMPLOYEE_QUERY_KEY } from "@/hooks/overtime-policies/use-get-all-overtime-policy-users.hook";
import type { MutationError } from "@/types/api/response.types";
import type { IOvertimePolicyAssignedEmployeeType } from "@/types/overtime-policy.types";
import { ConstructFullName } from "@/utils/global.utils";
import { unassignEmployee } from "../../_services";

const SingleEmployeeCard = ({
  user: overtimePolicyAssignedEmployee,
  policyId,
}: {
  user: IOvertimePolicyAssignedEmployeeType;
  policyId: string;
}) => {
  const companyId = useCompanyParams();
  const [showArchive, setShowArchive] = useState(false);
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () =>
      unassignEmployee({
        companyId: companyId,
        policyId: policyId,
        payload: {
          userRoleId: overtimePolicyAssignedEmployee?.id,
        },
      }),
    onSuccess: async (data) => {
      toast.success(data.message);
      await queryClient.invalidateQueries({
        queryKey: [
          GET_ALL_OVERTIME_POLICY_ASSIGNED_EMPLOYEE_QUERY_KEY,
          companyId,
          policyId,
        ],
      });
      setShowArchive(false);
    },
    onError: (error: MutationError) => {
      toast.error(error?.response?.data?.message);
    },
  });

  const fullName = ConstructFullName(
    overtimePolicyAssignedEmployee.user.firstName,
    overtimePolicyAssignedEmployee.user.middleName,
    overtimePolicyAssignedEmployee.user.lastName,
  );

  return (
    <Card key={overtimePolicyAssignedEmployee.id}>
      <ArchiveDialog
        open={showArchive}
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onOpenChange={setShowArchive}
        customSubmitTitle="Unassign"
        customTitle="Unassign Employee ?"
        customDescription={
          <span>
            Are you sure you want to unassign this employee from this overtime
            policy ?
          </span>
        }
      ></ArchiveDialog>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <StatusBadge status={overtimePolicyAssignedEmployee.status} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="ghost">
                <EllipsisVerticalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator></DropdownMenuSeparator>
              <DropdownMenuItem
                onClick={() => setShowArchive(true)}
                className="text-destructive!"
              >
                <ICONS.ARCHIVE className="text-destructive" />
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="size-12">
            <AvatarImage src={overtimePolicyAssignedEmployee.user.avatar} />
            <AvatarFallback>
              {overtimePolicyAssignedEmployee.user.firstName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <Typography className="text-sm font-semibold truncate">
              {fullName}
            </Typography>
            <Typography className="text-sm text-muted-foreground truncate">
              {overtimePolicyAssignedEmployee.designation}
            </Typography>
            <Typography className="text-sm text-muted-foreground truncate">
              {overtimePolicyAssignedEmployee.user.email}
            </Typography>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default SingleEmployeeCard;
