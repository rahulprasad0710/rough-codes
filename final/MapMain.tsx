"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import PageWrapper from "@/components/layout/wrappers/page-wrapper";
import LoadingScreen from "@/components/shared/loading-screen";
import useCompanyParams from "@/hooks/company/use-company-params";
import useGetGeoFenceBoundary from "@/hooks/geoFence/boundary/use-get-all-boundary.hook";
import type { DrawnGeofence } from "@/utils/geofence.types";
import { ViewMap } from "@/components/shared/geo-fence/_components/view-map/ViewMap";
import GeoFenceList from "@/components/shared/geo-fence/_components/geofence-list";
import { Button } from "@/components/ui/button";
import { getPolygonCenter } from "@/utils/geofence-map.utils";
import useGetSingleClientInfo from "@/hooks/users/client-infos/use-get-single-client-info.hook";
import ClientInfoGeoFenceHeader from "./_components/header";
import useDefaultLocation from "@/hooks/geoFence/map/use-default-location.hook";

const ClientInfoGeoFenceMainPage = () => {
    const companyId = useCompanyParams();

    const { initialCenter: defaultCenter, initialZoom: defaultZoom } =
        useDefaultLocation();
    const [showGeoFenceListModal, setShowGeoFenceListModal] =
        useState<boolean>(false);

    const { "manage-id": manageId, "user-id": userId } = useParams<{
        "manage-id": string;
        "user-id": string;
    }>();

    const clientInfoQuery = useGetSingleClientInfo({
        companyId,
        manageId,
        userId,
    });

    const clientInfo = clientInfoQuery.data?.data;

    const {
        data: geoFenceZoneList,
        isLoading: isGeoFenceListLoading,
        isError: isGeoFenceListError,
    } = useGetGeoFenceBoundary({
        projectId: undefined,
        companyId,
        clientInfoId: manageId,
    });

    const {
        data: projectGeoFenceZoneList,
        isLoading: isProjectGeoFenceListLoading,
        isError: isProjectGeoFenceListError,
    } = useGetGeoFenceBoundary({
        projectId: clientInfo?.project?.id,
        companyId,
        clientInfoId: manageId,
        enabled: !!clientInfo?.project?.id,
    });

    const isLoading =
        clientInfoQuery.isLoading ||
        isGeoFenceListLoading ||
        (!!clientInfo?.project?.id && isProjectGeoFenceListLoading);

    if (isLoading) {
        return <LoadingScreen />;
    }

    const clientInfoBoundaries = isGeoFenceListError
        ? []
        : (geoFenceZoneList?.data?.boundaries ?? []);

    const projectBoundaries = isProjectGeoFenceListError
        ? []
        : (projectGeoFenceZoneList?.data?.boundaries ?? []);

    const clientInfoBoundaryList: DrawnGeofence[] = clientInfoBoundaries.map(
        (item) => {
            return {
                boundaryName: item.name,
                geoJson: item?.polygonPoints,
                id: item.id,
                type: "polygon" as const,
                boundaryType: "CLIENT_INFO" as const,
            };
        },
    );

    const projectBoundaryList: DrawnGeofence[] = projectBoundaries.map(
        (item) => {
            return {
                boundaryName: item.name,
                geoJson: item?.polygonPoints,
                id: item.id,
                type: "polygon" as const,
                boundaryType: "PROJECT" as const,
            };
        },
    );

    const totalBoundaryList = [
        ...projectBoundaryList,
        ...clientInfoBoundaryList,
    ];

    const firstValidBoundary = clientInfoBoundaryList.find((b) => b.geoJson);

    const initialCenter: [lng: number, lat: number] =
        (firstValidBoundary
            ? getPolygonCenter(firstValidBoundary.geoJson)
            : undefined) ?? defaultCenter;

    return (
        <PageWrapper>
            <header className='col-span-12'>
                <div className='flex justify-between'>
                    {/* <ClientInfoGeoFenceHeader /> */}

                    <Button onClick={() => setShowGeoFenceListModal(true)}>
                        View Boundaries
                    </Button>
                </div>
            </header>
            <main className='col-span-12'>
                <ViewMap
                    locations={totalBoundaryList}
                    className='h-full w-full'
                    initialCenter={initialCenter}
                    key={"client-info-main-page"}
                    isMainPage={!showGeoFenceListModal}
                    initialZoom={defaultZoom}
                />
                <GeoFenceList
                    open={showGeoFenceListModal}
                    onOpenChange={() => setShowGeoFenceListModal(false)}
                    projectId={undefined}
                    boundaries={clientInfoBoundaries}
                    clientInfoId={manageId}
                    showBoundaries={projectBoundaries}
                    // initialCenter={initialCenter}
                />
            </main>
        </PageWrapper>
    );
};

export default ClientInfoGeoFenceMainPage;
