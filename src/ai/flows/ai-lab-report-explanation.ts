'use server';
/**
 * @fileOverview AI Lab Report Explanation flow.
 *
 * This file defines a Genkit flow that takes a lab report image/PDF as input, extracts the text,
 * and provides a simplified explanation of the results in the user's preferred language.
 *
 * @exports {explainLabReport} - The main function to trigger the lab report explanation flow.
 * @exports {ExplainLabReportInput} - The input type for the explainLabReport function.
 * @exports {ExplainLabReportOutput} - The output type for the explainLabReportOutput function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {extractTextFromImage} from '@/services/ocr-service';
import {translateText} from '@/services/translation-service';
import wav from 'wav';

const ExplainLabReportInputSchema = z.object({
  reportDataUri: z
    .string()
    .describe(
      "A lab report image or PDF, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z
    .enum(['en', 'hi', 'mr'])
    .describe('The preferred language for the explanation (en: English, hi: Hindi, mr: Marathi).'),
});
export type ExplainLabReportInput = z.infer<typeof ExplainLabReportInputSchema>;

const ExplainLabReportOutputSchema = z.object({
  explanation: z.string().describe('A simplified explanation of the lab report results.'),
  explanationAudio: z.string().describe('Audio data of the simplified explanation.'),
});
export type ExplainLabReportOutput = z.infer<typeof ExplainLabReportOutputSchema>;

export async function explainLabReport(input: ExplainLabReportInput): Promise<ExplainLabReportOutput> {
  return explainLabReportFlow(input);
}

const explainLabReportPrompt = ai.definePrompt({
  name: 'explainLabReportPrompt',
  input: {
    schema: z.object({
      labReportData: z.string(),
    }),
  },
  prompt: `You are a medical expert who can explain lab reports in simple terms to non-medical people.

  Based on the lab report data, provide a simplified explanation of the results. Keep it concise and easy to understand.
  Make sure to add a disclaimer: 'This is AI guidance only, not a replacement for doctors.'

  Lab Report Data:
  {{labReportData}}`,
  output: {
    schema: z.object({
      explanation: z.string(),
    }),
  },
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

const explainLabReportFlow = ai.defineFlow(
  {
    name: 'explainLabReportFlow',
    inputSchema: ExplainLabReportInputSchema,
    outputSchema: ExplainLabReportOutputSchema,
  },
  async (input) => {
    const extractedText = await extractTextFromImage(input.reportDataUri);

    const { output: explanationOutput } = await explainLabReportPrompt({
      labReportData: extractedText,
    });

    let explanation = explanationOutput!.explanation;

    if (input.language !== 'en') {
      explanation = await translateText(explanation, input.language);
    }
    
    const disclaimer = "This is AI guidance only, not a replacement for doctors.";
    const translatedDisclaimer = await translateText(disclaimer, input.language);

    const finalExplanation = `${explanation}\n\n${translatedDisclaimer}`;

    const explanationAudio = await textToSpeech(finalExplanation);

    return {
      explanation: finalExplanation,
      explanationAudio: explanationAudio,
    };
  }
);
