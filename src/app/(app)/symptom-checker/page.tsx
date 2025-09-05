
'use client';

import { useState, useRef, useEffect } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import { getSymptomAnalysis } from '@/lib/actions';
import type { Message, Urgency, Language } from '@/lib/definitions';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, CircleAlert, Mic, Send, User, Stethoscope, Pill, ShoppingCart, Volume2, ChevronLeft } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

const UrgencyBadge: React.FC<{ urgency: Urgency }> = ({ urgency }) => {
  const urgencyConfig = {
    Critical: {
      variant: 'destructive',
      text: 'Critical',
      className: 'bg-red-500/80 border-red-500/80',
    },
    Urgent: {
      variant: 'secondary',
      text: 'Urgent',
      className: 'bg-yellow-500/80 border-yellow-500/80',
    },
    Safe: {
      variant: 'default',
      text: 'Safe',
      className: 'bg-green-500/80 border-green-500/80',
    },
  } as const;

  const config = urgencyConfig[urgency];

  return (
    <Badge variant={config.variant} className={cn('text-white', config.className)}>
      {config.text}
    </Badge>
  );
};

export default function SymptomCheckerPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [language, setLanguage] = useState<Language>('en');
  const [symptoms, setSymptoms] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language;
      
      recognition.onstart = () => {
        setIsRecording(true);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0])
          .map(result => result.transcript)
          .join('');
        setSymptoms(transcript);
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        toast({
          variant: 'destructive',
          title: 'Speech Recognition Error',
          description: event.error === 'not-allowed' 
            ? 'Microphone access denied. Please allow microphone access in your browser settings.'
            : 'An error occurred during speech recognition.',
        });
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    } else {
        console.warn('Speech Recognition API not supported in this browser.');
    }
  }, [language, toast]);

  const handleMicClick = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
        toast({
          variant: 'destructive',
          title: 'Unsupported Feature',
          description: 'Speech recognition is not supported in your browser.',
        });
        return;
    }
    
    if (isRecording) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!symptoms.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: symptoms,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const result = await getSymptomAnalysis(symptoms, language);

    if (result && 'urgency' in result) {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: result.explanation,
        result: {
          urgency: result.urgency,
          explanation: result.explanation,
          disclaimer: result.disclaimer,
          suggestedMedicine: result.suggestedMedicine,
          shoppingLink: result.shoppingLink,
          explanationAudio: result.explanationAudio,
        },
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } else {
       const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: result.error || "Sorry, I couldn't process that. Please try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    }
    
    setIsLoading(false);
    setSymptoms('');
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
        <Card className="h-[calc(100vh-16rem)] w-full flex flex-col shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>AI Symptom Checker</CardTitle>
            <Select value={language} onValueChange={(value: Language) => setLanguage(value)}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Language" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
                <SelectItem value="mr">Marathi</SelectItem>
                <SelectItem value="bn">Bengali</SelectItem>
                <SelectItem value="ta">Tamil</SelectItem>
                <SelectItem value="te">Telugu</SelectItem>
                <SelectItem value="gu">Gujarati</SelectItem>
                <SelectItem value="kn">Kannada</SelectItem>
                <SelectItem value="ml">Malayalam</SelectItem>
                <SelectItem value="pa">Punjabi</SelectItem>
                <SelectItem value="ur">Urdu</SelectItem>
            </SelectContent>
            </Select>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
            <ScrollArea className="h-full pr-4" ref={scrollAreaRef}>
            <div className="space-y-6">
                {messages.length === 0 && (
                    <div className="text-center text-muted-foreground pt-16">
                        <Stethoscope className="mx-auto h-12 w-12" />
                        <p className="mt-2">Describe your symptoms to get started.</p>
                        <p className="text-sm mt-1">e.g., "I have a fever and a headache."</p>
                    </div>
                )}
                {messages.map((message) => (
                <div
                    key={message.id}
                    className={cn(
                    'flex items-start gap-4',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                    )}
                >
                    {message.role === 'assistant' && (
                    <Avatar className="h-8 w-8 border">
                        <AvatarFallback><Bot className="h-5 w-5 text-primary" /></AvatarFallback>
                    </Avatar>
                    )}
                    <div
                        className={cn(
                            'max-w-xl rounded-lg p-3 border',
                            message.role === 'user'
                            ? 'bg-primary/20'
                            : 'bg-accent/50'
                        )}
                        >
                        {message.result && (
                            <div className="flex items-center gap-2 mb-2">
                                <UrgencyBadge urgency={message.result.urgency} />
                            </div>
                        )}
                        <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                        
                        {message.result?.explanationAudio && (
                           <div className="mt-3 flex items-center gap-2">
                               <Volume2 className="h-5 w-5 text-primary" />
                               <audio controls src={message.result.explanationAudio} className="w-full h-8">
                                   Your browser does not support the audio element.
                               </audio>
                           </div>
                        )}

                        {message.result?.suggestedMedicine && (
                            <div className="mt-4 space-y-3 pt-3 border-t">
                               <div className="flex items-center gap-2">
                                    <Pill className="h-5 w-5 text-primary"/>
                                    <h4 className="font-semibold text-sm">Suggested Medicine:</h4>
                               </div>
                               <p className="text-sm">{message.result.suggestedMedicine}</p>
                               {message.result.shoppingLink && (
                                   <Button size="sm" asChild>
                                       <a href={message.result.shoppingLink} target="_blank" rel="noopener noreferrer">
                                           <ShoppingCart className="mr-2 h-4 w-4"/>
                                           Find Online
                                       </a>
                                   </Button>
                               )}
                            </div>
                        )}
                        
                        {message.result?.disclaimer && (
                            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t italic">{message.result.disclaimer}</p>
                        )}
                    </div>
                    {message.role === 'user' && (
                    <Avatar className="h-8 w-8 border">
                        <AvatarFallback><User className="h-5 w-5" /></AvatarFallback>
                    </Avatar>
                    )}
                </div>
                ))}
                {isLoading && (
                <div className="flex items-start gap-4 justify-start">
                    <Avatar className="h-8 w-8 border">
                        <AvatarFallback><Bot className="h-5 w-5 text-primary" /></AvatarFallback>
                    </Avatar>
                    <div className="max-w-md rounded-lg p-3 bg-accent animate-pulse border">
                        <p className="text-sm">Thinking...</p>
                    </div>
                </div>
                )}
            </div>
            </ScrollArea>
        </CardContent>
        <CardFooter className="border-t pt-4">
            <form onSubmit={handleSubmit} className="flex w-full items-start gap-2">
            <Textarea
                name="symptoms"
                placeholder="Describe your symptoms..."
                className="flex-1 resize-none"
                rows={1}
                maxRows={5}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                disabled={isLoading}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit(e as any);
                    }
                }}
            />
            <Button type="button" variant={isRecording ? 'destructive' : 'outline'} size="icon" onClick={handleMicClick} disabled={isLoading}>
                <Mic className={cn("h-5 w-5", isRecording && "animate-pulse")} />
                <span className="sr-only">{isRecording ? 'Stop recording' : 'Use microphone'}</span>
            </Button>
            <Button type="submit" size="icon" disabled={isLoading || !symptoms.trim()}>
                <Send className="h-5 w-5" />
                <span className="sr-only">Send</span>
            </Button>
            </form>
        </CardFooter>
        <Alert className="mt-4 border-accent bg-accent/50 text-sm">
            <CircleAlert className="h-4 w-4" />
            <AlertTitle>Disclaimer</AlertTitle>
            <AlertDescription>
            This is AI guidance only. For medical emergencies, please call your local emergency number immediately.
            </AlertDescription>
        </Alert>
        </Card>
    </div>
  );
}
