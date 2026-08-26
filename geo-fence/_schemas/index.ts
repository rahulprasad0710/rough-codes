import z from "zod";

export const geofenceZoneCreateSchema = z
  .object({
    clientInfoId: z
      .string({
        invalid_type_error: "Client info  must be a string",
      })
      .optional()
      .nullable(),
    projectId: z
      .string({
        invalid_type_error: "Project must be a string",
      })
      .optional()
      .nullable(),
  })
  .refine(
    (data) => {
      return data.clientInfoId || data.projectId;
    },
    {
      message: "Either clientInfoId or projectId is required",
      path: ["projectId"],
    },
  );

export type geofenceZoneCreateSchemaType = z.infer<
  typeof geofenceZoneCreateSchema
>;

export const geofenceBoundaryCreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  polygonPoints: z.any().nullable().optional(),
  thresholdValue: z
    .number({
      invalid_type_error: "Threshold value must be a number",
    })
    .optional()
    .default(0),
  geoFenceZoneId: z
    .string({
      required_error: "Geofence zone is required",
      invalid_type_error: "Geofence zone should be a string",
    })
    .min(1, "Geofence zone cannot be empty"),
});
export type geofenceBoundaryCreateSchemaType = z.infer<
  typeof geofenceBoundaryCreateSchema
>;

export const boundarySchema = z.object({
  name: z.string().min(1, "Name is required"),
});
export type boundarySchemaType = z.infer<typeof boundarySchema>;
