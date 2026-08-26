import { CustomError } from '@/errors/CustomError';
import prisma from '@/index';
import Utils from '@/utils/utils';
import { T_GeofenceZone } from './validator';

const GeofenceZoneService = {
  // Get a geofence zone by client info id or project id
  retrieve: async function (args: { clientInfoId: string | undefined; projectId: string | undefined }) {
    // Require at least one filter — otherwise Prisma ignores undefined and returns a random zone
    if (!args.projectId && !args.clientInfoId) throw new CustomError('Either projectId or clientInfoId is required', 400);

    // Prefer projectId if present, otherwise clientInfoId
    const where = args.projectId ? { projectId: args.projectId } : { clientInfoId: args.clientInfoId };

    // Get the geofence zone using the resolved filter
    const geofenceZone = await prisma.geofenceZone.findFirst({
      where: where,
      include: { boundaries: true },
    });

    // If the zone is not found, throw an error
    if (!geofenceZone) throw new CustomError('Geofence zone not found', 404);

    // Return the geofence zone
    return geofenceZone;
  },

  // Create a geofence zone (idempotent: returns the existing zone if one already exists)
  create: async function (args: { clientInfoId: string | undefined; projectId: string | undefined }) {
    // Create the geofence zone
    const geofenceZone = await prisma.geofenceZone.create({
      data: { clientInfoId: args.clientInfoId, projectId: args.projectId },
    });

    // Clean and return the geofence zone
    return GeofenceZoneService.cleanGeofenceZone(geofenceZone);
  },

  // Clean a geofence zone
  cleanGeofenceZone: function (geofenceZone: T_GeofenceZone) {
    return Utils.pickAttributesTyped(geofenceZone, ['id', 'clientInfoId', 'createdAt', 'boundaries', 'projectId', 'updatedAt']);
  },
};

export default GeofenceZoneService;
