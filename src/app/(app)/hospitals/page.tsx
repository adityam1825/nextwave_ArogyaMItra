import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Hospital, MapPin, Phone, CircleAlert } from 'lucide-react';
import Image from 'next/image';

const mockHospitals = [
  {
    name: 'City General Hospital',
    type: 'General',
    address: '123 Health St, Medicity',
    phone: '123-456-7890',
    image: 'https://picsum.photos/600/400?random=1',
    hint: 'hospital building'
  },
  {
    name: 'Unity Heart Institute',
    type: 'Cardiac',
    address: '456 Cardiac Ave, Heartsville',
    phone: '123-456-7891',
    image: 'https://picsum.photos/600/400?random=2',
    hint: 'modern hospital'
  },
  {
    name: 'St. Luke\'s Children\'s Hospital',
    type: 'Pediatric',
    address: '789 Cure Rd, Wellburg',
    phone: '123-456-7892',
    image: 'https://picsum.photos/600/400?random=3',
    hint: 'hospital entrance'
  },
];


export default function HospitalsPage() {
    return (
        <div className="container mx-auto py-8">
            <div className="grid gap-8 md:grid-cols-3">
                <div className="md:col-span-3 lg:col-span-1">
                    <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle>Emergency Services</CardTitle>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center gap-4">
                            <p className="text-center text-muted-foreground">
                                In case of a medical emergency, tap the SOS button to call for help immediately. Your location will be shared with emergency services.
                            </p>
                            <Button size="lg" variant="destructive" className="w-full h-20 text-2xl font-bold">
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
                    {mockHospitals.map((hospital, index) => (
                        <Card key={index} className="shadow-lg overflow-hidden">
                           <div className="grid md:grid-cols-2">
                                <div className="relative h-48 md:h-full">
                                    <Image src={hospital.image} alt={hospital.name} fill={true} objectFit="cover" data-ai-hint={hospital.hint}/>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-lg font-bold">{hospital.name}</h3>
                                    <p className="text-sm text-muted-foreground">{hospital.type} Hospital</p>
                                    <div className="mt-4 space-y-2 text-sm">
                                        <div className="flex items-start gap-2">
                                            <MapPin className="h-4 w-4 mt-0.5 text-primary"/>
                                            <span>{hospital.address}</span>
                                        </div>
                                         <div className="flex items-center gap-2">
                                            <Phone className="h-4 w-4 text-primary"/>
                                            <span>{hospital.phone}</span>
                                        </div>
                                    </div>
                                    <div className="mt-6 flex gap-2">
                                        <Button className="flex-1">Get Directions</Button>
                                        <Button variant="outline" className="flex-1">Call Now</Button>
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
