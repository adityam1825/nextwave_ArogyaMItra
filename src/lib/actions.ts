
'use server';

import { multilingualSymptomCheck } from '@/ai/flows/multilingual-symptom-check';
import { explainLabReport } from '@/ai/flows/ai-lab-report-explanation';

export async function getSymptomAnalysis(
  symptoms: string,
  language: 'en' | 'hi' | 'mr'
) {
  try {
    const result = await multilingualSymptomCheck({ symptoms, language });
    return result;
  } catch (error) {
    console.error('Error in getSymptomAnalysis:', error);
    return {
      error: 'An error occurred while analyzing symptoms. Please try again.',
    };
  }
}

export async function getLabReportExplanation(
  reportDataUri: string,
  language: 'en' | 'hi' | 'mr'
) {
  try {
    const result = await explainLabReport({ reportDataUri, language });
    return result;
  } catch (error) {
    console.error('Error in getLabReportExplanation:', error);
    return {
      error: 'An error occurred while explaining the lab report. Please try again.',
    };
  }
}
