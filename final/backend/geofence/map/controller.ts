import Errorhandler from '@/errors/response';
import ResponseHandler from '@/utils/response';
import { Request, Response } from 'express';
import MapActions from './actions';
import MapCheck from './check';

const MapController = {
  // Search locations by query
  locations: async (req: Request, res: Response) => {
    try {
      // Check: locations for location search query
      const { data } = await MapCheck.locations({ data: req.query });

      // Action: locations
      const { cleanedLocations } = await MapActions.locations({ data });

      // Return the success response
      return ResponseHandler.success({ res, status: 200, message: 'Locations fetched', data: cleanedLocations });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },

  // Get the map style
  map: async (req: Request, res: Response) => {
    try {
      // Action: map
      const { style } = await MapActions.map();

      // Return the success response
      return ResponseHandler.success({ res, status: 200, message: 'Map style fetched', data: style });
    } catch (error) {
      // Handle the error
      const handledError = Errorhandler.handleError(error);

      // Return the error response
      return ResponseHandler.error({ res, status: handledError.status, message: handledError.message, data: handledError.data });
    }
  },
};

export default MapController;
