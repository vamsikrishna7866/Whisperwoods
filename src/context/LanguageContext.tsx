import { createContext, useContext, useState, type ReactNode } from 'react';

export type VoiceLang = 'telugu' | 'hindi' | 'kannada' | 'english';

export interface VoiceLangInfo {
  code: VoiceLang;
  bcp47: string;
  label: string;
  script: string;
  flag: string;
}

export const VOICE_LANGUAGES: VoiceLangInfo[] = [
  { code: 'telugu', bcp47: 'te-IN', label: 'Telugu', script: 'తెలుగు', flag: '🇮🇳' },
  { code: 'hindi', bcp47: 'hi-IN', label: 'Hindi', script: 'हिंदी', flag: '🇮🇳' },
  { code: 'kannada', bcp47: 'kn-IN', label: 'Kannada', script: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'english', bcp47: 'en-IN', label: 'English (India)', script: 'English', flag: '🇮🇳' },
];

export const VOICE_LANG_MAP: Record<VoiceLang, VoiceLangInfo> = {
  telugu: VOICE_LANGUAGES[0],
  hindi: VOICE_LANGUAGES[1],
  kannada: VOICE_LANGUAGES[2],
  english: VOICE_LANGUAGES[3],
};

interface LanguageContextValue {
  lang: VoiceLang;
  langInfo: VoiceLangInfo;
  setLang: (lang: VoiceLang) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<VoiceLang>('telugu');

  return (
    <LanguageContext.Provider
      value={{ lang, langInfo: VOICE_LANG_MAP[lang], setLang }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
