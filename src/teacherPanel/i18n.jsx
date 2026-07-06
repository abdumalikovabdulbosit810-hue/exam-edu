import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import uz from './i18n/uz.json';
import ru from './i18n/ru.json';
import en from './i18n/en.json';

const resources = {
  uz: { translation: uz },
  ru: { translation: ru },
  en: { translation: en }
};

const savedLanguage = localStorage.getItem('language') || 'uz';

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: 'uz',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
