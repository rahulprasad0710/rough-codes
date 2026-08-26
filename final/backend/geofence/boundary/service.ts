import { CustomError } from '@/errors/CustomError';
import prisma from '@/index';
import Utils from '@/utils/utils';
import { T_GeofenceBoundary } from './validator';

const GeofenceBoundaryService = {
  // Get a boundary by id
  getById: async function (args: { id: string; companyId: string }) {
    const geofenceBoundary = await prisma.geofenceBoundary.findFirst({
      where: {
        id: args.id,
        geoFenceZone: {
          OR: [{ project: { companyId: args.companyId } }, { clientInfo: { companyId: args.companyId } }],
        },
      },
      include: { geoFenceZone: true },
    });

    // If the boundary is not found, throw an error
    if (!geofenceBoundary) throw new CustomError('Geofence boundary not found', 404);

    // Return the geofence boundary
    return geofenceBoundary;
  },

  // Clean a boundary
  cleanGeofenceBoundary: function (geofenceBoundary: T_GeofenceBoundary) {
    // Return the cleaned boundary with only the required attributes
    return Utils.pickAttributesTyped(geofenceBoundary, ['id', 'name', 'polygonPoints', 'thresholdValue', 'geoFenceZoneId', 'createdAt', 'updatedAt']);
  },
};

export default GeofenceBoundaryService;
