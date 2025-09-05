'use server';

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { Language } from '@/lib/definitions';

const translationPrompt = ai.definePrompt({
  name: 'translationPrompt',
  input: {
    schema: z.object({
      text: z.string(),
      language: z.string(),
    }),
  },
  prompt: `Translate the following text to {{language}}.
  
Text: {{{text}}}`,
});

export async function translateText(text: string, language: Language): Promise<string> {
  const { text: translatedText } = await translationPrompt({ text, language });
  return translatedText;
}
