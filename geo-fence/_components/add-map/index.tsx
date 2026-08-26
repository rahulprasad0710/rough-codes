"use client";

import type { Map as MapLibreMap } from "maplibre-gl";
import * as maplibregl from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  type GeoJSONStoreFeatures,
  TerraDraw,
  TerraDrawPolygonMode,
  TerraDrawSelectMode,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";

import "maplibre-gl/dist/maplibre-gl.css";

import { useParams } from "next/navigation";
import { toast } from "sonner";
import LoadingScreen from "@/components/shared/loading-screen";
import {
  BLUE_DRAW_STYLES,
  BOUNDARY_ZOOM,
  DEFAULT_CENTER,
  DRAW_STYLES,
} from "@/constants/geofence.constants";
import useGetMap from "@/hooks/geoFence/map/use-get-map.hook";
import type { DrawnGeofence, T_MapUsedFor } from "@/utils/geofence.types";
import type { T_Location } from "../../_types";
import GeoFenceHandler from "../geofence-handler";
import ViewMap from "../view-map/ViewMap";

type AddMapProps = {
  initialCenter?: [lng: number, lat: number];
  initialZoom?: number;
  onChange?: (geofence: DrawnGeofence | null) => void;
  className?: string;
  onClose: () => void;
  initialLocation?: DrawnGeofence | null;
};

export function AddMap({
  initialCenter = DEFAULT_CENTER,
  initialZoom = BOUNDARY_ZOOM,
  onChange,
  className,
  onClose,
  initialLocation,
}: AddMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const drawRef = useRef<TerraDraw | null>(null);
  const mapInitializedRef = useRef(false);
  const { "manage-id": manageId } = useParams<{
    "manage-id": string;
  }>();

  const boundaryType: T_MapUsedFor = manageId ? "CLIENT_INFO" : "PROJECT";
  const initialViewRef = useRef({ center: initialCenter, zoom: initialZoom });

  const [isDrawing, setIsDrawing] = useState<boolean>(
    initialLocation?.id ? false : true,
  );

  const [mode, setMode] = useState<"select" | "polygon">("select");
  const [mapReady, setMapReady] = useState(false);
  const [hasShape, setHasShape] = useState(false);

  const {
    data: mapStyle,
    isLoading: isStyleLoading,
    isError: isStyleError,
    error: styleError,
  } = useGetMap({});

  const toGeofence = useCallback(
    (feature: GeoJSONStoreFeatures): DrawnGeofence | null => {
      if (feature.geometry.type !== "Polygon") return null;
      return {
        type: "polygon",
        id: typeof feature.id === "string" ? feature.id : undefined,
        geoJson: feature.geometry as GeoJSON.Polygon,
        boundaryType,
      };
    },
    [boundaryType],
  );

  const clearAllFeatures = useCallback(() => {
    const draw = drawRef.current;
    if (!draw) return;
    const ids = draw.getSnapshot().map((f) => f.id as string);
    if (ids.length > 0) draw.removeFeatures(ids);
  }, []);

  const emitChange = useCallback(() => {
    if (!drawRef.current) return;
    const [feature] = drawRef.current.getSnapshot();
    setHasShape(!!feature);
    onChange?.(feature ? toGeofence(feature) : null);
  }, [onChange, toGeofence]);

  useEffect(() => {
    if (!isDrawing) return;
    if (!containerRef.current || !mapStyle || mapInitializedRef.current) {
      return;
    }
    mapInitializedRef.current = true;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: mapStyle,
      center: initialViewRef.current.center,
      zoom: initialViewRef.current.zoom,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    map.on("error", (e) => {
      toast.error("Fail to load Map.");
    });

    map.on("load", () => {
      map.resize();
      setTimeout(() => map.resize(), 150);

      const draw = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map }),
        modes: [
          new TerraDrawSelectMode({
            flags: {
              polygon: {
                feature: {
                  draggable: true,
                  coordinates: {
                    deletable: true,
                    midpoints: true,
                    draggable: true,
                  },
                },
              },
            },
          }),
          new TerraDrawPolygonMode({
            styles: manageId ? BLUE_DRAW_STYLES : DRAW_STYLES,
          }),
        ],
      });

      draw.start();
      draw.setMode("polygon");
      draw.on("change", emitChange);

      drawRef.current = draw;
      mapRef.current = map;
      setMode("polygon");
      setMapReady(true);
    });

    return () => {
      drawRef.current?.stop();
      drawRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
      mapInitializedRef.current = false;
      setMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapStyle, isDrawing]);

  const startDrawing = useCallback(() => {
    const draw = drawRef.current;
    if (!draw) return;
    clearAllFeatures();
    draw.setMode("polygon");
    setMode("polygon");
    setHasShape(false);
    onChange?.(null);
  }, [clearAllFeatures, onChange]);

  const stopDrawing = useCallback(() => {
    drawRef.current?.setMode("select");
    setMode("select");
  }, []);

  const deleteShape = useCallback(() => {
    clearAllFeatures();
    setHasShape(false);
    setMode("select");
    onChange?.(null);
  }, [clearAllFeatures, onChange]);

  const selectSearchResult = (result: T_Location) => {
    mapRef.current?.flyTo({
      center: [Number(result.lng), Number(result.lat)],
      zoom: 16,
    });
  };

  const getCurrentGeofence = useCallback((): DrawnGeofence | null => {
    const [feature] = drawRef.current?.getSnapshot() ?? [];
    return feature ? toGeofence(feature) : null;
  }, [toGeofence]);

  if (isStyleError) {
    return (
      <div
        className={`flex h-120 w-full items-center justify-center rounded-lg border border-destructive/50 bg-destructive/5 text-sm text-destructive ${className ?? ""}`}
      >
        Failed to load map.
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 overflow-y-auto min-h-0 ${className ?? ""}`}
    >
      <div className="relative lg:col-span-9 md:col-span-12">
        {isStyleLoading && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center text-sm text-muted-foreground">
            <LoadingScreen />
          </div>
        )}

        {!isDrawing && initialLocation?.id ? (
          <div className="max-h-[40vh] h-[70vh] md:h-[85vh] md:max-h-[85vh] w-full overflow-hidden rounded-lg border border-border">
            <ViewMap
              initialCenter={initialCenter}
              locations={[{ ...initialLocation, boundaryType }]}
              mapUsedFor={"CLIENT_INFO"}
            />
          </div>
        ) : (
          <div
            ref={containerRef}
            className="max-h-[40vh] h-[70vh] md:h-[85vh] md:max-h-[85vh] w-full overflow-hidden rounded-lg border border-border"
          />
        )}
      </div>
      <div className="lg:col-span-3 md:col-span-12">
        <GeoFenceHandler
          disabled={isStyleLoading}
          getCurrentGeofence={getCurrentGeofence}
          stopDrawing={stopDrawing}
          deleteShape={deleteShape}
          startDrawing={startDrawing}
          selectSearchResult={selectSearchResult}
          hasShape={hasShape}
          mapReady={mapReady}
          name={initialLocation?.boundaryName ?? ""}
          onClose={onClose}
          boundaryId={initialLocation?.id}
          setIsDrawing={setIsDrawing}
          isDrawing={isDrawing}
        />
      </div>
    </div>
  );
}
