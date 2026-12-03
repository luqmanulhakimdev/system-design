export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type StepPhase =
  | 'SETUP'
  | 'PROBLEM'
  | 'EVOLUTION'
  | 'TRADE-OFF'
  | 'PATTERN'
  | 'REAL-WORLD'
  | 'RECAP';

export type NodeShape =
  | 'box'
  | 'database'
  | 'users'
  | 'loadbalancer'
  | 'queue'
  | 'cache'
  | 'gateway'
  | 'cloud';

export type NodeTone =
  | 'peach'
  | 'lavender'
  | 'green'
  | 'blue'
  | 'yellow'
  | 'red'
  | 'neutral';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number; // SVG coordinate (0 - 700)
  y: number; // SVG coordinate (0 - 400)
  shape: NodeShape;
  tone: NodeTone;
  badge?: string;
  detail: string;
  highlight?: boolean;
  dimmed?: boolean;
}

export type EdgePacketType = 'request' | 'response' | 'failed';

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  packetType?: EdgePacketType;
  dashed?: boolean;
  label?: string;
  bidirectional?: boolean;
}

export interface StepMetric {
  label: string;
  value: string;
  tone?: 'default' | 'good' | 'warn' | 'bad';
}

export interface LessonStep {
  id: string;
  stepNumber: number;
  shortLabel: string;
  phase: StepPhase;
  title: string;
  description: string;
  keyIdea: string;
  metrics: StepMetric[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  calloutBanner?: string;
}

export interface RealWorldCase {
  company: string;
  system: string;
  scaleMetrics: string[];
  problem: string;
  solution: string;
  outcome: string;
  codeTitle: string;
  codeLanguage: string;
  codeSnippet: string;
}

export interface LessonDocumentation {
  explanation: string;
  whyImplement?: string;
  goals?: string[];
  benefits?: string[];
  coreMechanics: string[];
  whenToUse: string[];
  whenToAvoid: string[];
  tradeoffs: {
    aspect: string;
    pros: string;
    cons: string;
  }[];
  realWorldCase: RealWorldCase;
}

export interface Lesson {
  id: string;
  moduleId: string;
  orderInModule: number;
  title: string;
  subtitle: string;
  duration: string;
  difficulty: Difficulty;
  learningObjectives: string[];
  steps: LessonStep[];
  documentation: LessonDocumentation;
}

export interface SubModuleGroup {
  id: string;
  title: string;
  folderColor?: string;
  lessons: Lesson[];
}

export interface CourseModule {
  id: string;
  number: string;
  title: string;
  folderColor: string;
  lessons: Lesson[];
  subGroups?: SubModuleGroup[];
}

export type NavTab = 'home' | 'learn' | 'practice' | 'lab' | 'cheatsheets';
