import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Stethoscope, FileText, Hospital, Sparkles } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const features = [
  {
    title: 'Symptom Checker',
    description: 'Analyze your symptoms with our AI assistant.',
    href: '/symptom-checker',
    icon: Stethoscope,
  },
  {
    title: 'Lab Report Explainer',
    description: 'Get a simple explanation of your lab reports.',
    href: '/lab-report',
    icon: FileText,
  },
  {
    title: 'Nearby Hospitals',
    description: 'Find hospitals and emergency services near you.',
    href: '/hospitals',
    icon: Hospital,
  },
];

export default function RootPage() {
  return (
    <div className="flex flex-col bg-background">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16">
            <div className="flex flex-col justify-center space-y-4">
              <div className="space-y-4">
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                  Welcome to ArogyaMitra AI Lite
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Your personal AI health assistant, designed to provide accessible and intelligent healthcare guidance. Get answers, understand reports, and find care, all in one place.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <Image
                src="https://picsum.photos/600/600"
                width="600"
                height="600"
                alt="Hero"
                data-ai-hint="health technology"
                className="mx-auto aspect-square overflow-hidden rounded-xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
        <div className="container mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tighter mb-4">
              Our Features
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Tools to help you make informed health decisions.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Link href={feature.href} key={feature.title} className="group">
                <Card className="h-full shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                  <CardHeader className="flex-row items-center gap-4">
                    <feature.icon className="h-8 w-8 text-primary" />
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                  <div className="p-6 pt-0">
                      <div className="flex items-center text-sm font-semibold text-primary group-hover:underline">
                          Go to feature <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                  </div>
                </Card>
              </Link>
            ))}
              <Card className="h-full shadow-lg flex flex-col bg-accent/50 border-dashed">
                  <CardHeader className="flex-row items-center gap-4">
                    <Sparkles className="h-8 w-8 text-muted-foreground" />
                    <CardTitle className="text-muted-foreground">More Tools Coming Soon</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-muted-foreground">We're always working on new ways to help you stay informed about your health.</p>
                  </CardContent>
              </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
