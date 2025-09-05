'use server';
/**
 * @fileOverview A multilingual symptom checker AI agent.
 *
 * - multilingualSymptomCheck - A function that handles the symptom checking process.
 * - MultilingualSymptomCheckInput - The input type for the multilingualSymptomCheck function.
 * - MultilingualSymptomCheckOutput - The return type for the multilingualSymptomCheck function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MultilingualSymptomCheckInputSchema = z.object({
  symptoms: z
    .string()
    .describe("The user's symptoms described in their preferred language (Hindi, Marathi, or English)."),
  language: z
    .enum(['en', 'hi', 'mr'])
    .describe('The language the user used to describe their symptoms.'),
});
export type MultilingualSymptomCheckInput = z.infer<
  typeof MultilingualSymptomCheckInputSchema
>;

const UrgencyLevelSchema = z.enum(['Critical', 'Urgent', 'Safe']);

const MultilingualSymptomCheckOutputSchema = z.object({
  urgency: UrgencyLevelSchema.describe(
    'The urgency level of the condition, classified as Critical, Urgent, or Safe.'
  ),
  explanation: z
    .string()
    .describe('A brief explanation of the urgency assessment.'),
  disclaimer: z
    .string()
    .describe(
      'A disclaimer stating that this is AI guidance only, not a replacement for doctors.'
    ),
});
export type MultilingualSymptomCheckOutput = z.infer<
  typeof MultilingualSymptomCheckOutputSchema
>;

export async function multilingualSymptomCheck(
  input: MultilingualSymptomCheckInput
): Promise<MultilingualSymptomCheckOutput> {
  return multilingualSymptomCheckFlow(input);
}

const prompt = ai.definePrompt({
  name: 'multilingualSymptomCheckPrompt',
  input: {schema: MultilingualSymptomCheckInputSchema},
  output: {schema: MultilingualSymptomCheckOutputSchema},
  prompt: `You are an AI medical assistant that classifies the urgency of a patient's symptoms.

You will classify the urgency level as one of the following:
- Critical: The patient requires immediate medical attention.
- Urgent: The patient should seek medical attention as soon as possible.
- Safe: The patient's symptoms do not appear to be immediately serious.

Based on the symptoms described in the language specified, classify the urgency level and provide a brief explanation.

Symptoms: {{{symptoms}}}
Language: {{{language}}}

Include the following disclaimer in your response: "This is AI guidance only, not a replacement for doctors."`,
});

const multilingualSymptomCheckFlow = ai.defineFlow(
  {
    name: 'multilingualSymptomCheckFlow',
    inputSchema: MultilingualSymptomCheckInputSchema,
    outputSchema: MultilingualSymptomCheckOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
