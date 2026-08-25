export interface CreateFeedbackDto {
  executionId: string;
  name: {
    am: string;
    en: string;
  };
  comment: string;
  grade: number;
}

export interface Feedback {
  id: string;
  executionId: string;
  name: {
    am: string;
    en: string;
  };
  comment: string;
  grade: number;
  queueNumber?: string;
  customerPhone?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface FeedbackFilters {
  executionId?: string;
  customerPhone?: string;
  queueNumber?: string;
  minGrade?: number;
  maxGrade?: number;
  take?: number;
  skip?: number;
}
