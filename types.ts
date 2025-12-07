export interface TravelFormData {
  destination: string;
  days: string;
  interests: string;
  budget: string;
  lang: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
  maps?: {
    uri: string;
    title: string;
    source: string;
    placeAnswerSources?: {
        reviewSnippets?: {
            content: string;
            author?: string;
        }[]
    }
  };
}

export interface GeneratedPlan {
  id: string;
  timestamp: number;
  formData: TravelFormData;
  rawText: string;
  groundingChunks: GroundingChunk[];
}

export enum ViewState {
  FORM = 'FORM',
  RESULT = 'RESULT',
  HISTORY = 'HISTORY'
}