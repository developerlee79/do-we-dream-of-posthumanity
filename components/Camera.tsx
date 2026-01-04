"use client";

import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

interface CameraProps {
  capturedImages: string[];
  artImages: string[];
  imageGenerating: boolean[];
  finalArtGenerating?: boolean;
}

export interface CameraRef {
  captureImage: () => string | null;
}

const Camera = forwardRef<CameraRef, CameraProps>(({ capturedImages, artImages, imageGenerating, finalArtGenerating = false }, ref) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  const captureImage = (): string | null => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        return canvas.toDataURL('image/png');
      }
    }
    return null;
  };

  useImperativeHandle(ref, () => ({
    captureImage
  }));

  useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 }
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return (
    <div className="camera-container">
      <div className="video-wrapper">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          className="camera-video"
          style={{ 
            pointerEvents: 'none',
            outline: 'none',
            border: 'none'
          }}
        />
        
        {finalArtGenerating && (
          <div className="final-art-loading-overlay">
            <div className="final-art-loading-content">
              <div className="final-art-loading-spinner"></div>
              <p className="final-art-loading-text">G E N E R A T I N G...</p>
            </div>
          </div>
        )}
        
        <div className="capture-overlay">
          {Array.from({ length: 5 }, (_, index) => {
            const hasImage = artImages[index];
            const isGenerating = imageGenerating[index];
            const shouldShow = hasImage || isGenerating;
            
            return (
              <div 
                key={index} 
                className={`capture-frame capture-frame-${index + 1} ${shouldShow ? 'show' : ''}`}
              >
                {hasImage ? (
                  <>
                    <img src={artImages[index]} alt="" className="capture-image" />
                    <div className="capture-glow"></div>
                  </>
                ) : isGenerating ? (
                  <div className="loading-placeholder">
                    <div className="loading-spinner"></div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

Camera.displayName = 'Camera';

export default Camera;
