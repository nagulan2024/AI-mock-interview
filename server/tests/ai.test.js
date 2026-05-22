const { LANGUAGES } = require('../client/src/utils/languages');

// Mock of the logic used in server/routes/ai.js
const LANG_MAP = {
  en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', 
  ml: 'Malayalam', bn: 'Bengali', mr: 'Marathi', gu: 'Gujarati', 
  pa: 'Punjabi', or: 'Odia', ur: 'Urdu', fr: 'French', es: 'Spanish', 
  de: 'German', zh: 'Chinese', ja: 'Japanese'
};
const getLangName = (code) => LANG_MAP[code] || 'English';

describe('Backend AI Prompting Logic', () => {
  test('should map "te" code to "Telugu"', () => {
    expect(getLangName('te')).toBe('Telugu');
  });

  test('should map "kn" code to "Kannada"', () => {
    expect(getLangName('kn')).toBe('Kannada');
  });

  test('should default to "English" for unknown codes', () => {
    expect(getLangName('xyz')).toBe('English');
  });

  test('should generate note with full language name for the prompt', () => {
    const language = 'hi';
    const langName = getLangName(language);
    const langNote = language !== 'en' ? `Generate questions in ${langName} language.` : '';
    expect(langNote).toBe('Generate questions in Hindi language.');
  });
});
