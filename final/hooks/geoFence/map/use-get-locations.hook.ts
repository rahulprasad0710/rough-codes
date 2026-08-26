import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import { getLocations } from "@/components/shared/geo-fence/_services";
import type { T_ReqQueryParams } from "@/types/api/pagination.types";

// Return type of your API
type ResponseType = Awaited<ReturnType<typeof getLocations>>;

interface UseGetLocationsProps
  extends Omit<
    UseQueryOptions<ResponseType, Error, ResponseType>,
    "queryKey" | "queryFn"
  > {
  queryParams?: T_ReqQueryParams;
  deps?: string[];
}

export const getLocationsQueryKey = "get-locations";

const useGetLocations = ({
  queryParams,
  deps,
  ...options
}: UseGetLocationsProps) => {
  return useQuery<ResponseType>({
    queryKey: [getLocationsQueryKey, queryParams, deps],
    queryFn: () =>
      getLocations({
        queryParams,
      }),
    ...options,
  });
};

export default useGetLocations;
