'use server';
/**
 * @fileOverview A flow to find nearby hospitals using a location.
 *
 * - findNearbyHospitals - A function that finds hospitals near a given lat/long.
 * - FindHospitalsInput - The input type for the findNearbyHospitals function.
 * - FindHospitalsOutput - The return type for the findNearbyHospitals function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { findNearbyPlaces } from '@/services/places-service';

const FindHospitalsInputSchema = z.object({
  latitude: z.number().describe('The latitude of the user'),
  longitude: z.number().describe('The longitude of the user'),
});
export type FindHospitalsInput = z.infer<typeof FindHospitalsInputSchema>;

const HospitalSchema = z.object({
  placeId: z.string(),
  name: z.string(),
  address: z.string(),
  phoneNumber: z.string().optional(),
  rating: z.number().optional(),
  userRatingsTotal: z.number().optional(),
  photoUrl: z.string().optional(),
});

const FindHospitalsOutputSchema = z.object({
  hospitals: z.array(HospitalSchema),
});
export type FindHospitalsOutput = z.infer<typeof FindHospitalsOutputSchema>;

export async function findNearbyHospitals(
  input: FindHospitalsInput
): Promise<FindHospitalsOutput> {
  return findHospitalsFlow(input);
}

const findHospitalsFlow = ai.defineFlow(
  {
    name: 'findHospitalsFlow',
    inputSchema: FindHospitalsInputSchema,
    outputSchema: FindHospitalsOutputSchema,
  },
  async ({ latitude, longitude }) => {
    const places = await findNearbyPlaces(latitude, longitude, 'hospital', 50000);

    const hospitals = places.map((place: any) => ({
      placeId: place.id,
      name: place.displayName?.text || 'Unknown Hospital',
      address: place.formattedAddress,
      phoneNumber: place.internationalPhoneNumber,
      rating: place.rating,
      userRatingsTotal: place.userRatingCount,
      photoUrl: place.photos?.[0]?.name ? `https://places.googleapis.com/v1/${place.photos[0].name}/media?maxHeightPx=400&maxWidthPx=400&key=${process.env.GEMINI_API_KEY}` : undefined,
    }));

    return {
      hospitals,
    };
  }
);
