
'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { getLabReportExplanation } from '@/lib/actions';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Upload, FileText, Loader2, CircleAlert, Volume2, ChevronLeft, Mic, Sparkles } from 'lucide-react';
import Image from 'next/image';
import type { Language } from '@/lib/definitions';

type ExplanationResult = {
  explanation: string;
  explanationAudio: string;
};

export default function LabReportPage() {
  const [language, setLanguage] = useState<Language>('en');
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ExplanationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
      setError(null);
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setFilePreview(loadEvent.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file to upload.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResult(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async (event) => {
      const dataUri = event.target?.result as string;
      if (dataUri) {
        const apiResult = await getLabReportExplanation(dataUri, language);
        if (apiResult && 'explanation' in apiResult) {
          setResult(apiResult);
        } else {
          setError(apiResult.error || 'An unexpected error occurred.');
        }
      } else {
        setError('Could not read the file.');
      }
      setIsLoading(false);
    };
    reader.onerror = () => {
        setError('Failed to read file.');
        setIsLoading(false);
    }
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
      <div className="grid gap-8 md:grid-cols-2">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>AI Lab Report Explainer</CardTitle>
            <CardDescription>
              Upload your lab report (image or PDF) and our AI will provide a
              simple explanation.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="language" className="font-medium text-sm">Language for Explanation</label>
              <Select value={language} onValueChange={(value: Language) => setLanguage(value)} disabled={isLoading}>
                <SelectTrigger id="language">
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
            </div>
            <div className="space-y-2">
              <label htmlFor="file-upload" className="font-medium text-sm">Upload Report</label>
              <div className="flex items-center gap-2">
                <Input
                  id="file-upload"
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*,.pdf"
                  className="hidden"
                  disabled={isLoading}
                />
                <Button variant="outline" onClick={() => fileInputRef.current?.click()} disabled={isLoading}>
                  <Upload className="mr-2 h-4 w-4" />
                  {file ? 'Change file' : 'Choose file'}
                </Button>
                {file && <span className="text-sm text-muted-foreground truncate">{file.name}</span>}
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSubmit} disabled={isLoading || !file} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                'Explain My Report'
              )}
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="shadow-lg flex flex-col min-h-[300px]">
          <CardHeader>
              <CardTitle>Results</CardTitle>
              <CardDescription>The explanation will appear below.</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center p-6">
              {!filePreview && !isLoading && !result && !error && (
                  <div className="text-center text-muted-foreground">
                      <FileText className="mx-auto h-12 w-12" />
                      <p className="mt-2">Upload a report to see results here.</p>
                  </div>
              )}

              {isLoading && (
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <Loader2 className="h-12 w-12 animate-spin text-primary"/>
                      <p>Our AI is analyzing your report...</p>
                  </div>
              )}
              
              {error && (
                  <Alert variant="destructive">
                      <CircleAlert className="h-4 w-4" />
                      <AlertTitle>Error</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                  </Alert>
              )}

              {result && (
                  <div className="space-y-4 w-full">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">Simplified Explanation:</h3>
                      </div>
                      <p className="text-sm text-foreground bg-accent/50 p-4 rounded-md border">{result.explanation}</p>
                      <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Volume2 className="h-5 w-5 text-primary" />
                            <h3 className="font-semibold">Audio Explanation:</h3>
                          </div>
                          <audio controls src={result.explanationAudio} className="w-full h-10">
                              Your browser does not support the audio element.
                          </audio>
                      </div>
                  </div>
              )}

              {filePreview && !result && !isLoading && !error && (
                  <div className="relative w-full h-full max-h-96 rounded-md overflow-hidden border">
                      <Image src={filePreview} alt="Lab report preview" fill={true} style={{objectFit:"contain"}} />
                  </div>
              )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
