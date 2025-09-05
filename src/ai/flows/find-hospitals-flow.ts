
'use server';
/**
 * @fileOverview A flow to find nearby hospitals using a location.
 *
 * - findNearbyHospitals - A function that finds hospitals near a given city.
 * - FindHospitalsInput - The input type for the findNearbyHospitals function.
 * - FindHospitalsOutput - The return type for the findNearbyHospitals function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { findPlacesByText } from '@/services/places-service';

const FindHospitalsInputSchema = z.object({
  city: z.string().describe('The city to search for hospitals in'),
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
  async ({ city }) => {
    const places = await findPlacesByText(`hospitals in ${city}`);

    const hospitals = places.map((place: any) => {
      let photoUrl;
      if (place.photos && place.photos.length > 0 && place.photos[0].name) {
        photoUrl = `https://places.googleapis.com/v1/${place.photos[0].name}/media?maxHeightPx=400&maxWidthPx=400&key=${process.env.GEMINI_API_KEY}`;
      }

      return {
        placeId: place.id,
        name: place.displayName?.text || 'Unknown Hospital',
        address: place.formattedAddress,
        phoneNumber: place.internationalPhoneNumber,
        rating: place.rating,
        userRatingsTotal: place.userRatingCount,
        photoUrl: photoUrl,
      };
    });

    return {
      hospitals,
    };
  }
);
