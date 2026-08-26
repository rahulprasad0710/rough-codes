import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { getAllGeoFenceBoundary } from "@/components/shared/geo-fence/_services";
import type { T_ReqQueryParams } from "@/types/api/pagination.types";

// Return type of your API
type ResponseType = Awaited<ReturnType<typeof getAllGeoFenceBoundary>>;

type UseGetGeoFenceBoundaryProps = {
  projectId: string | undefined;
  clientInfoId: string | undefined;
  companyId: string;
  queryParams?: T_ReqQueryParams;
} & Omit<UseQueryOptions<ResponseType>, "queryKey" | "queryFn">;

export const getGeoFenceBoundaryQueryKey = "get-geofence-boundary";

const useGetGeoFenceBoundary = ({
  projectId,
  companyId,
  clientInfoId,
  queryParams,
  ...options
}: UseGetGeoFenceBoundaryProps) => {
  return useQuery<ResponseType>({
    queryKey: [
      getGeoFenceBoundaryQueryKey,
      companyId,
      projectId,
      clientInfoId,
      queryParams,
    ],
    queryFn: () =>
      getAllGeoFenceBoundary({
        projectId,
        companyId,
        clientInfoId,
        queryParams,
      }),
    retry: (failureCount, error) =>
      isAxiosError(error) && error.response?.status === 404
        ? false
        : failureCount < 3,
    ...options,
  });
};

export default useGetGeoFenceBoundary;
