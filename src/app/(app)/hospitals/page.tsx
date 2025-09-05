
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hospital, MapPin, Phone, CircleAlert, Loader2, Search, ChevronLeft } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { getNearbyHospitals } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { Hospital as HospitalType } from '@/lib/definitions';
import { Input } from '@/components/ui/input';

export default function HospitalsPage() {
    const [hospitals, setHospitals] = useState<HospitalType[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [city, setCity] = useState('');
    const { toast } = useToast();

    const findHospitals = async () => {
        if (!city.trim()) {
            setError('Please enter a city name.');
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please enter a city name to search for hospitals.',
            });
            return;
        }

        setIsLoading(true);
        setError(null);
        setHospitals([]);

        try {
            const result = await getNearbyHospitals(city);

            if (result && 'hospitals' in result) {
                if (result.hospitals.length === 0) {
                     setError(`Could not find any hospitals in "${city}". Please check the city name or try a nearby city.`);
                }
                setHospitals(result.hospitals);
            } else if (result && 'error' in result) {
                setError(result.error);
                toast({
                    variant: 'destructive',
                    title: 'Server Error',
                    description: result.error || 'An unexpected error occurred while fetching hospitals.',
                });
            } else {
                throw new Error('Invalid response from server');
            }
        } catch (e: any) {
            const errorMessage = e.message || 'An unexpected error occurred while fetching hospitals.';
             setError(errorMessage);
            toast({
                variant: 'destructive',
                title: 'Server Error',
                description: errorMessage,
            });
        }
        
        setIsLoading(false);
    };

    return (
        <div className="container mx-auto py-8">
            <div className="mb-6">
                <Button asChild variant="outline">
                    <Link href="/">
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back to Home
                    </Link>
                </Button>
            </div>
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-3 lg:col-span-1">
                     <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle>Find Care Now</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4">
                            <p className="text-center text-muted-foreground">
                                Enter a city name to find hospitals and medical centers.
                            </p>
                            <div className="w-full space-y-2">
                                <Input 
                                    type="text"
                                    placeholder="Enter city name..."
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    disabled={isLoading}
                                    className="h-12 text-lg"
                                />
                                <Button size="lg" className="w-full h-14 text-xl font-bold" onClick={findHospitals} disabled={isLoading || !city.trim()}>
                                    {isLoading ? (
                                        <Loader2 className="mr-4 h-8 w-8 animate-spin" />
                                    ) : (
                                        <Search className="mr-4 h-8 w-8" />
                                    )}
                                    Search Hospitals
                                </Button>
                            </div>
                             <p className="text-center text-xs text-muted-foreground pt-4">
                                For immediate emergencies, always call your local emergency number.
                            </p>
                             <Button size="lg" variant="destructive" className="w-full h-16 text-xl font-bold mt-2" asChild>
                                <a href="tel:112">
                                    <CircleAlert className="mr-4 h-8 w-8" /> SOS - Dial 112
                                </a>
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
                            <p className="mt-4">Searching for hospitals...</p>
                        </div>
                    )}

                    {error && !isLoading && (
                         <div className="flex flex-col items-center justify-center pt-16 text-destructive">
                            <CircleAlert className="h-12 w-12" />
                            <p className="mt-4 text-center">{error}</p>
                        </div>
                    )}

                    {!isLoading && !error && hospitals.length === 0 && (
                        <div className="flex flex-col items-center justify-center pt-16 text-muted-foreground">
                            <Hospital className="h-12 w-12" />
                            <p className="mt-4 text-center">Enter a city to begin your search.</p>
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
