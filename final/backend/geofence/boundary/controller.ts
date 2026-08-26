import Errorhandler from '@/errors/response';
import ResponseHandler from '@/utils/response';
import { Request, Response } from 'express';
import GeofenceBoundaryActions from './actions';
import GeofenceBoundaryCheck from './check';

const GeofenceBoundaryController = {
  // Create a boundary
  create: async (req: Request, res: Response) => {
    try {
      // Check: create
      const { data } = await GeofenceBoundaryCheck.create({
        data: req.body,
        companyId: req.params.companyId,
      });

      // Action: create
      const cleanedGeofenceBoundary = await GeofenceBoundaryActions.create({ data });

      // Return the success response
      return ResponseHandler.success({ res, status: 201, message: 'Geofence boundary created', data: cleanedGeofenceBoundary });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },

  // Update a boundary by id
  update: async (req: Request, res: Response) => {
    try {
      // Check: update
      const { data } = await GeofenceBoundaryCheck.update({
        id: req.params.id,
        companyId: req.params.companyId,
        data: req.body,
      });

      // Action: update
      const cleanedGeofenceBoundary = await GeofenceBoundaryActions.update({ id: req.params.id, data });

      // Return the success response
      return ResponseHandler.success({ res, status: 200, message: 'Geofence boundary updated', data: cleanedGeofenceBoundary });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },

  // Delete a boundary by id
  delete: async (req: Request, res: Response) => {
    try {
      // Check: delete
      await GeofenceBoundaryCheck.delete({ id: req.params.id, companyId: req.params.companyId });

      // Action: delete
      const { cleanedGeofenceBoundary } = await GeofenceBoundaryActions.delete({ id: req.params.id });

      // Return the success response
      return ResponseHandler.success({ res, status: 200, message: 'Geofence boundary deleted', data: cleanedGeofenceBoundary });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },
};

export default GeofenceBoundaryController;
