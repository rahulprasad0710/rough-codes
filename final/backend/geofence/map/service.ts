import axios from 'axios';
import { CustomError } from '@/errors/CustomError';
import { GEOFENCE_LOCATION_URL, GEOFENCE_MAP_URL } from '@/config/constants';
import { LOCATIONIQ_API_KEY } from '@/config/env';

const MapService = {
  // Search locations by query using LocationIQ autocomplete
  locations: async function (args: { searchQuery: string }) {
    // If the API key is not configured, throw an error
    if (!LOCATIONIQ_API_KEY) throw new CustomError('LocationIQ API key is not configured', 500);

    // Fetch the location suggestions from LocationIQ
    const { data } = await axios.get(GEOFENCE_LOCATION_URL, {
      params: {
        key: LOCATIONIQ_API_KEY,
        q: args.searchQuery,
        format: 'json',
        limit: 5,
        dedupe: 1,
      },
    });

    // Clean the location results
    const cleanedLocations = MapService.cleanLocations(data);

    // Return the cleaned locations
    return cleanedLocations;
  },

  // Get the map  JSON currently with the LocationIQ key patched in
  map: async function () {
    // If the API key is not configured, throw an error
    if (!LOCATIONIQ_API_KEY) throw new CustomError('LocationIQ API key is not configured', 500);

    // Build the  URL with the key attached
    const fetchUrl = `${GEOFENCE_MAP_URL}${GEOFENCE_MAP_URL.includes('?') ? '&' : '?'}key=${LOCATIONIQ_API_KEY}`;

    // Fetch the  JSON from LocationIQ
    const { data: style } = await axios.get(fetchUrl);

    // Patch any remaining "YOUR_KEY" placeholders in the JSON
    const patchedStyle = JSON.parse(JSON.stringify(style).split('YOUR_KEY').join(LOCATIONIQ_API_KEY));

    // Return the patched style
    return patchedStyle;
  },

  // Clean the raw LocationIQ location results
  cleanLocations: function (locations: any[]) {
    return locations.map((location) => ({
      placeId: location.place_id,
      displayName: location.display_name,
      displayPlace: location.display_place,
      lat: parseFloat(location.lat),
      lng: parseFloat(location.lon),
    }));
  },
};

export default MapService;
