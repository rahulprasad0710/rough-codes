import { useParams } from "next/navigation";
import ProjectGeoFenceHeader from "@/app/[locale]/(session)/(company)/c/[company-id]/(parties)/clients/[client-id]/projects/[project-id]/geo-fence/_components/header";
import ClientInfoGeoFenceHeader from "@/app/[locale]/(session)/(company)/c/[company-id]/users/[user-id]/manage/[manage-id]/geo-fence/_components/header";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { DrawnGeofence } from "@/utils/geofence.types";
import { AddMap } from "../add-map";

type T_Props = {
  open: boolean;
  onClose: () => void;
  initialLocation?: DrawnGeofence | null;
  initialCenter: [lng: number, lat: number] | undefined;
  initialZoom: number;
};

const CreateGeofence = ({
  open,
  onClose,
  initialLocation,
  initialCenter,
  initialZoom,
}: T_Props) => {
  const { "manage-id": manageId } = useParams<{
    "manage-id": string;
  }>();
  return (
    <Dialog onOpenChange={(v) => !v && onClose()} open={open}>
      <DialogContent
        className="
                fixed! inset-0! top-0! left-0! translate-x-0! translate-y-0!
                w-screen! h-screen! max-w-none! max-h-none!
                grid-cols-none! grid-rows-none! gap-0!
                flex flex-col
                border-none! rounded-none! p-0!
                bg-black/10
            "
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">
          {initialLocation ? "Edit geofence" : "Create geofence"}
        </DialogTitle>

        <div className="bg-white dark:bg-card flex-1 min-h-0 flex flex-col">
          <div className="w-full p-6 flex-1 min-h-0 flex flex-col">
            <div className="pb-6 shrink-0">
              {manageId ? (
                <ClientInfoGeoFenceHeader />
              ) : (
                <ProjectGeoFenceHeader />
              )}
            </div>

            {open && (
              <AddMap
                initialLocation={initialLocation}
                onClose={onClose}
                initialCenter={initialCenter}
                initialZoom={initialZoom}
                className="flex-1 min-h-0"
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateGeofence;
