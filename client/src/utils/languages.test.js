import { LANGUAGES, getLanguageByCode } from './languages';

describe('Languages Utility', () => {
  test('should have Hindi in the LANGUAGES list', () => {
    const hindi = LANGUAGES.find(l => l.code === 'hi');
    expect(hindi).toBeDefined();
    expect(hindi.name).toBe('Hindi');
    expect(hindi.voiceTag).toBe('hi-IN');
  });

  test('should have Tamil in the LANGUAGES list', () => {
    const tamil = LANGUAGES.find(l => l.code === 'ta');
    expect(tamil).toBeDefined();
    expect(tamil.name).toBe('Tamil');
    expect(tamil.voiceTag).toBe('ta-IN');
  });

  test('should return correct language object for a valid code', () => {
    const lang = getLanguageByCode('te');
    expect(lang.name).toBe('Telugu');
    expect(lang.voiceTag).toBe('te-IN');
  });

  test('should return English as default for an invalid code', () => {
    const lang = getLanguageByCode('invalid_code');
    expect(lang.code).toBe('en');
    expect(lang.name).toBe('English');
  });
});
