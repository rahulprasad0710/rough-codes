"use client";

import { MapPin } from "lucide-react";
import type { Map as MapLibreMap } from "maplibre-gl";
import * as maplibregl from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type { Root } from "react-dom/client";

import "maplibre-gl/dist/maplibre-gl.css";

import { toast } from "sonner";
import LoadingScreen from "@/components/shared/loading-screen";
import {
  BOUNDARY_COLORS,
  BOUNDARY_TEXT_CLASS,
  BOUNDARY_ZOOM,
  DEFAULT_CENTER,
  FILL_LAYER_ID,
  LINE_LAYER_ID,
  OUTLINE_SOURCE_ID,
} from "@/constants/geofence.constants";
import useDefaultLocation from "@/hooks/geoFence/map/use-default-location.hook";
import useGetMap from "@/hooks/geoFence/map/use-get-map.hook";
import type { DrawnGeofence, T_MapUsedFor } from "@/utils/geofence.types";
import {
  createMarkerPin,
  geofenceToGeoJSONFeature,
  getGeofenceCenter,
} from "@/utils/geofence-map.utils";

const getBoundaryColor = (boundaryType?: T_MapUsedFor) =>
  BOUNDARY_COLORS[boundaryType ?? "PROJECT"];

const getBoundaryTextClass = (boundaryType?: T_MapUsedFor) =>
  BOUNDARY_TEXT_CLASS[boundaryType ?? "PROJECT"];

type ViewMapProps = {
  locations: DrawnGeofence[];
  initialCenter?: [lng: number, lat: number];
  initialZoom?: number;
  zoneId?: string;
  onChange?: (geofence: DrawnGeofence, index: number) => void;
  className?: string;
  isMainPage?: boolean;
  mapUsedFor?: T_MapUsedFor;
};

function ViewMap({
  locations,
  initialCenter = DEFAULT_CENTER,
  initialZoom = BOUNDARY_ZOOM,
  onChange,
  className,
  isMainPage,
}: ViewMapProps) {
  const { boundaryZoom } = useDefaultLocation();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markersRef = useRef<{ marker: maplibregl.Marker; root: Root }[]>([]);

  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const {
    data: mapStyle,
    isLoading: isStyleLoading,
    isError: isStyleError,
    error: styleError,
  } = useGetMap();

  const clearMarkers = () => {
    markersRef.current.forEach(({ marker, root }) => {
      queueMicrotask(() => root.unmount());
      marker.remove();
    });
    markersRef.current = [];
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current || !mapStyle) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: mapStyle,
      center: initialCenter,
      zoom: initialZoom,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    map.on("error", (e) => {
      setMapError(e.error?.message ?? "Map failed to load a resource");
      toast.error("Failed to load map.");
    });

    map.on("load", () => {
      map.resize();

      map.addSource(OUTLINE_SOURCE_ID, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });
      map.addLayer({
        id: FILL_LAYER_ID,
        type: "fill",
        source: OUTLINE_SOURCE_ID,
        paint: {
          "fill-color": [
            "match",
            ["get", "boundaryType"],
            "CLIENT_INFO",
            BOUNDARY_COLORS.CLIENT_INFO,
            BOUNDARY_COLORS.PROJECT,
          ],
          "fill-opacity": 0.1,
        },
      });
      map.addLayer({
        id: LINE_LAYER_ID,
        type: "line",
        source: OUTLINE_SOURCE_ID,
        paint: {
          "line-color": [
            "match",
            ["get", "boundaryType"],
            "CLIENT_INFO",
            BOUNDARY_COLORS.CLIENT_INFO,
            BOUNDARY_COLORS.PROJECT,
          ],
          "line-width": 2,
        },
      });

      mapRef.current = map;
      setMapReady(true);
    });

    return () => {
      clearMarkers();
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapStyle]);

  useEffect(() => {
    if (!mapReady || !containerRef.current) return;
    const ro = new ResizeObserver(() => mapRef.current?.resize());
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, [mapReady]);

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;

    const source = map.getSource(OUTLINE_SOURCE_ID) as
      | maplibregl.GeoJSONSource
      | undefined;
    source?.setData({
      type: "FeatureCollection",
      features: locations.map(geofenceToGeoJSONFeature),
    });

    clearMarkers();
    locations.forEach((geofence, i) => {
      const { element, root } = createMarkerPin(
        getBoundaryColor(geofence.boundaryType),
      );
      element.addEventListener("click", () => onChange?.(geofence, i));
      const marker = new maplibregl.Marker({ element })
        .setLngLat(getGeofenceCenter(geofence))
        .addTo(map);
      markersRef.current.push({ marker, root });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapReady, locations]);

  const flyToGeofence = (geofence: DrawnGeofence) => {
    mapRef.current?.flyTo({
      center: getGeofenceCenter(geofence),
      zoom: boundaryZoom,
    });
  };

  if (mapError || isStyleError) {
    return (
      <div
        className={`flex h-full w-full items-center justify-center rounded-lg border border-destructive/50 bg-destructive/5 text-sm text-destructive ${className ?? ""}`}
      >
        Failed to load map
      </div>
    );
  }

  return (
    <div
      className={` relative flex h-full w-full min-h-0 flex-col ${className ?? ""}`}
    >
      <div className="absolute top-2 left-2 z-100">
        {isMainPage && locations && locations.length > 0 && (
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {locations.map((geofence, i) => (
              <button
                key={geofence.id ?? `${geofence.type}-${i}`}
                type="button"
                onClick={() => flyToGeofence(geofence)}
                disabled={!mapReady}
                className="inline-flex items-center gap-1.5 rounded-md border bg-white border-border px-3 py-1.5 text-sm font-medium hover:bg-accent"
              >
                <MapPin
                  size={14}
                  className={getBoundaryTextClass(geofence.boundaryType)}
                />
                {geofence.boundaryName ?? `Zone ${i + 1}`}
              </button>
            ))}
          </div>
        )}
      </div>
      {isStyleLoading ? (
        <LoadingScreen></LoadingScreen>
      ) : (
        <div
          ref={containerRef}
          className="min-h-0 w-full flex-1 overflow-hidden rounded-lg border border-border"
        ></div>
      )}
    </div>
  );
}

export default ViewMap;
