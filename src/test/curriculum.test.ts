import { describe, expect, it } from 'vitest';
import { ALL_LESSONS, COURSE_MODULES } from '../data/curriculum';
import { localizeLesson, localizeModuleTitle } from '../i18n/lessonsId';

describe('Curriculum & Localization Integrity', () => {
  it('contains 10 ordered modules starting with 01. Foundations', () => {
    expect(COURSE_MODULES).toHaveLength(10);
    expect(COURSE_MODULES[0].id).toBe('foundations');
    expect(COURSE_MODULES[0].lessons[0].id).toBe('latency-throughput');
    expect(COURSE_MODULES[9].id).toBe('whole-systems');
  });

  it('has unique lesson IDs and valid steps + documentation for every lesson', () => {
    const ids = new Set<string>();
    for (const lesson of ALL_LESSONS) {
      expect(ids.has(lesson.id)).toBe(false);
      ids.add(lesson.id);

      expect(lesson.steps.length).toBeGreaterThan(0);
      expect(lesson.documentation.explanation.length).toBeGreaterThan(20);
      expect(lesson.documentation.realWorldCase.codeSnippet.length).toBeGreaterThan(10);
    }
  });

  it('localizes module titles and lessons to Indonesian when lang is id', () => {
    const firstMod = COURSE_MODULES[0];
    expect(localizeModuleTitle(firstMod, 'en')).toBe('Core Foundations & Networking');
    expect(localizeModuleTitle(firstMod, 'id')).toBe('Fondasi Inti & Jaringan');

    const localized = localizeLesson(firstMod.lessons[0], 'id');
    expect(localized.title).toBe('Latency & Throughput');
    expect(localized.documentation.explanation).toContain('Bayangkan');
  });
});
