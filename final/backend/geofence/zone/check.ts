import { CustomError } from '@/errors/CustomError';
import prisma from '@/index';
import Utils from '@/utils/utils';
import { ValidateGeofenceZoneInput } from './validator';

const GeofenceZoneCheck = {
  // Retrieve
  retrieve: async (args: { clientInfoId: string | undefined; projectId: string | undefined }) => {
    // Require at least one of clientInfoId or projectId
    if (!args.clientInfoId && !args.projectId) {
      // Throw a custom error if both are missing
      throw new CustomError('Either clientInfoId or projectId is required', 400);
    }

    // Validate if the clientInfo id passed then if clientInfo id is a valid cuid
    if (args.clientInfoId && !Utils.isValidCUID(args.clientInfoId)) throw new CustomError('Invalid clientInfoId', 400);

    // Validate if the project id passed then if project id is a valid cuid
    if (args.projectId && !Utils.isValidCUID(args.projectId)) throw new CustomError('Invalid projectId', 400);

    // Return the validated parameters
    return { clientInfoId: args.clientInfoId, projectId: args.projectId };
  },

  // Create
  create: async (args: { data: any }) => {
    // if both clientInfoId and projectId are missing
    if (!args.data.clientInfoId && !args.data.projectId) {
      // then throw an error
      throw new CustomError('Either clientInfoId or projectId is required', 400);
    }

    // Validate the request body
    const data = await ValidateGeofenceZoneInput({ ...args.data });

    // Validate if the clientInfo id passed then if clientInfo id is a valid cuid
    if (data.clientInfoId && !Utils.isValidCUID(data.clientInfoId)) throw new CustomError('Invalid clientInfoId', 400);

    // if data already exists for the given clientInfoId or projectId, then throw an error
    const existingData = await prisma.geofenceZone.findFirst({
      where: {
        OR: [{ clientInfoId: data.clientInfoId || undefined }, { projectId: data.projectId || undefined }],
      },
    });

    if (existingData) {
      throw new CustomError('Geofence zone already exists for the given clientInfoId or projectId', 400);
    }

    // Validate if the project id passed then if project id is a valid cuid
    if (data.projectId && !Utils.isValidCUID(data.projectId)) throw new CustomError('Invalid projectId', 400);

    // Return the data
    return { data };
  },
};

export default GeofenceZoneCheck;
