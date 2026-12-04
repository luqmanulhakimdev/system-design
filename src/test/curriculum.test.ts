import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, COURSE_MODULES } from '../data/curriculum';
import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import { localizeLesson, localizeModuleTitle } from '../i18n/lessonsId';

describe('Curriculum & Localization Integrity', () => {
  it('contains 10 ordered modules starting with 01. Foundations', () => {
    expect(COURSE_MODULES).toHaveLength(10);
    expect(COURSE_MODULES[0].id).toBe('foundations');
    expect(COURSE_MODULES[0].lessons[0].id).toBe('latency-throughput');
    expect(COURSE_MODULES[9].id).toBe('whole-systems');
  });

  it('has unique lesson IDs and valid steps + documentation for every lesson', () => {
    expect(ALL_LESSONS.length).toBeGreaterThanOrEqual(71);
    const ids = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      expect(ids.has(lesson.id)).toBe(false);
      ids.add(lesson.id);

      expect(lesson.steps.length).toBeGreaterThan(0);
      expect(lesson.learningObjectives.length).toBeGreaterThan(0);
      expect(lesson.documentation.explanation.length).toBeGreaterThan(20);
      expect(lesson.documentation.tradeoffs.length).toBeGreaterThan(0);
      expect(lesson.documentation.realWorldCase.codeSnippet.length).toBeGreaterThan(10);

      const localized = localizeLesson(lesson, 'id');
      expect(localized.documentation.explanation.length).toBeGreaterThan(20);
    }
    expect(ids.has('single-api')).toBe(true);
    expect(ids.has('concurrency-vs-parallelism')).toBe(true);
    expect(ids.has('concurrency-hazards')).toBe(true);
  });

  it('localizes module titles and lessons to Indonesian when lang is id', () => {
    const firstMod = COURSE_MODULES[0];
    expect(localizeModuleTitle(firstMod, 'en')).toBe('Core Foundations & Networking');
    expect(localizeModuleTitle(firstMod, 'id')).toBe('Fondasi Inti & Jaringan');

    const localized = localizeLesson(firstMod.lessons[0], 'id');
    expect(localized.title).toBe('Latency & Throughput');
    expect(localized.documentation.explanation).toContain('Bayangkan');
  });

  it('contains 25 unique practice scenarios with valid EN/ID options', () => {
    expect(PRACTICE_QUESTIONS).toHaveLength(25);
    const qIds = new Set<string>();
    for (const q of PRACTICE_QUESTIONS) {
      expect(qIds.has(q.id)).toBe(false);
      qIds.add(q.id);
      expect(q.options.en.length).toBeGreaterThanOrEqual(3);
      expect(q.options.id).toHaveLength(q.options.en.length);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThan(q.options.en.length);
    }
  });
});
