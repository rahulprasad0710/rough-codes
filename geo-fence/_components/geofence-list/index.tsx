import { Edit3, Plus, Trash } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  type SheetProps,
  SheetTitle,
} from "@/components/ui/sheet";
import { Typography } from "@/components/ui/typography";
import useDefaultLocation from "@/hooks/geoFence/map/use-default-location.hook";
import type { DrawnGeofence } from "@/utils/geofence.types";

import { getPolygonCenter } from "@/utils/geofence-map.utils";
import type { T_Boundary } from "../../_types";
import CreateGeofence from "../create-geofence";
import DeleteBoundary from "../delete-zone";

const GeoFenceList = ({
  mode = "create",
  projectId,
  boundaries,
  clientInfoId,
  showBoundaries,

  ...props
}: SheetProps & {
  mode?: "create" | "edit" | "duplicate";
  projectId: string | undefined;
  boundaries: T_Boundary[];
  clientInfoId: string | undefined;
  showBoundaries: T_Boundary[];
}) => {
  const {
    initialCenter: defaultCenter,
    initialZoom: defaultZoom,
    boundaryZoom,
  } = useDefaultLocation();

  //
  const [openAddBoundary, setOpenAddBoundary] = useState<boolean>(false);
  const [initialLocationState, setInitialLocationState] =
    useState<DrawnGeofence | null>(null);
  const [initialZoomState, setInitialZoomState] = useState<number>(defaultZoom);
  const [initialCenterState, setInitialCenterState] = useState<
    [lng: number, lat: number] | undefined
  >(undefined);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
  const [selectedBoundary, setSelectedBoundary] = useState<T_Boundary | null>(
    null,
  );

  const handleClose = () => {
    setOpenAddBoundary(false);
  };

  const handleEdit = (boundary: T_Boundary) => {
    const selectedBoundaryItem: DrawnGeofence = {
      boundaryName: boundary.name,
      id: boundary.id,
      geoJson: boundary.polygonPoints,
      type: "polygon",
    };

    const initialCenter: [lng: number, lat: number] | undefined =
      selectedBoundaryItem.geoJson
        ? getPolygonCenter(selectedBoundaryItem.geoJson)
        : defaultCenter;

    const initialZoom: number = selectedBoundaryItem.geoJson
      ? boundaryZoom
      : defaultZoom;

    setInitialZoomState(initialZoom);

    setInitialLocationState(selectedBoundaryItem);
    setInitialCenterState(initialCenter);
    setOpenAddBoundary(true);
  };

  const handleAdd = () => {
    const initialCenter: [lng: number, lat: number] | undefined = defaultCenter;
    setInitialZoomState(defaultZoom);
    setInitialCenterState(initialCenter);
    setInitialLocationState(null);
    setOpenAddBoundary(true);
  };

  const handleDelete = (location: T_Boundary) => {
    setSelectedBoundary(location);
    setOpenDeleteModal(true);
  };

  return (
    <Sheet
      {...props}
      onOpenChange={(open) => {
        if (!open) {
          props.onOpenChange?.(open);
        }
      }}
      open={props?.open}
    >
      <SheetContent className="gap-4">
        <SheetHeader className="border-b">
          <SheetTitle>Geofence</SheetTitle>
          <SheetDescription>
            Below are the list of all the geofenced area
          </SheetDescription>
        </SheetHeader>
        {clientInfoId && (
          <div className="px-4 ">
            <Typography className="px-4 font-medium ">
              Project Boundaries
            </Typography>
            <div className="mb-4 flex flex-col gap-3 px-4 pt-4 ">
              {showBoundaries.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No project boundaries added yet.
                </p>
              )}

              {showBoundaries?.map((boundary) => (
                <div
                  key={boundary.id}
                  className="flex items-center justify-between rounded-md bg-muted px-4 py-3"
                >
                  <div>
                    <p className="font-medium">{boundary.name}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="px-4 ">
          {/* {clientInfoId && (
                        <Typography className='px-4 font-medium pb-4'>
                            User Boundaries
                        </Typography>
                    )} */}
          <div className="px-4">
            <Button
              className="w-full"
              size={"lg"}
              variant={"default"}
              onClick={() => handleAdd()}
            >
              <Plus />
              Add Boundary
            </Button>
          </div>
          <div className="mb-4 flex flex-col gap-3 px-4 py-4">
            {boundaries?.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No boundaries added yet.
              </p>
            )}

            {boundaries?.map((boundary) => (
              <div
                key={boundary.id}
                className="flex items-center justify-between rounded-md bg-muted px-4 py-3"
              >
                <div>
                  <p className="font-medium">{boundary.name}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Edit ${boundary.name}`}
                    onClick={() => handleEdit(boundary)}
                  >
                    <Edit3 className="size-4" />
                  </Button>
                  <Button
                    variant="ghost-destructive"
                    size="icon"
                    onClick={() => handleDelete(boundary)}
                    aria-label={`Delete ${boundary.name}`}
                  >
                    <Trash className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SheetContent>
      <CreateGeofence
        initialLocation={initialLocationState}
        open={openAddBoundary}
        onClose={() => handleClose()}
        initialCenter={initialCenterState}
        initialZoom={initialZoomState}
      />
      <DeleteBoundary
        open={openDeleteModal}
        onOpenChange={() => setOpenDeleteModal(false)}
        selectedBoundary={selectedBoundary}
      />
    </Sheet>
  );
};

export default GeoFenceList;
