export const LANGUAGES = [
  { code: 'en', label: '🇬🇧 English', name: 'English', voiceTag: 'en-US' },
  { code: 'hi', label: '🇮🇳 Hindi', name: 'Hindi', voiceTag: 'hi-IN' },
  { code: 'ta', label: '🇮🇳 Tamil', name: 'Tamil', voiceTag: 'ta-IN' },
  { code: 'te', label: '🇮🇳 Telugu', name: 'Telugu', voiceTag: 'te-IN' },
  { code: 'kn', label: '🇮🇳 Kannada', name: 'Kannada', voiceTag: 'kn-IN' },
  { code: 'ml', label: '🇮🇳 Malayalam', name: 'Malayalam', voiceTag: 'ml-IN' },
  { code: 'bn', label: '🇮🇳 Bengali', name: 'Bengali', voiceTag: 'bn-IN' },
  { code: 'mr', label: '🇮🇳 Marathi', name: 'Marathi', voiceTag: 'mr-IN' },
  { code: 'gu', label: '🇮🇳 Gujarati', name: 'Gujarati', voiceTag: 'gu-IN' },
  { code: 'pa', label: '🇮🇳 Punjabi', name: 'Punjabi', voiceTag: 'pa-IN' },
  { code: 'or', label: '🇮🇳 Odia', name: 'Odia', voiceTag: 'or-IN' },
  { code: 'ur', label: '🇮🇳 Urdu', name: 'Urdu', voiceTag: 'ur-IN' },
  { code: 'fr', label: '🇫🇷 French', name: 'French', voiceTag: 'fr-FR' },
  { code: 'es', label: '🇪🇸 Spanish', name: 'Spanish', voiceTag: 'es-ES' },
  { code: 'de', label: '🇩🇪 German', name: 'German', voiceTag: 'de-DE' },
  { code: 'zh', label: '🇨🇳 Chinese', name: 'Chinese', voiceTag: 'zh-CN' },
  { code: 'ja', label: '🇯🇵 Japanese', name: 'Japanese', voiceTag: 'ja-JP' },
];

export const getLanguageByCode = (code) => LANGUAGES.find(l => l.code === code) || LANGUAGES[0];
