"use client";

import React, { useState, useRef } from 'react';
import Camera, { CameraRef } from './Camera';
import Question from './Question';
import type { FeatureInfo } from './Question';

type QuestionPageProps = {
  onComplete?: (allFeatures: FeatureInfo[]) => void;
  onViewResults?: () => void;
  onFinalArtGenerated?: (finalArtUrl: string) => void;
};

export default function QuestionPage({
  onComplete,
  onViewResults,
  onFinalArtGenerated,
}: QuestionPageProps) {
  const [capturedImages, setCapturedImages] = useState<string[]>([]);
  const [artImages, setArtImages] = useState<string[]>([]);
  const [imageGenerating, setImageGenerating] = useState<boolean[]>([]);
  const [finalArtGenerating, setFinalArtGenerating] = useState(false);
  const cameraRef = useRef<CameraRef>(null);

  const handleImageCapture = () => {
    if (cameraRef.current) {
      const imageData = cameraRef.current.captureImage();
      if (imageData) {
        setCapturedImages(prev => [...prev, imageData]);
      }
    }
  };

  const handleArtGenerated = (artUrl: string, questionIndex: number) => {
    setArtImages(prev => {
      const newArtImages = [...prev];
      newArtImages[questionIndex] = artUrl;
      return newArtImages;
    });
  };

  const handleImageGeneratingChange = (generating: boolean[]) => {
    setImageGenerating(generating);
  };

  const handleFinalArtGenerated = (finalArtUrl: string) => {
    setFinalArtGenerating(false);
    if (onFinalArtGenerated) {
      onFinalArtGenerated(finalArtUrl);
    }
  };

  const handleQuestionsComplete = (features: FeatureInfo[]) => {
    if (onComplete) {
      onComplete(features);
    }
  };

  return (
    <div className="question-page">
      <div className="question-content-section">
        <Camera
          ref={cameraRef}
          capturedImages={capturedImages}
          artImages={artImages}
          imageGenerating={imageGenerating}
          finalArtGenerating={finalArtGenerating}
        />
        <Question
          onComplete={handleQuestionsComplete}
          onViewResults={onViewResults}
          onImageCapture={handleImageCapture}
          onArtGenerated={handleArtGenerated}
          onImageGeneratingChange={handleImageGeneratingChange}
          onFinalArtGenerated={handleFinalArtGenerated}
          onFinalArtGeneratingChange={setFinalArtGenerating}
          artImages={artImages}
        />
      </div>
    </div>
  );
}

