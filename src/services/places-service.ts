'use server';

import { z } from 'zod';

const NearybySearchInputSchema = z.object({
    latitude: z.number(),
    longitude: z.number(),
    query: z.string(),
    maxResultCount: z.number().optional(),
    radius: z.number().optional(),
});

export async function findNearbyPlaces(latitude: number, longitude: number, query: string, radius: number = 20000, maxResultCount: number = 10) {
    
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable not set.");
    }
    const url = 'https://places.googleapis.com/v1/places:searchNearby';

    const headers = {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.internationalPhoneNumber,places.rating,places.userRatingCount,places.photos'
    };

    const body = {
        "includedTypes": [query],
        "maxResultCount": maxResultCount,
        "locationRestriction": {
            "circle": {
            "center": {
                "latitude": latitude,
                "longitude": longitude
            },
            "radius": radius
            }
        }
    };

    const response = await fetch(url, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(body)
    });

    if (!response.ok) {
        const errorBody = await response.text();
        console.error("Google Places API error:", errorBody);
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data.places || [];
}
