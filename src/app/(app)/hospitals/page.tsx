'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hospital, MapPin, Phone, CircleAlert, Loader2, LocateFixed } from 'lucide-react';
import Image from 'next/image';
import { getNearbyHospitals } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { Hospital as HospitalType } from '@/lib/definitions';

export default function HospitalsPage() {
    const [hospitals, setHospitals] = useState<HospitalType[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const { toast } = useToast();

    const findHospitals = () => {
        if (!navigator.geolocation) {
            setLocationError('Geolocation is not supported by your browser.');
            toast({
                variant: 'destructive',
                title: 'Geolocation Error',
                description: 'Geolocation is not supported by your browser.',
            });
            return;
        }

        setIsLoading(true);
        setLocationError(null);
        setHospitals([]);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                const result = await getNearbyHospitals(latitude, longitude);

                if (result && 'hospitals' in result) {
                    setHospitals(result.hospitals);
                } else {
                    setLocationError(result.error || 'Could not find hospitals.');
                    toast({
                        variant: 'destructive',
                        title: 'Server Error',
                        description: result.error || 'An unexpected error occurred while fetching hospitals.',
                    });
                }
                setIsLoading(false);
            },
            (error) => {
                let errorMessage = 'An unknown error occurred.';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'You denied the request for Geolocation. Please enable it in your browser settings to find nearby hospitals.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Location information is unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'The request to get user location timed out.';
                        break;
                }
                setLocationError(errorMessage);
                toast({
                    variant: 'destructive',
                    title: 'Geolocation Error',
                    description: errorMessage,
                });
                setIsLoading(false);
            }
        );
    };

    return (
        <div className="container mx-auto py-8">
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-3 lg:col-span-1">
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle>Find Care Now</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4">
                            <p className="text-center text-muted-foreground">
                                Use your current location to find hospitals and medical centers near you.
                            </p>
                            <Button size="lg" className="w-full h-16 text-xl font-bold" onClick={findHospitals} disabled={isLoading}>
                                {isLoading ? (
                                    <Loader2 className="mr-4 h-8 w-8 animate-spin" />
                                ) : (
                                    <LocateFixed className="mr-4 h-8 w-8" />
                                )}
                                Find Hospitals Near Me
                            </Button>
                             <p className="text-center text-xs text-muted-foreground pt-4">
                                For immediate emergencies, always call your local emergency number.
                            </p>
                             <Button size="lg" variant="destructive" className="w-full h-16 text-xl font-bold mt-2">
                                <CircleAlert className="mr-4 h-8 w-8" /> SOS
                            </Button>
                        </CardContent>
                    </Card>
                </div>
                <div className="md:col-span-3 lg:col-span-2 space-y-6">
                    <CardHeader className="px-0">
                        <CardTitle className="flex items-center gap-2">
                           <Hospital className="h-6 w-6 text-primary"/>
                           Nearby Hospitals
                        </CardTitle>
                    </CardHeader>

                    {isLoading && (
                         <div className="flex flex-col items-center justify-center pt-16 text-muted-foreground">
                            <Loader2 className="h-12 w-12 animate-spin text-primary" />
                            <p className="mt-4">Searching for hospitals near you...</p>
                        </div>
                    )}

                    {locationError && !isLoading && (
                         <div className="flex flex-col items-center justify-center pt-16 text-destructive">
                            <CircleAlert className="h-12 w-12" />
                            <p className="mt-4 text-center">{locationError}</p>
                        </div>
                    )}

                    {!isLoading && !locationError && hospitals.length === 0 && (
                        <div className="flex flex-col items-center justify-center pt-16 text-muted-foreground">
                            <Hospital className="h-12 w-12" />
                            <p className="mt-4 text-center">Click "Find Hospitals Near Me" to begin your search.</p>
                        </div>
                    )}

                    {hospitals.map((hospital, index) => (
                        <Card key={index} className="shadow-lg overflow-hidden">
                           <div className="grid md:grid-cols-2">
                                <div className="relative h-48 md:h-full">
                                    <Image src={hospital.photoUrl || `https://picsum.photos/600/400?random=${index}`} alt={hospital.name} fill={true} style={{objectFit:"cover"}} data-ai-hint="hospital building" />
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-bold">{hospital.name}</h3>
                                    <p className="text-sm text-muted-foreground">{hospital.rating} &#9733; ({hospital.userRatingsTotal} reviews)</p>
                                    <div className="mt-4 space-y-2 text-sm">
                                        <div className="flex items-start gap-2">
                                            <MapPin className="h-4 w-4 mt-0.5 text-primary"/>
                                            <span>{hospital.address}</span>
                                        </div>
                                         <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4 text-primary"/>
                                            <span>{hospital.phoneNumber || 'Not available'}</span>
                                        </div>
                                    </div>
                                    <div className="mt-6 flex gap-2">
                                        <Button className="flex-1" asChild>
                                            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name)}&query_place_id=${hospital.placeId}`} target="_blank" rel="noopener noreferrer">
                                                Get Directions
                                            </a>
                                        </Button>
                                        <Button variant="outline" className="flex-1" asChild>
                                           <a href={`tel:${hospital.phoneNumber}`}>Call Now</a>
                                        </Button>
                                    </div>
                                </div>
                           </div>
                        </Card>
                    ))}
                </div>
            </div>
        </div>
    );
}
