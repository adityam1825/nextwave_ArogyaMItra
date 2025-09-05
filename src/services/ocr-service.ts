'use server';

import { ai } from '@/ai/genkit';

const ocrPrompt = ai.definePrompt({
  name: 'ocrPrompt',
  prompt: `Extract the text from the following image.
{{media url=dataUri}}`,
});

export async function extractTextFromImage(dataUri: string): Promise<string> {
  const { text } = await ocrPrompt({ dataUri });
  return text;
}
