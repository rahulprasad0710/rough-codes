import { type UseQueryOptions, useQuery } from "@tanstack/react-query";
import type { StyleSpecification } from "maplibre-gl";
import { getMap } from "@/components/shared/geo-fence/_services";
import type { T_ReqQueryParams } from "@/types/api/pagination.types";

type T_MapResponseType = StyleSpecification;

interface UseGetMapProps
  extends Omit<
    UseQueryOptions<T_MapResponseType, Error, T_MapResponseType>,
    "queryKey" | "queryFn"
  > {
  queryParams?: T_ReqQueryParams;
}

export const getMapQueryKey = "get-map-style";

const useGetMap = ({ queryParams, ...options }: UseGetMapProps = {}) => {
  return useQuery<T_MapResponseType>({
    queryKey: [getMapQueryKey, queryParams],
    queryFn: async () => await getMap({ queryParams }),

    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1,
    ...options,
  });
};

export default useGetMap;
