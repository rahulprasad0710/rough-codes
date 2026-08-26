import { GeofenceBoundary } from '@prisma/client';
import { z } from 'zod';

export const GeofenceBoundaryInputSchema = z.object({
  name: z
    .string({
      required_error: 'Name is required',
      invalid_type_error: 'Name must be a string',
    })
    .min(1, 'Name is required'),

  // ========================================

  polygonPoints: z.any().nullable().optional(),

  // ========================================

  thresholdValue: z
    .number({
      invalid_type_error: 'Threshold value must be a number',
    })
    .optional()
    .default(0),

  // ========================================

  geoFenceZoneId: z
    .string({
      required_error: 'Geofence zone id is required',
      invalid_type_error: 'Geofence zone id must be a string',
    })
    .min(1, 'Geofence zone id is required'),
});

export type T_GeofenceBoundary = GeofenceBoundary;

export type T_GeofenceBoundaryInput = z.infer<typeof GeofenceBoundaryInputSchema>;

export const ValidateGeofenceBoundaryInput = (data: T_GeofenceBoundaryInput) => {
  return GeofenceBoundaryInputSchema.parseAsync(data);
};
