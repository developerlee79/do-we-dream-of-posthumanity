import React, { useState } from 'react';
import Head from 'next/head';

import IntroPage from '../components/IntroPage';
import QuestionPage from '../components/QuestionPage';
import ResultPage from '../components/ResultPage';
import { LanguageProvider } from '../components/LanguageContext';

export default function HumanCheckPage() {
  const [showIntro, setShowIntro] = useState(true);
  const [showResults, setShowResults] = useState(false);
  const [finalArtImage, setFinalArtImage] = useState<string | null>(null);

  const handleViewResults = () => {
    setShowResults(true);
    window.scrollTo(0, 0);
  };

  const handleFinalArtGenerated = (finalArtUrl: string) => {
    setFinalArtImage(finalArtUrl);
  };

  const handleRestart = () => {
    setShowIntro(true);
    setShowResults(false);
    setFinalArtImage(null);
    window.scrollTo(0, 0);
  };

  const handleStartExperience = () => {
    setShowIntro(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className="futura-scope">
      <LanguageProvider>
        <Head>
          <title>Voight-Kampff Test</title>
        </Head>
        {showIntro ? (
          <IntroPage onStart={handleStartExperience} />
        ) : showResults ? (
          <ResultPage 
            finalArtImage={finalArtImage} 
            onRestart={handleRestart} 
          />
        ) : (
          <QuestionPage
            onViewResults={handleViewResults}
            onFinalArtGenerated={handleFinalArtGenerated}
          />
        )}
      </LanguageProvider>
    </div>
  );
}




