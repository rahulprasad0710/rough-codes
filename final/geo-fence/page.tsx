"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import PageWrapper from "@/components/layout/wrappers/page-wrapper";
import GeoFenceList from "@/components/shared/geo-fence/_components/geofence-list";
import ViewMap from "@/components/shared/geo-fence/_components/view-map/ViewMap";
import LoadingScreen from "@/components/shared/loading-screen";
import { Button } from "@/components/ui/button";
import useCompanyParams from "@/hooks/company/use-company-params";
import useGetGeoFenceBoundary from "@/hooks/geoFence/boundary/use-get-all-boundary.hook";
import useDefaultLocation from "@/hooks/geoFence/map/use-default-location.hook";
import useGetClient from "@/hooks/parties/clients/use-get-client.hook";
import useGetProject from "@/hooks/projects/use-get-project.hook";
import useGetProjectUsage from "@/hooks/projects/use-get-project-usage.hook";
import type { DrawnGeofence } from "@/utils/geofence.types";
import { getPolygonCenter } from "@/utils/geofence-map.utils";
import ProjectGeoFenceHeader from "./_components/header";

const ProjectGeoFenceMainPage = () => {
  const companyId = useCompanyParams();

  const { initialCenter: defaultCenter, initialZoom: defaultZoom } =
    useDefaultLocation();

  const [showGeoFenceListModal, setShowGeoFenceListModal] =
    useState<boolean>(false);
  const { "client-id": clientId } = useParams<{ "client-id": string }>();
  const { "project-id": projectId } = useParams<{ "project-id": string }>();

  const {
    data: geoFenceZoneList,
    isLoading: isGeoFenceListLoading,
    error,
  } = useGetGeoFenceBoundary({
    projectId,
    companyId,
    clientInfoId: undefined,
  });

  const clientQuery = useGetClient({
    clientId,
    companyId,
  });
  const projectQuery = useGetProject({
    projectId,
    companyId,
  });
  const usageQuery = useGetProjectUsage({
    companyId,
    id: projectId,
  });

  if (projectQuery.isLoading || clientQuery.isLoading || usageQuery.isLoading) {
    return <LoadingScreen />;
  }

  if (!projectQuery.data) {
    toast.warning("Project not found");
  }

  if (!clientQuery.data) {
    toast.warning("Client not found");
  }

  const boundaryList: DrawnGeofence[] =
    geoFenceZoneList?.data?.boundaries?.map((item) => {
      return {
        boundaryName: item.name,
        geoJson: item?.polygonPoints,
        id: item.id,
        type: "polygon" as const,
        boundaryType: "PROJECT",
      };
    }) ?? [];

  const initialCenter: [lng: number, lat: number] =
    boundaryList.length > 0
      ? (getPolygonCenter(boundaryList[0].geoJson) ?? defaultCenter)
      : defaultCenter;

  console.log({
    boundaryList,
    initialCenter,
  });

  return (
    <PageWrapper>
      <header className="col-span-12">
        <div className="flex justify-between">
          <ProjectGeoFenceHeader />
          <Button onClick={() => setShowGeoFenceListModal(true)}>
            View Boundaries
          </Button>
        </div>
      </header>
      <main className="col-span-12">
        <div className="h-[85vh] w-full">
          {isGeoFenceListLoading ? (
            <LoadingScreen />
          ) : (
            <ViewMap
              locations={boundaryList}
              className="h-full w-full"
              initialCenter={initialCenter}
              key={"main-page"}
              isMainPage={!showGeoFenceListModal}
              initialZoom={defaultZoom}
            />
          )}
        </div>
        <GeoFenceList
          open={showGeoFenceListModal}
          onOpenChange={() => setShowGeoFenceListModal(false)}
          projectId={projectId}
          boundaries={geoFenceZoneList?.data?.boundaries ?? []}
          clientInfoId={undefined}
          showBoundaries={[]}
        />
      </main>
    </PageWrapper>
  );
};

export default ProjectGeoFenceMainPage;
