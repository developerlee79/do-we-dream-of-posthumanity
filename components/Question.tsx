"use client";

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useLanguage } from './LanguageContext';

export type FeatureInfo = {
  duration: number;
  averageVolume: number;
  averagePitch: number;
  speed: number;
  pitchVariation: number;
  volumeVariation: number;
  spectralCentroid: number;
  jitter: number;
  shimmer: number;
  pauseRatio: number;
};

type PromptSuite = {
  prompt: string;
  negative: string;
  style: string;
};

type Props = {
  onComplete?: (allFeatures: FeatureInfo[]) => void;
  onViewResults?: () => void;
  onImageCapture?: () => void;
  onArtGenerated?: (artUrl: string, questionIndex: number) => void;
  onImageGeneratingChange?: (generating: boolean[]) => void;
  onFinalArtGenerated?: (finalArtUrl: string) => void;
  onFinalArtGeneratingChange?: (generating: boolean) => void;
  artImages?: string[];
};

const QUESTION_KEYS = [
  'question.1',
  'question.2',
  'question.3',
  'question.4',
  'question.5',
];

const PROMPT_RANGES = {
  PITCH_VAR: 50,
  VOL_VAR: 0.05,
  JITTER: 15,
  SHIMMER: 1,
  PAUSE_RATIO: 0.4,
  CENTROID: 4000,
} as const;

const RECORDING_DURATION_MS = 10000;
const FADE_OUT_DURATION_MS = 300;
const MIN_PITCH = 50;
const MAX_PITCH = 1500;
const VOLUME_THRESHOLD = 0.01;
const PAUSE_THRESHOLD = 0.015;

function autoCorrelate(buf: Float32Array, sampleRate: number): number {
  const SIZE = buf.length;
  let rms = 0;
  for (let i = 0; i < SIZE; i++) {
    const val = buf[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);
  if (rms < VOLUME_THRESHOLD) return 0;

  let r1 = 0;
  let r2 = SIZE - 1;
  const threshold = 0.2;

  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buf[i]) < threshold) {
      r1 = i;
      break;
    }
  }

  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buf[SIZE - i]) < threshold) {
      r2 = SIZE - i;
      break;
    }
  }

  buf = buf.slice(r1, r2);
  const newSize = buf.length;
  const c = new Array(newSize).fill(0);

  for (let i = 0; i < newSize; i++) {
    for (let j = 0; j < newSize - i; j++) {
      c[i] = c[i] + buf[j] * buf[j + i];
    }
  }

  let d = 0;
  while (c[d] > c[d + 1]) d++;

  let maxVal = -1;
  let maxPos = -1;
  for (let i = d; i < newSize; i++) {
    if (c[i] > maxVal) {
      maxVal = c[i];
      maxPos = i;
    }
  }

  const T0 = maxPos;
  return sampleRate / T0;
}

const calculateStdDev = (arr: number[]): number => {
  if (arr.length < 2) return 0;
  const mean = arr.reduce((acc, val) => acc + val, 0) / arr.length;
  const variance = arr.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / arr.length;
  return Math.sqrt(variance);
};

const calculateJitter = (pitchSamples: number[]): number => {
  if (pitchSamples.length <= 1) return 0;
  let jitter = 0;
  for (let i = 1; i < pitchSamples.length; i++) {
    jitter += Math.abs(pitchSamples[i] - pitchSamples[i - 1]);
  }
  return jitter / (pitchSamples.length - 1);
};

const calculateShimmer = (volSamples: number[]): number => {
  if (volSamples.length <= 1) return 0;
  let shimmer = 0;
  for (let i = 1; i < volSamples.length; i++) {
    shimmer += Math.abs(volSamples[i] - volSamples[i - 1]);
  }
  return shimmer / (volSamples.length - 1);
};

const generatePrompts = (features: FeatureInfo): PromptSuite => {
  const normPitchVar = Math.min(1, features.pitchVariation / PROMPT_RANGES.PITCH_VAR);
  const normVolVar = Math.min(1, features.volumeVariation / PROMPT_RANGES.VOL_VAR);
  const normJitter = Math.min(1, features.jitter / PROMPT_RANGES.JITTER);
  const normShimmer = Math.min(1, features.shimmer / PROMPT_RANGES.SHIMMER);
  const normPause = Math.min(1, features.pauseRatio / PROMPT_RANGES.PAUSE_RATIO);
  const normCentroid = Math.min(1, features.spectralCentroid / PROMPT_RANGES.CENTROID);

  const emotionIntensity = (normPitchVar + normVolVar) / 2;
  const mechanicalScore = (normJitter + normShimmer + normPause) / 3;
  const humanScore = 1 - mechanicalScore;

  const humanEffects = [
    'organic liquid distortion',
    'dream-like melting effect',
    'fluid neural network',
    'biological interface',
  ];
  const humanTextures = [
    'iridescent oil on water',
    'bioluminescent data streams',
    'wet neural tissue',
    'holographic skin',
  ];
  const mechanicalEffects = [
    'fractured data streams',
    'glitching pixels',
    'deconstructed into voxels',
    'synthesized reality breakdown',
  ];
  const mechanicalTextures = [
    'circuit board patterns',
    'chrome reflections',
    'broken glass shards',
    'pixelated data mosaic',
  ];
  const emotionEffects = [
    'turbulent energy ripples',
    'vibrant emotional resonance',
    'psychedelic color shifts',
    'explosive motion',
  ];

  const effectIndex = Math.floor(
    (humanScore >= mechanicalScore ? humanScore : mechanicalScore) * 
    (humanScore >= mechanicalScore ? humanEffects.length - 1 : mechanicalEffects.length - 1)
  );
  const textureIndex = Math.floor(
    (humanScore >= mechanicalScore ? humanScore : mechanicalScore) * 
    (humanScore >= mechanicalScore ? humanTextures.length - 1 : mechanicalTextures.length - 1)
  );

  let dynamicEffect = humanScore >= mechanicalScore
    ? humanEffects[effectIndex]
    : mechanicalEffects[effectIndex];

  let texture = humanScore >= mechanicalScore
    ? humanTextures[textureIndex]
    : mechanicalTextures[textureIndex];

  if (emotionIntensity > 0.6) {
    const emotionIndex = Math.floor(emotionIntensity * (emotionEffects.length - 1));
    dynamicEffect += `, ${emotionEffects[emotionIndex]}`;
  }

  const prompt = [
    'A very distorted and abstracted portrait of the subject',
    dynamicEffect,
    `with ${texture}`,
    'surrealism, futuristic abstracted digital art',
    'cyberpunk, neo-noir aesthetic',
    'polygonal low-poly 3D model, glitch aesthetic',
    'facial features deconstructed',
    'PS2 era video game textures',
    'inspired by Blade Runner',
    'existential, digital human, glitch art, neon with low opacity, distortion, noise',
    normCentroid > 0.5 ? 'sharp holographic details' : 'soft focus, ethereal glow',
  ].join(', ');

  const negative = 'poor quality, low resolution, unsharp, bad anatomy, bad eyes, cartoon, painting, sketch, drawing, watermark, text, signature, mundane, static, photographic, real photo, natural.';

  const style = [
    'cinematic, highly detailed, octane render, unreal engine, not only wastern face',
    'volumetric lighting, dramatic lighting',
    emotionIntensity > 0.7 ? 'harsh dramatic chiaroscuro' : 'deep shadows',
    emotionIntensity > 0.5 ? 'hyper-vibrant chromatic aberrations' : 'vibrant colors',
    mechanicalScore > 0.6 ? 'cold sterile aesthetic' : 'dynamic experimental art',
    'science fiction art, abstract digital portrait',
  ].join(', ');

  return { prompt, negative, style };
};

const generateFinalArtAsync = async (
  lastArtImage: string,
  onFinalArtGenerated?: (finalArtUrl: string) => void,
  setFinalArtGenerating?: (generating: boolean) => void,
  onFinalArtGeneratingChange?: (generating: boolean) => void,
  setFinalArtGenerated?: (generated: boolean) => void
) => {
  if (setFinalArtGenerating) {
    setFinalArtGenerating(true);
  }
  if (onFinalArtGeneratingChange) {
    onFinalArtGeneratingChange(true);
  }
  if (setFinalArtGenerated) {
    setFinalArtGenerated(true);
  }

  try {
    const response = await fetch('/api/ai/sogni-controlnet', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: 'Place a single mechanical sheep in the frame, fully visible from head to hooves. Use the exact face from the Reference Image, keeping all facial features intact and clearly recognizable. The sheep body should be fully mechanical, with exposed gears, wires, metallic plating, and glowing circuits. Render the image in low-resolution, pixelated style. The scene should have a steampunk + dystopian atmosphere. No extra sheep, no separate animals, no floating objects. Use the Guide Image of a real sheep to help AI shape the body naturally.',
        negativePrompt: 'blurry, low quality, distorted, incomplete, realistic face, photo-like, blurry face, distorted features, cartoonish, high-resolution, overly cute, oversaturated colors, extra sheep, floating animals',
        stylePrompt: 'award-winning, high-quality, breathtaking',
        startImage: lastArtImage,
        controlNetType: 'lineart',
        count: 1,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate final art');
    }

    const data = await response.json();
    if (data.imageUrls && data.imageUrls.length > 0 && onFinalArtGenerated) {
      onFinalArtGenerated(data.imageUrls[0]);
    }
  } catch (error) {
    console.error('Error generating final art:', error);
  } finally {
    if (setFinalArtGenerating) {
      setFinalArtGenerating(false);
    }
    if (onFinalArtGeneratingChange) {
      onFinalArtGeneratingChange(false);
    }
  }
};

export default function Question({
  onComplete,
  onViewResults,
  onImageCapture,
  onArtGenerated,
  onImageGeneratingChange,
  onFinalArtGenerated,
  onFinalArtGeneratingChange,
  artImages = [],
}: Props) {
  const { t } = useLanguage();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [questionFeatures, setQuestionFeatures] = useState<FeatureInfo[]>([]);
  const [isAnswering, setIsAnswering] = useState(false);
  const [imageGenerating, setImageGenerating] = useState<boolean[]>([]);
  const [allImagesGenerated, setAllImagesGenerated] = useState(false);
  const [questionFontSize, setQuestionFontSize] = useState(24);
  const [finalArtGenerating, setFinalArtGenerating] = useState(false);
  const [finalArtGenerated, setFinalArtGenerated] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const questionTextRef = useRef<HTMLParagraphElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const startTimeRef = useRef<number>(0);
  const volumeSamplesRef = useRef<number[]>([]);
  const pitchSamplesRef = useRef<number[]>([]);
  const zcSamplesRef = useRef<number[]>([]);
  const spectralCentroidSamplesRef = useRef<number[]>([]);
  const pauseFramesRef = useRef<number>(0);
  const lastFrameDataRef = useRef<Uint8Array | null>(null);

  const checkMicrophoneAvailability = useCallback(async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = devices.filter(device => device.kind === 'audioinput');
      return audioInputs.length > 0;
    } catch (error) {
      console.error('Error checking microphone availability:', error);
      return false;
    }
  }, []);

  const adjustQuestionFontSize = useCallback(() => {
    if (!questionTextRef.current) return;

    const element = questionTextRef.current;
    const container = element.parentElement;
    if (!container) return;

    const containerWidth = container.offsetWidth || 800;
    const maxWidth = containerWidth - 32;

    let fontSize = 24;
    element.style.fontSize = `${fontSize}px`;
    element.style.width = `${maxWidth}px`;
    element.style.whiteSpace = 'normal';
    element.style.wordWrap = 'break-word';
    element.style.overflowWrap = 'break-word';

    while (element.scrollWidth > maxWidth && fontSize > 10) {
      fontSize -= 0.5;
      element.style.fontSize = `${fontSize}px`;
    }

    setQuestionFontSize(fontSize);
  }, []);

  const captureUserImage = useCallback((): string | null => {
    try {
      const canvas = document.createElement('canvas');
      const video = document.querySelector('video');
      if (video) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          return canvas.toDataURL('image/png');
        }
      }
    } catch (error) {
      console.error('Error capturing user image:', error);
    }
    return null;
  }, []);

  const computeFeatures = useCallback((): FeatureInfo => {
    const duration = (performance.now() - startTimeRef.current) / 1000;
    const volSamples = volumeSamplesRef.current;
    const pitchSamples = pitchSamplesRef.current.filter(p => p > 0);
    const zcSamples = zcSamplesRef.current;
    const centroidSamples = spectralCentroidSamplesRef.current;

    const avgVol = volSamples.reduce((s, v) => s + v, 0) / (volSamples.length || 1);
    const avgPitch = pitchSamples.reduce((s, v) => s + v, 0) / (pitchSamples.length || 1);
    const avgZc = zcSamples.reduce((s, v) => s + v, 0) / (zcSamples.length || 1);
    const avgCentroid = centroidSamples.reduce((s, v) => s + v, 0) / (centroidSamples.length || 1);

    const pitchVariation = calculateStdDev(pitchSamples);
    const volumeVariation = calculateStdDev(volSamples);
    const jitter = calculateJitter(pitchSamples);
    const shimmer = calculateShimmer(volSamples);
    const pauseRatio = volSamples.length > 0 ? pauseFramesRef.current / volSamples.length : 0;

    return {
      duration: parseFloat(duration.toFixed(2)),
      averageVolume: parseFloat(avgVol.toFixed(4)),
      averagePitch: parseFloat(avgPitch.toFixed(2)),
      speed: parseFloat((avgZc * 1000).toFixed(2)),
      pitchVariation: parseFloat(pitchVariation.toFixed(2)),
      volumeVariation: parseFloat(volumeVariation.toFixed(4)),
      spectralCentroid: parseFloat(avgCentroid.toFixed(2)),
      jitter: parseFloat(jitter.toFixed(2)),
      shimmer: parseFloat((shimmer * 1000).toFixed(4)),
      pauseRatio: parseFloat(pauseRatio.toFixed(2)),
    };
  }, []);

  const cleanupAudioResources = useCallback(() => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    const stream = mediaStreamRef.current;
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    const audioCtx = audioCtxRef.current;
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtxRef.current = null;
    }
  }, []);

  const stopRecording = useCallback(async () => {
    if (!isRecording) return;

    cleanupAudioResources();

    const computed = computeFeatures();
    const newFeatures = [...questionFeatures, computed];
    setQuestionFeatures(newFeatures);

    setIsRecording(false);
    setIsAnswering(false);

    if (onImageCapture) {
      onImageCapture();
    }

    const capturedImageData = captureUserImage();

    if (computed && capturedImageData) {
      generateImageAsync(computed, capturedImageData, currentQuestionIndex);
    }

    setTimeout(() => {
      if (currentQuestionIndex < QUESTION_KEYS.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      } else {
        setCurrentQuestionIndex(QUESTION_KEYS.length);
        if (onComplete) {
          onComplete(newFeatures);
        }
      }
    }, 500);
  }, [
    isRecording,
    questionFeatures,
    currentQuestionIndex,
    onComplete,
    onImageCapture,
    cleanupAudioResources,
    computeFeatures,
    captureUserImage,
  ]);

  const generateImageAsync = useCallback(async (
    features: FeatureInfo,
    imageData: string,
    questionIndex: number
  ) => {
    setImageGenerating(prev => {
      const newState = [...prev];
      newState[questionIndex] = true;
      return newState;
    });

    try {
      const prompts = generatePrompts(features);

      const apiResponse = await fetch('/api/ai/sogni', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompts.prompt,
          count: 1,
          startImage: imageData,
          negativePrompt: prompts.negative,
          stylePrompt: prompts.style,
        }),
      });

      if (apiResponse.ok) {
        const data = await apiResponse.json();
        console.log('Generated image for question', questionIndex + 1, data);

        if (data.imageUrls && data.imageUrls.length > 0 && onArtGenerated) {
          onArtGenerated(data.imageUrls[0], questionIndex);
        }
      }
    } catch (error) {
      console.error('Error generating image:', error);
    } finally {
      setImageGenerating(prev => {
        const newState = [...prev];
        newState[questionIndex] = false;
        return newState;
      });
    }
  }, [onArtGenerated]);

  const drawWaveform = useCallback(() => {
    const analyserNode = analyserRef.current;
    const audioContext = audioCtxRef.current;
    const ctx = canvasRef.current?.getContext('2d');

    if (!analyserNode || !ctx || !audioContext) {
      animationRef.current = requestAnimationFrame(drawWaveform);
      return;
    }

    const bufferLength = analyserNode.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyserNode.getByteFrequencyData(dataArray);
    lastFrameDataRef.current = new Uint8Array(dataArray);

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const barWidth = (ctx.canvas.width / bufferLength) * 2.5;
    let x = 0;
    for (let i = 0; i < bufferLength; i++) {
      const barHeight = dataArray[i] / 2.5;
      const hue = 200 + (i / bufferLength) * 100;
      const saturation = 100;
      const lightness = barHeight > 0 ? 30 + (barHeight / 100) * 40 : 0;
      ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      ctx.fillRect(x, ctx.canvas.height - barHeight, barWidth, barHeight);
      x += barWidth + 1;
    }

    const timeDomainArray = new Float32Array(analyserNode.fftSize);
    analyserNode.getFloatTimeDomainData(timeDomainArray);

    let sumSq = 0;
    for (const v of timeDomainArray) sumSq += v * v;
    const rms = Math.sqrt(sumSq / timeDomainArray.length);
    volumeSamplesRef.current.push(rms);
    if (rms < PAUSE_THRESHOLD) pauseFramesRef.current += 1;

    let zc = 0;
    for (let i = 1; i < timeDomainArray.length; i++) {
      if (
        (timeDomainArray[i - 1] >= 0 && timeDomainArray[i] < 0) ||
        (timeDomainArray[i - 1] < 0 && timeDomainArray[i] >= 0)
      ) {
        zc++;
      }
    }
    zcSamplesRef.current.push(zc / timeDomainArray.length);

    const pitch = autoCorrelate(timeDomainArray, audioContext.sampleRate);
    if (pitch > MIN_PITCH && pitch < MAX_PITCH) {
      pitchSamplesRef.current.push(pitch);
    }

    const nyquist = audioContext.sampleRate / 2;
    let weightedSum = 0;
    let magnitudeSum = 0;
    for (let i = 0; i < bufferLength; i++) {
      const freq = (i * nyquist) / bufferLength;
      const magnitude = dataArray[i];
      weightedSum += freq * magnitude;
      magnitudeSum += magnitude;
    }
    const centroid = magnitudeSum > 0 ? weightedSum / magnitudeSum : 0;
    spectralCentroidSamplesRef.current.push(centroid);

    animationRef.current = requestAnimationFrame(drawWaveform);
  }, []);

  const startRecording = useCallback(async () => {
    if (isRecording) return;
    setIsAnswering(true);

    try {
      const hasMicrophone = await checkMicrophoneAvailability();
      if (!hasMicrophone) {
        throw new Error('No microphone found');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      sourceRef.current = source;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyserRef.current = analyser;
      source.connect(analyser);

      startTimeRef.current = performance.now();
      volumeSamplesRef.current = [];
      pitchSamplesRef.current = [];
      zcSamplesRef.current = [];
      spectralCentroidSamplesRef.current = [];
      pauseFramesRef.current = 0;

      setIsRecording(true);
      animationRef.current = requestAnimationFrame(drawWaveform);
    } catch (error) {
      console.error('Error starting recording:', error);
      setIsAnswering(false);
      setIsRecording(false);
    }
  }, [isRecording, checkMicrophoneAvailability, drawWaveform]);

  const handleAnswerClick = useCallback(() => {
    if (!isAnswering && !isRecording) {
      startRecording();
    }
  }, [isAnswering, isRecording, startRecording]);

  const handleViewResults = useCallback(() => {
    if (onViewResults) {
      onViewResults();
    }
  }, [onViewResults]);

  useEffect(() => {
    if (isRecording) {
      const timer = setTimeout(async () => {
        await stopRecording();
      }, RECORDING_DURATION_MS);
      return () => clearTimeout(timer);
    }
  }, [isRecording, stopRecording]);

  useEffect(() => {
    if (currentQuestionIndex >= QUESTION_KEYS.length) {
      const allGenerated = imageGenerating.every(generating => !generating);

      if (allGenerated && !finalArtGenerating && !finalArtGenerated && artImages.length > 0) {
        const lastArtImage = artImages[artImages.length - 1];
        if (lastArtImage) {
          generateFinalArtAsync(
            lastArtImage,
            onFinalArtGenerated,
            setFinalArtGenerating,
            onFinalArtGeneratingChange,
            setFinalArtGenerated
          );
        }
      }

      if (allGenerated && !finalArtGenerating) {
        setAllImagesGenerated(true);
      } else {
        setAllImagesGenerated(false);
      }
    }
  }, [
    imageGenerating,
    currentQuestionIndex,
    artImages,
    finalArtGenerating,
    finalArtGenerated,
    onFinalArtGenerated,
    onFinalArtGeneratingChange,
  ]);

  useEffect(() => {
    if (onImageGeneratingChange) {
      onImageGeneratingChange(imageGenerating);
    }
  }, [imageGenerating, onImageGeneratingChange]);

  useEffect(() => {
    if (currentQuestionIndex === 0) {
      setFinalArtGenerated(false);
      setFinalArtGenerating(false);
    }
  }, [currentQuestionIndex]);

  useEffect(() => {
    if (currentQuestionIndex < QUESTION_KEYS.length) {
      setTimeout(adjustQuestionFontSize, 100);
    }
  }, [currentQuestionIndex, adjustQuestionFontSize]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (isRecording) return;

    if (lastFrameDataRef.current) {
      const lastFrameData = lastFrameDataRef.current;
      let startTime: number | null = null;
      let animationFrameId: number;

      const fadeOutStep = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / FADE_OUT_DURATION_MS, 1);
        const easeOutProgress = 1 - Math.pow(1 - progress, 3);

        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const bufferLength = lastFrameData.length;
        const barWidth = (canvas.width / bufferLength) * 2.5;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const originalBarHeight = lastFrameData[i] / 2.5;
          const currentBarHeight = originalBarHeight * (1 - easeOutProgress);
          if (currentBarHeight < 1) continue;

          const hue = 200 + (i / bufferLength) * 100;
          const saturation = 100;
          const lightness = 30 + (currentBarHeight / 100) * 40;
          ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
          ctx.fillRect(x, canvas.height - currentBarHeight, barWidth, currentBarHeight);
          x += barWidth + 1;
        }

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(fadeOutStep);
        } else {
          lastFrameDataRef.current = null;
          ctx.fillStyle = '#000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      };

      animationFrameId = requestAnimationFrame(fadeOutStep);
      return () => cancelAnimationFrame(animationFrameId);
    } else {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }, [isRecording]);

  return (
    <div className="question-container">
      <div className="question-section">
        {currentQuestionIndex < QUESTION_KEYS.length && (
          <>
            <h2 className="question">
              {currentQuestionIndex + 1} / {QUESTION_KEYS.length}
            </h2>
            <p
              ref={questionTextRef}
              className="question-text"
              style={{ fontSize: `${questionFontSize}px` }}
            >
              {t(QUESTION_KEYS[currentQuestionIndex])}
            </p>
            <div className="recording-section">
              <div className="recording-container">
                <div className="waveform-container">
                  <canvas ref={canvasRef} width={400} height={60}></canvas>
                </div>
                {isRecording && (
                  <div className="countdown-container">
                    <div className="countdown-bar">
                      <div className="countdown-fill"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
        {currentQuestionIndex < QUESTION_KEYS.length ? (
          <button
            className={`answer-button ${isAnswering ? 'answering' : ''}`}
            onClick={handleAnswerClick}
            disabled={isAnswering || isRecording}
          >
            {isAnswering ? t('ui.answering') : t('ui.answer')}
          </button>
        ) : (
          <button
            className={`answer-button view-results-button ${!allImagesGenerated ? 'loading' : ''}`}
            onClick={allImagesGenerated ? handleViewResults : undefined}
            disabled={!allImagesGenerated}
          >
            {allImagesGenerated ? t('ui.view_results') : t('ui.analyzing')}
          </button>
        )}
      </div>
    </div>
  );
}
