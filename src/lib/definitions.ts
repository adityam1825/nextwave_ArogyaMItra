
export type Urgency = 'Critical' | 'Urgent' | 'Safe';

export type Language = 'en' | 'hi' | 'mr' | 'bn' | 'ta' | 'te' | 'gu' | 'kn' | 'ml' | 'pa' | 'ur';

export type SymptomCheckResult = {
  urgency: Urgency;
  explanation: string;
  disclaimer: string;
  suggestedMedicine?: string;
  shoppingLink?: string;
  explanationAudio?: string;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  result?: SymptomCheckResult;
};

export interface Hospital {
  placeId: string;
  name: string;
  address: string;
  phoneNumber?: string;
  rating?: number;
  userRatingsTotal?: number;
  photoUrl?: string;
}
