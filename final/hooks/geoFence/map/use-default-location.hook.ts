"use client";

import {
  BOUNDARY_ZOOM,
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
} from "@/constants/geofence.constants";

type UseDefaultLocationReturn = {
  initialCenter: [lng: number, lat: number];
  initialZoom: number;
  boundaryZoom: number;
};

const useDefaultLocation = (): UseDefaultLocationReturn => {
  return {
    initialCenter: DEFAULT_CENTER,
    initialZoom: DEFAULT_ZOOM,
    boundaryZoom: BOUNDARY_ZOOM,
  };
};

export default useDefaultLocation;
