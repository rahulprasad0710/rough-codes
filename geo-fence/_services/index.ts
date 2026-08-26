import type { AxiosResponse } from "axios";
import type { StyleSpecification } from "maplibre-gl";
import { apiV1 } from "@/lib/axios";
import type { T_ReqQueryParams } from "@/types/api/pagination.types";
import type { T_Response } from "@/types/api/response.types";
import { SetParams } from "@/utils/api.utils";

import type {
  geofenceBoundaryCreateSchemaType,
  geofenceZoneCreateSchemaType,
} from "../_schemas";
import type { T_Location, T_Zone } from "../_types";

// GEO FENCE MAP

export const getLocations = async ({
  queryParams,
}: {
  queryParams?: T_ReqQueryParams;
}) => {
  const params = SetParams(queryParams);

  const response: AxiosResponse<T_Response<T_Location[]>> = await apiV1.get(
    `/geofence/locations`,
    {
      params,
    },
  );
  return response.data;
};

export const getMap = async ({
  queryParams,
}: {
  queryParams?: T_ReqQueryParams;
}) => {
  const params = SetParams(queryParams);

  const response: AxiosResponse<T_Response<StyleSpecification>> =
    await apiV1.get(`/geofence/map`, { params });
  return response.data.data;
};

// GEO FENCE ZONE

export const createGeoFenceZone = async ({
  companyId,
  payload,
}: {
  companyId: string;
  payload: geofenceZoneCreateSchemaType;
}) => {
  const res: AxiosResponse<T_Response<{ id: string }>> = await apiV1.post(
    `/geofence-zones/${companyId}`,
    payload,
  );
  return res.data;
};

// GEO FENCE BOUNDARY LIST BY PROJECT PR CLIENT INFO ID

export const getAllGeoFenceBoundary = async ({
  projectId,
  queryParams,
  companyId,
  clientInfoId,
}: {
  projectId: string | undefined;
  clientInfoId: string | undefined;
  queryParams?: T_ReqQueryParams;
  companyId: string;
}) => {
  const params = SetParams(queryParams);

  const response: AxiosResponse<T_Response<T_Zone>> = await apiV1.get(
    `/geofence-zones/${companyId}`,
    {
      params: {
        ...params,
        projectId,
        clientInfoId,
      },
    },
  );
  return response.data;
};

// GEO FENCE BOUNDARY API

export const createGeoFenceBoundary = async ({
  companyId,
  payload,
}: {
  companyId: string;
  payload: geofenceBoundaryCreateSchemaType;
}) => {
  const res: AxiosResponse<T_Response<{ id: string }>> = await apiV1.post(
    `/geofence-boundaries/${companyId}`,
    payload,
  );
  return res.data;
};

export const editGeoFenceBoundary = async ({
  companyId,
  id,
  payload,
}: {
  companyId: string;
  id: string;
  payload: geofenceBoundaryCreateSchemaType;
}) => {
  const res: AxiosResponse<T_Response<{ id: string }>> = await apiV1.patch(
    `/geofence-boundaries/${companyId}/${id}`,
    payload,
  );
  return res.data;
};

export const deleteGeoFenceBoundary = async ({
  companyId,
  id,
}: {
  companyId: string;
  id: string;
}) => {
  const res: AxiosResponse<T_Response<{ id: string }>> = await apiV1.delete(
    `/geofence-boundaries/${companyId}/${id}`,
  );
  return res.data;
};
