import { GeofenceBoundary, GeofenceZone } from '@prisma/client';
import { z } from 'zod';

export const GeofenceZoneInputSchema = z
  .object({
    clientInfoId: z
      .string({
        invalid_type_error: 'clientInfoId must be a string',
      })
      .optional()
      .nullable(),

    // ========================================

    projectId: z
      .string({
        invalid_type_error: 'projectId must be a string',
      })
      .optional()
      .nullable(),
  })
  .refine((data) => Boolean(data.clientInfoId) || Boolean(data.projectId), {
    message: 'Either clientInfo or project is required',
    path: ['clientInfoId'],
  });

export type T_GeofenceZoneInput = z.infer<typeof GeofenceZoneInputSchema>;

export type T_GeofenceZone = GeofenceZone & { boundaries?: GeofenceBoundary[] };

export const ValidateGeofenceZoneInput = (data: T_GeofenceZoneInput) => {
  return GeofenceZoneInputSchema.parseAsync(data);
};
