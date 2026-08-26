import { z } from 'zod';

export const LocationSearchInputSchema = z.object({
  searchQuery: z
    .string({
      required_error: 'Search query is required',
      invalid_type_error: 'Search query must be a string',
    })
    .min(1, 'Search query is required'),
});

export type T_LocationSearchInput = z.infer<typeof LocationSearchInputSchema>;

export const ValidateLocationSearchInput = (data: T_LocationSearchInput) => {
  return LocationSearchInputSchema.parseAsync(data);
};
