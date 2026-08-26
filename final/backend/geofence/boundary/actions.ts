import prisma from '@/index';
import GeofenceBoundaryService from './service';
import { T_GeofenceBoundaryInput } from './validator';

const GeofenceBoundaryActions = {
  // Create a boundary
  create: async function (args: { data: T_GeofenceBoundaryInput }) {
    // Get the data from the arguments
    const { data } = args;

    // Create the boundary
    const geofenceBoundary = await prisma.geofenceBoundary.create({ data });

    // Clean the boundary
    const cleanedGeofenceBoundary = GeofenceBoundaryService.cleanGeofenceBoundary(geofenceBoundary);

    // Return the cleaned boundary
    return cleanedGeofenceBoundary;
  },

  // Update a boundary by id
  update: async function (args: { id: string; data: T_GeofenceBoundaryInput }) {
    // Get the id and data from the arguments
    const { id, data } = args;

    // Update the boundary
    const geofenceBoundary = await prisma.geofenceBoundary.update({ where: { id }, data });

    // Clean the boundary
    const cleanedGeofenceBoundary = GeofenceBoundaryService.cleanGeofenceBoundary(geofenceBoundary);

    // Return the cleaned boundary
    return cleanedGeofenceBoundary;
  },

  // Delete a boundary by id
  delete: async function (args: { id: string }) {
    // Delete the boundary
    const deletedGeofenceBoundary = await prisma.geofenceBoundary.delete({ where: { id: args.id } });

    // Clean the boundary
    const cleanedGeofenceBoundary = GeofenceBoundaryService.cleanGeofenceBoundary(deletedGeofenceBoundary);

    // Return the cleaned boundary
    return { cleanedGeofenceBoundary };
  },
};

export default GeofenceBoundaryActions;
