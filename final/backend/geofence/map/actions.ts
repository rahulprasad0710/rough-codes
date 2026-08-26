import MapService from './service';
import { T_LocationSearchInput } from './validator';

const MapActions = {
  // search locations by query
  locations: async function (args: { data: T_LocationSearchInput }) {
    // Get the searchQuery payload from the arguments
    const { data } = args;

    // search the locations
    const cleanedLocations = await MapService.locations({ searchQuery: data.searchQuery });

    // Return the cleaned locations
    return { cleanedLocations };
  },

  // get the map style
  map: async function () {
    // get the map
    const style = await MapService.map();

    // Return the
    return { style };
  },
};

export default MapActions;
