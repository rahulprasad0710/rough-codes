import GeofenceZoneService from './service';
import { T_GeofenceZoneInput } from './validator';

const GeofenceZoneActions = {
  // Get a geofence zone
  get: async function (args: { clientInfoId: string | undefined; projectId: string | undefined }) {
    // Get the geofence zone
    const geofenceZone = await GeofenceZoneService.retrieve({
      clientInfoId: args.clientInfoId,
      projectId: args.projectId,
    });

    // Clean the geofence zone
    const cleanedGeofenceZone = GeofenceZoneService.cleanGeofenceZone(geofenceZone);

    // Return the cleaned geofence zone
    return { cleanedGeofenceZone };
  },

  // Create a geofence zone
  create: async function (args: { data: T_GeofenceZoneInput }) {
    const { data } = args;

    // Create the geofence zone
    const cleanedGeofenceZone = await GeofenceZoneService.create({
      clientInfoId: data.clientInfoId || undefined,
      projectId: data.projectId || undefined,
    });

    // Return the cleaned geofence zone
    return cleanedGeofenceZone;
  },
};

export default GeofenceZoneActions;
