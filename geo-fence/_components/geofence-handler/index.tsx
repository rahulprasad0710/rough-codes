"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "@uidotdev/usehooks";
import { MapPin, SearchIcon } from "lucide-react";
import { useParams } from "next/navigation";
import {
  type Dispatch,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import LoadingScreen from "@/components/shared/loading-screen";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Typography } from "@/components/ui/typography";

import useCompanyParams from "@/hooks/company/use-company-params";
import useGetGeoFenceBoundary from "@/hooks/geoFence/boundary/use-get-all-boundary.hook";
import useGetLocations from "@/hooks/geoFence/map/use-get-locations.hook";
import { MakeDataTestId } from "@/utils/automation.utils";
import type { DrawnGeofence } from "@/utils/geofence.types";
import {
  boundarySchema,
  type geofenceBoundaryCreateSchemaType,
} from "../../_schemas";
import {
  createGeoFenceBoundary,
  createGeoFenceZone,
  editGeoFenceBoundary,
} from "../../_services";
import type { T_Location } from "../../_types";

type T_Props = {
  getCurrentGeofence: () => DrawnGeofence | null;
  disabled: boolean;
  boundaryId?: string;
  name: string;
  thresholdValue?: number;
  selectSearchResult: (result: T_Location) => void;
  // MAP Function
  startDrawing: () => void;
  stopDrawing: () => void;
  deleteShape: () => void;
  hasShape: boolean;
  mapReady: boolean;
  onClose: () => void;
  setIsDrawing: Dispatch<SetStateAction<boolean>>;
  isDrawing: boolean;
};

const GeoFenceHandler = (props: T_Props) => {
  const {
    getCurrentGeofence,
    disabled,
    boundaryId,
    name,
    thresholdValue,
    selectSearchResult,
    hasShape,
    mapReady,
    onClose,
    startDrawing,
    isDrawing,
    setIsDrawing,
  } = props;

  const companyId = useCompanyParams();
  const { "project-id": projectId } = useParams<{ "project-id": string }>();
  const { "manage-id": clientInfoId } = useParams<{ "manage-id": string }>();
  const form = useForm({
    resolver: zodResolver(boundarySchema),
    defaultValues: {
      name: name ?? "",
    },
  });

  useEffect(() => {
    if (boundaryId && name) {
      form.reset({ name });
    }
  }, [name, boundaryId]);

  const { data: geoFenceZoneResult, isLoading: isGeoFenceZoneLoading } =
    useGetGeoFenceBoundary({
      projectId: clientInfoId ? undefined : projectId,
      companyId,
      clientInfoId,
    });

  const queryClient = useQueryClient();

  // --- location search state ---
  const [showResults, setShowResults] = useState<boolean>(false);
  const [search, setSearch] = useState("");
  const debouncedSearchTerm = useDebounce(search, 300);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  const locationQuery = useGetLocations({
    queryParams: { searchQuery: debouncedSearchTerm },
    deps: [debouncedSearchTerm],
    enabled: !!debouncedSearchTerm,
  });

  const handleSetLocationToMap = (result: T_Location) => {
    selectSearchResult(result);
    setSearch(result.displayName);
    setShowResults(false);
  };

  // Close the results dropdown when clicking outside the search box
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { mutate: submitGeoFence, isPending: isSubmitting } = useMutation({
    mutationFn: async () => {
      const drawnGeofence = getCurrentGeofence();

      if (!boundaryId && !drawnGeofence) {
        throw new Error("Draw Boundary");
      }
      const existingBoundary = boundaryId
        ? geoFenceZoneResult?.data?.boundaries?.find((b) => b.id === boundaryId)
        : undefined;

      const polygonPoints =
        drawnGeofence?.geoJson ?? existingBoundary?.polygonPoints;

      if (!polygonPoints) {
        throw new Error("Draw a geofence boundary before submitting.");
      }

      let geoFenceZoneId = geoFenceZoneResult?.data?.id;

      if (!geoFenceZoneId) {
        const zoneResult = await createGeoFenceZone({
          companyId,
          payload: {
            clientInfoId: clientInfoId,
            projectId: clientInfoId ? undefined : projectId,
          },
        });
        geoFenceZoneId = zoneResult.data?.id;
      }

      if (!geoFenceZoneId) {
        throw new Error("Failed to resolve a geofence zone id.");
      }

      const { name: boundaryName } = form.getValues();

      const boundaryPayload: geofenceBoundaryCreateSchemaType = {
        name: boundaryName,
        polygonPoints,
        thresholdValue: thresholdValue ?? 0,
        geoFenceZoneId,
      };

      if (boundaryId) {
        return editGeoFenceBoundary({
          companyId,
          id: boundaryId,
          payload: boundaryPayload,
        });
      }

      return createGeoFenceBoundary({
        companyId,
        payload: boundaryPayload,
      });
    },
    onSuccess: () => {
      toast.success(
        boundaryId
          ? "Geofence boundary updated successfully"
          : "Geofence boundary created successfully",
      );
      queryClient.invalidateQueries({
        queryKey: ["get-geofence-boundary"],
      });
      queryClient.invalidateQueries({
        queryKey: ["geofence-boundaries"],
      });
      onClose();
    },
    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save geofence boundary",
      );
    },
  });

  const handleDraw = () => {
    setIsDrawing(true);
    startDrawing();
  };

  const handleSubmit = form.handleSubmit(() => {
    submitGeoFence();
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-medium">
          {boundaryId ? `Edit Boundary` : `Add Boundary`}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative flex flex-col w-full gap-4">
          <div ref={searchContainerRef} className="relative">
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setShowResults(true);
              }}
              startIcon={SearchIcon}
              onFocus={() => setShowResults(true)}
              placeholder="Search location"
              autoComplete="off"
              {...MakeDataTestId({
                compType: "page",
                compName: "search-location",
                eleType: "input",
                eleName: "location",
              })}
            />

            {showResults && debouncedSearchTerm && (
              <div className="absolute top-full left-0 z-50 mt-1 max-h-72 w-full overflow-auto rounded-md border border-border bg-popover shadow-md">
                {locationQuery.isLoading ? (
                  <div className="relative h-42">
                    <LoadingScreen />
                  </div>
                ) : locationQuery.isError ? (
                  <Typography className="p-2 text-destructive">
                    Something went wrong while trying to get the locations
                  </Typography>
                ) : locationQuery.data?.data.length ? (
                  <div className="space-y-1 p-1">
                    {locationQuery.data.data.map((location, index) => (
                      <div
                        key={location.placeId}
                        {...MakeDataTestId({
                          compType: "list",
                          compName: "search-result",
                          eleName: `${index}`,
                          index,
                          dbId: location.placeId,
                        })}
                        onClick={() => handleSetLocationToMap(location)}
                        className="flex w-full cursor-pointer items-start gap-2 rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
                      >
                        <MapPin size={14} className="mt-0.5 shrink-0" />
                        <Typography
                          className="font-medium line-clamp-1!"
                          {...MakeDataTestId({
                            compType: "list",
                            compName: "search-result",
                            eleName: `${index}-name`,
                          })}
                        >
                          {location.displayName}
                        </Typography>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Typography className="p-2 text-muted-foreground">
                    No results found
                  </Typography>
                )}
              </div>
            )}
          </div>

          <form
            id="holiday-form"
            className="overflow-y-auto"
            onSubmit={handleSubmit}
          >
            <FieldSet>
              <FieldGroup>
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="name">Boundary Name</FieldLabel>
                      <InputGroup>
                        <InputGroupInput
                          {...field}
                          id="name"
                          aria-invalid={fieldState.invalid}
                          value={field.value ?? ""}
                          placeholder="e.g. site boundary"
                        />
                      </InputGroup>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </FieldGroup>
            </FieldSet>
          </form>

          {boundaryId && (
            <Button variant={"soft"} type="button" onClick={handleDraw}>
              {!isDrawing || hasShape ? "Redraw Boundary" : "Draw Boundary"}
            </Button>
          )}

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={disabled || isSubmitting || isGeoFenceZoneLoading}
          >
            {isSubmitting ? "Saving…" : boundaryId ? "Update" : "Submit"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default GeoFenceHandler;
