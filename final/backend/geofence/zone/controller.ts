import Errorhandler from '@/errors/response';
import ResponseHandler from '@/utils/response';
import { Request, Response } from 'express';
import GeofenceZoneActions from './actions';
import GeofenceZoneCheck from './check';

const GeofenceZoneController = {
  // Retrieve a geofence zone by client info id
  retrieve: async (req: Request, res: Response) => {
    try {
      // Check: retrieve
      const { clientInfoId, projectId } = await GeofenceZoneCheck.retrieve({
        clientInfoId: req.query.clientInfoId as string | undefined,
        projectId: req.query.projectId as string | undefined,
      });

      // Action: get
      const { cleanedGeofenceZone } = await GeofenceZoneActions.get({ clientInfoId: clientInfoId, projectId: projectId });

      // Return the success response
      return ResponseHandler.success({ res, status: 200, message: 'Geofence zone retrieved', data: cleanedGeofenceZone });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },

  // Create a geofence zone by client info id or project id
  create: async (req: Request, res: Response) => {
    try {
      // Check: create
      const { data } = await GeofenceZoneCheck.create({ data: req.body });

      // Action: create
      const cleanedGeofenceZone = await GeofenceZoneActions.create({ data });

      // Return the success response
      return ResponseHandler.success({ res, status: 201, message: 'Geofence zone created', data: cleanedGeofenceZone });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },
};

export default GeofenceZoneController;
