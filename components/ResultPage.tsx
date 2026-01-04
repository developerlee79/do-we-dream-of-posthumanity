"use client";

import React, { useEffect } from 'react';
import { useLanguage } from './LanguageContext';
import { uploadFuturaImage } from './storage/StorageService';
import Footer from './Footer';

type Props = {
  finalArtImage: string | null;
  onRestart: () => void;
};

export default function ResultPage({ finalArtImage, onRestart }: Props) {
  const { t } = useLanguage();

  useEffect(() => {
    async function saveImageToPinata() {
      if (finalArtImage) {
        try {
          console.log('Starting Pinata upload for image:', finalArtImage);
          const permanentUrl = await uploadFuturaImage(finalArtImage);
          console.log('Pinata upload successful:', permanentUrl);
        } catch (error) {
          console.error("Failed to save image to Pinata:", error);
        }
      }
    }

    saveImageToPinata();
  }, [finalArtImage]);

  return (
    <div className="result-page">
      <div className="result-container">
        <div className="result-header">
          <h1 className="result-title">{t('result.title')}</h1>
        </div>

        <div className="result-content">
          <div className="result-art-section">
            {!finalArtImage ? (
              <div className="result-art-loading">
                <div className="loading-spinner"></div>
              </div>
            ) : (
              <div className="result-art-container">
                <img 
                  src={finalArtImage} 
                  alt="Final Art" 
                  className="result-art-image"
                />
                <div className="result-art-glow"></div>
              </div>
            )}
          </div>
            
          <div className="result-text">
            <p className="result-paragraph">{t('result.paragraph1')}</p>
            <p className="result-paragraph">{t('result.paragraph2')}</p>
            <p className="result-paragraph">{t('result.paragraph3')}</p>
            <p className="result-paragraph">{t('result.paragraph4')}</p>
            <p className="result-paragraph">{t('result.paragraph5')}</p>
            <p className="result-paragraph">{t('result.paragraph6')}</p>
            <p className="result-paragraph">{t('result.paragraph7')}</p>
            <p className="result-paragraph">{t('result.paragraph8')}</p>
            <p className="result-paragraph">{t('result.paragraph9')}</p>
            <p className="result-paragraph">{t('result.paragraph10')}</p>
            <p className="result-paragraph">{t('result.paragraph11')}</p>
            <p className="result-paragraph">{t('result.paragraph12')}</p>
            <p className="result-paragraph">{t('result.paragraph13')}</p>
            <p className="result-paragraph">{t('result.paragraph14')}</p>
            <p className="result-paragraph">{t('result.paragraph15')}</p>
            <p className="result-paragraph">{t('result.paragraph16')}</p>
            <p className="result-paragraph">{t('result.paragraph17')}</p>
            <p className="result-paragraph">{t('result.paragraph18')}</p>
            <p className="result-paragraph">{t('result.paragraph19')}</p>
          </div>
        </div>

        <div className="result-actions">
          <button className="result-restart-button" onClick={onRestart}>
            {t('result.restart')}
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}
