
export type Urgency = 'Critical' | 'Urgent' | 'Safe';

export type SymptomCheckResult = {
  urgency: Urgency;
  explanation: string;
  disclaimer: string;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  result?: SymptomCheckResult;
};
