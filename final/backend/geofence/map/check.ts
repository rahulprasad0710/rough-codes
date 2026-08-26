import { ValidateLocationSearchInput } from './validator';

const MapCheck = {
  // Locations
  locations: async (args: { data: any }) => {
    // Validate the request query
    const data = await ValidateLocationSearchInput({ ...args.data });

    // Return the data
    return { data };
  },
};

export default MapCheck;
