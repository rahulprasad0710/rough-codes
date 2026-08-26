export type T_Boundary = {
  id: string;
  name: string;
  polygonPoints: GeoJSON.Polygon;
  thresholdValue: number;
  geoFenceZoneId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type T_Zone = {
  id: string;
  clientInfoId: string | null;
  projectId: string | null;
  createdAt: Date;
  updatedAt: Date;
  boundaries: T_Boundary[];
} | null;

export type T_Location = {
  placeId: string;
  displayName: string;
  displayPlace: string;
  lat: number;
  lng: number;
};
