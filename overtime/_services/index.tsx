import type { AxiosResponse } from "axios";

import { apiV1 } from "@/lib/axios";
import type {
  T_ReqQueryParams,
  T_ResponsePaginationFilter,
} from "@/types/api/pagination.types";
import type { T_Response } from "@/types/api/response.types";
import type {
  IOvertimePolicyAssignedEmployeeType,
  OvertimePolicyType,
} from "@/types/overtime-policy.types";
import { SetParams } from "@/utils/api.utils";
import type { OvertimePolicyPayload } from "../_schemas/rules";

// GET ALL
export async function getAllOvertimePolicies({
  companyId,
  queryParams,
}: {
  companyId: string;
  queryParams?: T_ReqQueryParams;
}) {
  const params = SetParams(queryParams);
  const response: AxiosResponse<
    T_ResponsePaginationFilter<OvertimePolicyType[]>
  > = await apiV1.get(`/overtime-policies/${companyId}`, {
    params,
  });
  return response.data;
}

// GET BY ID
export async function getSingleOvertimePolicy({
  companyId,
  policyId,
}: {
  companyId: string;
  policyId: string;
}) {
  const response: AxiosResponse<T_Response<OvertimePolicyType>> =
    await apiV1.get(`/overtime-policies/${companyId}/${policyId}`);
  return response.data;
}

// POST CREATE
export async function createOvertimePolicy({
  companyId,
  payload,
}: {
  companyId: string;
  payload: OvertimePolicyPayload;
}) {
  const response: AxiosResponse<T_Response<OvertimePolicyType>> =
    await apiV1.post(`/overtime-policies/${companyId}`, payload);
  return response;
}

// PATCH UPDATE
export async function updateOvertimePolicy({
  companyId,
  payload,
  policyId,
}: {
  companyId: string;
  payload: OvertimePolicyPayload;
  policyId: string;
}) {
  const response: AxiosResponse<T_Response<OvertimePolicyType>> =
    await apiV1.patch(`/overtime-policies/${companyId}/${policyId}`, payload);
  return response;
}

// PUT | ARCHIVE
export async function archiveOvertimePolicy({
  companyId,
  policyId,
}: {
  companyId: string;
  policyId: string;
}) {
  const response = await apiV1.put(
    `/overtime-policies/${companyId}/${policyId}`,
  );
  return response.data;
}

// POST STATUS
export async function changeOvertimePolicyStatus({
  companyId,
  policyId,
}: {
  companyId: string;
  policyId: string;
}) {
  const response = await apiV1.post(
    `/overtime-policies/${companyId}/${policyId}/status`,
  );
  return response.data;
}

// GET ASSIGNED EMPLOYEE

export async function getOvertimePolicyAssignedEmployee({
  companyId,
  policyId,
  queryParams,
}: {
  companyId: string;
  policyId: string;
  queryParams?: T_ReqQueryParams;
}) {
  const params = SetParams(queryParams);
  const response: AxiosResponse<
    T_ResponsePaginationFilter<IOvertimePolicyAssignedEmployeeType[]>
  > = await apiV1.get(
    `/overtime-policies/${companyId}/${policyId}/assigned-users`,
    {
      params,
    },
  );
  return response.data;
}

// PATCH ASSIGN EMPLOYEE
export async function assignEmployee({
  companyId,
  payload,
  policyId,
}: {
  companyId: string;
  payload: {
    userRoleId: string;
  };
  policyId: string;
}) {
  const response: AxiosResponse<T_Response<[]>> = await apiV1.patch(
    `/overtime-policies/${companyId}/${policyId}/assign-employee`,
    payload,
  );
  return response;
}

// PATCH UNASSIGN EMPLOYEE
export async function unassignEmployee({
  companyId,
  payload,
  policyId,
}: {
  companyId: string;
  payload: {
    userRoleId: string;
  };
  policyId: string;
}) {
  const response: AxiosResponse<T_Response<OvertimePolicyType>> =
    await apiV1.patch(
      `/overtime-policies/${companyId}/${policyId}/unassign-employee`,
      payload,
    );
  return response?.data;
}
