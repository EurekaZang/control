import { describe, it, expect } from 'vitest';
import { buildTranslationPrompt, needsTranslation } from '../translate.js';

describe('buildTranslationPrompt', () => {
  it('includes glossary and context', () => {
    const prompt = buildTranslationPrompt(
      'The pendulum swings.',
      { pendulum: '摆' },
      'The Simple Pendulum',
      'Introduction'
    );
    expect(prompt).toContain('摆');
    expect(prompt).toContain('The Simple Pendulum');
    expect(prompt).toContain('Introduction');
    expect(prompt).toContain('The pendulum swings.');
  });
});

describe('needsTranslation', () => {
  it('returns true for paragraph blocks', () => {
    expect(needsTranslation({ type: 'paragraph', en: 'hello', zh: '' })).toBe(true);
  });

  it('returns false for math blocks', () => {
    expect(needsTranslation({ type: 'math', latex: '$$x$$' })).toBe(false);
  });

  it('returns false for code blocks', () => {
    expect(needsTranslation({ type: 'code', language: 'python', source: 'x=1' })).toBe(false);
  });

  it('returns false for already-translated blocks', () => {
    expect(needsTranslation({ type: 'paragraph', en: 'hello', zh: '你好' })).toBe(false);
  });
});
