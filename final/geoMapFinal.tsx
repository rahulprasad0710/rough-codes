"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import PageWrapper from "@/components/layout/wrappers/page-wrapper";
import LoadingScreen from "@/components/shared/loading-screen";
import useCompanyParams from "@/hooks/company/use-company-params";
import useGetGeoFenceBoundary from "@/hooks/geoFence/boundary/use-get-all-boundary.hook";
import type { DrawnGeofence } from "@/utils/geofence.types";
import ProjectGeoFenceHeader from "./_components/header";
import { ViewMap } from "@/components/shared/geo-fence/_components/view-map/ViewMap";
import GeoFenceList from "@/components/shared/geo-fence/_components/geofence-list";
import { Button } from "@/components/ui/button";
import useGetUserProfile from "@/hooks/shared/use-get-user-profile";
import useGetLocations from "@/hooks/geoFence/map/use-get-locations.hook";
import { getPolygonCenter } from "@/utils/geofence-map.utils";
import ClientInfoGeoFenceHeader from "./_components/header";

const ClientInfoGeoFenceMainPage = () => {
    const companyId = useCompanyParams();
    const userQuery = useGetUserProfile();

    const { data: userData } = userQuery;

    const userLocation =
        userData?.data?.address?.city ?? userData?.data?.address?.country;

    const locationQuery = useGetLocations({
        queryParams: { searchQuery: userLocation },
    });

    const [showGeoFenceListModal, setShowGeoFenceListModal] =
        useState<boolean>(false);

    const { "project-id": projectId } = useParams<{ "project-id": string }>();

    const { data: geoFenceZoneList, isLoading: isGeoFenceListLoading } =
        useGetGeoFenceBoundary({
            projectId,
            companyId,
            clientInfoId: undefined,
        });

    if (isGeoFenceListLoading) {
        return <LoadingScreen />;
    }

    const boundaryList: DrawnGeofence[] =
        geoFenceZoneList?.data?.boundaries?.map((item) => {
            return {
                boundaryName: item.name,
                geoJson: item?.polygonPoints,
                id: item.id,
                type: "polygon" as const,
            };
        }) ?? [];

    const initialCenter: [lng: number, lat: number] | undefined =
        boundaryList.length > 0
            ? getPolygonCenter(boundaryList[0].geoJson)
            : locationQuery.data?.data?.[0]
              ? [locationQuery.data.data[0].lng, locationQuery.data.data[0].lat]
              : undefined;

    console.log({ initialCenter });

    return (
        <PageWrapper>
            <header className='col-span-12'>
                <div className='flex justify-between '>
                    <ClientInfoGeoFenceHeader />
                    <Button onClick={() => setShowGeoFenceListModal(true)}>
                        View Boundaries
                    </Button>
                </div>
            </header>
            <main className='col-span-12'>
                <div className='h-[85vh] w-full'>
                    <ViewMap
                        locations={boundaryList}
                        className='h-full w-full'
                        initialCenter={initialCenter}
                        key={"client-info-main-page"}
                        isMainPage={!showGeoFenceListModal}
                        initialZoom={1}
                    />
                </div>
                <GeoFenceList
                    open={showGeoFenceListModal}
                    onOpenChange={() => setShowGeoFenceListModal(false)}
                    projectId={projectId}
                    boundaries={geoFenceZoneList?.data?.boundaries ?? []}
                    showBoundaries={[]}
                    clientInfoId={undefined}
                />
            </main>
        </PageWrapper>
    );
};

export default ClientInfoGeoFenceMainPage;
