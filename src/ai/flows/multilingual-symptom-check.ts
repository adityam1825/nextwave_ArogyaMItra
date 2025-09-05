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
import wav from 'wav';

const MultilingualSymptomCheckInputSchema = z.object({
  symptoms: z
    .string()
    .describe("The user's symptoms described in their preferred language."),
  language: z
    .enum(['en', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'kn', 'ml', 'pa', 'ur'])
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
  suggestedMedicine: z.string().optional().describe("A suggested over-the-counter medicine for the symptoms, if applicable."),
  shoppingLink: z.string().optional().describe("A shopping link for the suggested medicine."),
  explanationAudio: z.string().optional().describe("An audio version of the explanation."),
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
If the urgency is 'Safe', suggest an appropriate over-the-counter medicine and provide a search link for it on a medicine shopping app in the 'shoppingLink' field (e.g., "https://www.1mg.com/search/all?name=Paracetamol"). Do not suggest medicine if the urgency is 'Critical' or 'Urgent'.

Symptoms: {{{symptoms}}}
Language: {{{language}}}

Include the following disclaimer in your response: "This is AI guidance only, not a replacement for doctors."`,
});

async function textToSpeech(text: string) {
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.5-flash-preview-tts',
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Algenib' },
        },
      },
    },
    prompt: text,
  });
  if (!media) {
    throw new Error('no media returned');
  }
  const audioBuffer = Buffer.from(
    media.url.substring(media.url.indexOf(',') + 1),
    'base64'
  );
  return 'data:audio/wav;base64,' + (await toWav(audioBuffer));
}

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}


const multilingualSymptomCheckFlow = ai.defineFlow(
  {
    name: 'multilingualSymptomCheckFlow',
    inputSchema: MultilingualSymptomCheckInputSchema,
    outputSchema: MultilingualSymptomCheckOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    if (!output) {
      throw new Error("Failed to get a response from the AI.");
    }
    
    const explanationAudio = await textToSpeech(output.explanation);

    return {
      ...output,
      explanationAudio,
    };
  }
);
