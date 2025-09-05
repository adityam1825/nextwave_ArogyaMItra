
'use server';

import { multilingualSymptomCheck } from '@/ai/flows/multilingual-symptom-check';
import { explainLabReport } from '@/ai/flows/ai-lab-report-explanation';
import { findNearbyHospitals } from '@/ai/flows/find-hospitals-flow';
import type { Language } from './definitions';

export async function getSymptomAnalysis(
  symptoms: string,
  language: Language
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
  language: Language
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

export async function getNearbyHospitals(city: string) {
  try {
    const result = await findNearbyHospitals({ city });
    return result;
  } catch (error) {
    console.error('Error in getNearbyHospitals:', error);
    return {
      error: 'An error occurred while finding nearby hospitals. Please try again.',
    };
  }
}
