import type { CourseModule, Lesson } from '../types/curriculum';
import { LESSONS_ID_PART1 } from './lessonsIdPart1a';
import { LESSONS_ID_PART2 } from './lessonsIdPart1';
import { LESSONS_ID_PART2_MORE } from './lessonsIdPart2';
import { LESSONS_ID_PART3 } from './lessonsIdPart3';
import { LESSONS_ID_PART4 } from './lessonsIdPart4';
import { LESSONS_ID_PART5 } from './lessonsIdPart5';
import { LESSONS_ID_PART6 } from './lessonsIdPart6';
import { LESSONS_ID_PART7 } from './lessonsIdPart7';
import { LESSONS_ID_PART8 } from './lessonsIdPart8';
import { LESSONS_ID_PART9 } from './lessonsIdPart9';
import { LESSONS_ID_PART10 } from './lessonsIdPart10';
import type { Language } from './ui';

export const MODULE_TITLES_ID: Record<string, string> = {
  foundations: 'Fondasi Inti & Jaringan',
  scaling: 'Skalabilitas & Edge Caching',
  'data-storage': 'Mesin Data & Penyimpanan',
  communication: 'Protokol & Messaging',
  reliability: 'Reliabilitas & Ketahanan',
  architecture: 'Arsitektur Terdistribusi',
  security: 'Identitas, State & Keamanan',
  observability: 'Observabilitas & SRE',
  shipping: 'Delivery & Infrastruktur',
  'whole-systems': 'Studi Kasus Sistem Utuh',
};

const ALL_LESSON_TRANSLATIONS = {
  ...LESSONS_ID_PART1,
  ...LESSONS_ID_PART2,
  ...LESSONS_ID_PART2_MORE,
  ...LESSONS_ID_PART3,
  ...LESSONS_ID_PART4,
  ...LESSONS_ID_PART5,
  ...LESSONS_ID_PART6,
  ...LESSONS_ID_PART7,
  ...LESSONS_ID_PART8,
  ...LESSONS_ID_PART9,
  ...LESSONS_ID_PART10,
};

export function localizeModuleTitle(mod: CourseModule, lang: Language): string {
  if (lang === 'en') return mod.title;
  return MODULE_TITLES_ID[mod.id] ?? mod.title;
}

export function localizeLesson(lesson: Lesson, lang: Language): Lesson {
  if (lang === 'en') return lesson;
  const tr = ALL_LESSON_TRANSLATIONS[lesson.id];
  if (!tr) return lesson;

  return {
    ...lesson,
    title: tr.title ?? lesson.title,
    subtitle: tr.subtitle ?? lesson.subtitle,
    learningObjectives: tr.learningObjectives ?? lesson.learningObjectives,
    steps: lesson.steps.map((step) => {
      const sTr = tr.steps?.[step.id];
      if (!sTr) return step;
      return {
        ...step,
        shortLabel: sTr.shortLabel ?? step.shortLabel,
        title: sTr.title,
        description: sTr.description,
        keyIdea: sTr.keyIdea,
      };
    }),
    documentation: {
      ...lesson.documentation,
      explanation: tr.explanation ?? lesson.documentation.explanation,
      whyImplement: tr.whyImplement ?? lesson.documentation.whyImplement,
      goals: tr.goals ?? lesson.documentation.goals,
      benefits: tr.benefits ?? lesson.documentation.benefits,
      coreMechanics: tr.coreMechanics ?? lesson.documentation.coreMechanics,
      whenToUse: tr.whenToUse ?? lesson.documentation.whenToUse,
      whenToAvoid: tr.whenToAvoid ?? lesson.documentation.whenToAvoid,
      tradeoffs: tr.tradeoffs ?? lesson.documentation.tradeoffs,
      realWorldCase: {
        ...lesson.documentation.realWorldCase,
        problem: tr.problem ?? lesson.documentation.realWorldCase.problem,
        solution: tr.solution ?? lesson.documentation.realWorldCase.solution,
        outcome: tr.outcome ?? lesson.documentation.realWorldCase.outcome,
      },
    },
  };
}
