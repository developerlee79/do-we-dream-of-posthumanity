"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useLanguage, type Language } from './LanguageContext';

type Props = {
  onStart: () => void;
};

export default function IntroPage({ onStart }: Props) {
  const { language, setLanguage, t } = useLanguage();
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const languages: { code: Language; name: string }[] = [
    { code: 'ko', name: t('lang.korean') },
    { code: 'en', name: t('lang.english') },
    { code: 'ja', name: t('lang.japanese') },
  ];

  const handleStart = () => {
    onStart();
  };

  const handleLanguageSelect = (lang: Language) => {
    setLanguage(lang);
    setIsLanguageMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsLanguageMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="intro-page">
      <div className="intro-container">
        <div className="intro-language-selector" ref={menuRef}>
              <button
                className={`language-button ${isLanguageMenuOpen ? 'active' : ''}`}
                onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                aria-label="Change language"
              >
                <img 
                  src="/icon/globe_icon.png" 
                  alt="Language selector" 
                  className="language-button-icon"
                />
              </button>

              {isLanguageMenuOpen && (
                <div className="language-menu">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      className={`language-option ${language === lang.code ? 'active' : ''}`}
                      onClick={() => handleLanguageSelect(lang.code)}
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
        </div>

        <div className="intro-header">
          <h1 className="intro-title">{t('intro.title')}</h1>
          <div className="intro-image">
            <img 
              src="/images/sheep_image.png" 
              alt="Electric Sheep" 
              className="intro-image-img"
            />
          </div>
        </div>
        
        <div className="intro-content">
          <div className="intro-text">
            <p className="intro-paragraph">{t('intro.paragraph1')}</p>
            <p className="intro-paragraph">{t('intro.paragraph2')}</p>
            <p className="intro-paragraph">{t('intro.paragraph3')}</p>
            <p className="intro-paragraph">{t('intro.paragraph4')}</p>
            <p className="intro-paragraph">{t('intro.paragraph5')}</p>
            <p className="intro-paragraph">{t('intro.paragraph6')}</p>
            <p className="intro-paragraph">{t('intro.paragraph7')}</p>
          </div>
        </div>

        <div className="intro-actions">
          <button className="intro-start-button" onClick={handleStart}>
            {t('intro.start')}
          </button>
        </div>
      </div>
    </div>
  );
}
