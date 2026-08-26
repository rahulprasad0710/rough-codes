import { CustomError } from '@/errors/CustomError';
import GeofenceBoundaryService from './service';
import { ValidateGeofenceBoundaryInput } from './validator';
import Utils from '@/utils/utils';
import prisma from '@/index';

const GeofenceBoundaryCheck = {
  // Create
  create: async (args: { companyId: string; data: any }) => {
    // Validate the request body
    const data = await ValidateGeofenceBoundaryInput({ ...args.data });

    // Validate if the zone id is a valid cuid
    if (!Utils.isValidCUID(data.geoFenceZoneId)) throw new CustomError('Invalid zone ID', 400);

    // Verify the zone exists and belongs to this company
    const zone = await prisma.geofenceZone.findFirst({
      where: {
        id: data.geoFenceZoneId,
        OR: [{ project: { companyId: args.companyId } }, { clientInfo: { companyId: args.companyId } }],
      },
      select: { id: true },
    });

    // Validate if the zone exists
    if (!zone) throw new CustomError('Geofence zone not found', 404);

    // Return the data
    return { data };
  },

  // Update
  update: async (args: { id: string; companyId: string; data: any }) => {
    // Validate if the  boundary id is a valid cuid
    if (!Utils.isValidCUID(args.id)) throw new CustomError('Invalid boundary ID', 400);

    // Get the boundary by id
    await GeofenceBoundaryService.getById({ id: args.id, companyId: args.companyId });

    // Validate the request body
    const data = await ValidateGeofenceBoundaryInput({ ...args.data });

    // Return the data
    return { data };
  },

  // Delete
  delete: async (args: { id: string; companyId: string }) => {
    // Validate if the boundary id passed  is a valid cuid
    if (!Utils.isValidCUID(args.id)) throw new CustomError('Invalid boundary ID', 400);

    // Get the boundary by id
    const geofenceBoundary = await GeofenceBoundaryService.getById({ id: args.id, companyId: args.companyId });

    // Return the boundary
    return geofenceBoundary;
  },
};

export default GeofenceBoundaryCheck;
