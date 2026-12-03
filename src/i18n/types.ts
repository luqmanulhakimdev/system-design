export interface LessonStepTranslation {
  shortLabel?: string;
  title: string;
  description: string;
  keyIdea: string;
}

export interface LessonTranslation {
  title: string;
  subtitle: string;
  learningObjectives?: string[];
  explanation?: string;
  whyImplement?: string;
  goals?: string[];
  benefits?: string[];
  coreMechanics?: string[];
  whenToUse?: string[];
  whenToAvoid?: string[];
  tradeoffs?: { aspect: string; pros: string; cons: string }[];
  problem?: string;
  solution?: string;
  outcome?: string;
  steps?: Record<string, LessonStepTranslation>;
}
