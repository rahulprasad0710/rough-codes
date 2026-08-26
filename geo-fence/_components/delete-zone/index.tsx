"use client";

import type { AlertDialogProps } from "@radix-ui/react-alert-dialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import type { FC } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import useCompanyParams from "@/hooks/company/use-company-params";
import type { T_UseQueryError } from "@/types/api/response.types";
import { MakeDataTestId } from "@/utils/automation.utils";
import { deleteGeoFenceBoundary } from "../../_services";
import type { T_Boundary } from "../../_types";

type Props = AlertDialogProps & {
  selectedBoundary: T_Boundary | null;
};

const DeleteBoundary: FC<Props> = ({ selectedBoundary, ...props }) => {
  const queryClient = useQueryClient();
  const companyId = useCompanyParams();

  function onClose() {
    props.onOpenChange?.(false);
  }

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!selectedBoundary) {
        throw new Error("No boundary selected to delete.");
      }

      return deleteGeoFenceBoundary({
        companyId,
        id: selectedBoundary.id,
      });
    },
    onSuccess: (data) => {
      toast.success(data?.message ?? "Boundary deleted.");
      queryClient.invalidateQueries({
        queryKey: ["get-geofence-boundary"],
      });
      onClose();
    },
    onError: (error: AxiosError<T_UseQueryError>) => {
      toast.error(
        error?.response?.data?.message ?? "Failed to delete boundary",
      );
    },
  });

  const handleDelete = () => {
    if (!selectedBoundary) {
      toast.error("No boundary selected to delete.");
      return;
    }
    deleteMutation.mutate();
  };

  return (
    <AlertDialog
      {...props}
      onOpenChange={(open) => {
        if (open) {
          props.onOpenChange?.(open);
        } else onClose();
      }}
    >
      <AlertDialogContent
        {...MakeDataTestId({
          compType: "dialog",
          compName: "delete-geofence-boundary",
        })}
      >
        <AlertDialogHeader>
          <AlertDialogTitle
            className="text-2xl font-bold mb-4"
            {...MakeDataTestId({
              compType: "dialog",
              compName: "delete-geofence-boundary",
              eleType: "title",
            })}
          >
            Delete Boundary {selectedBoundary?.name} ?
          </AlertDialogTitle>
          <AlertDialogDescription
            className="text-base text-muted-foreground"
            {...MakeDataTestId({
              compType: "dialog",
              compName: "delete-geofence-boundary",
              eleType: "sub-title",
            })}
          >
            Are you sure you want to delete this boundary? This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-6">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            {...MakeDataTestId({
              compType: "dialog",
              compName: "delete-geofence-boundary",
              eleType: "button",
              eleName: "cancel",
            })}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            onClick={handleDelete}
            variant="destructive"
            disabled={deleteMutation.isPending}
            {...MakeDataTestId({
              compType: "dialog",
              compName: "delete-geofence-boundary",
              eleType: "button",
              eleName: "Delete",
            })}
          >
            {deleteMutation.isPending ? "Deleting…" : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteBoundary;
