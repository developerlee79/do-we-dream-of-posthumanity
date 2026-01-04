"use client";

import React, { useState, useEffect, useRef } from 'react';

export default function ArtGallery() {
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (hasFetched.current) return;
    
    const fetchImages = async () => {
      if (loading) return;
      
      setLoading(true);
      hasFetched.current = true;
      
      try {
        console.log('Fetching images from gallery API...');
        const response = await fetch('/api/gallery');
        if (!response.ok) {
          throw new Error(`Failed to fetch images: ${response.status}`);
        }
        const data = await response.json();
        const newImageUrls: string[] = data.imageUrls || [];

        setImages(newImageUrls);
        console.log('Images fetched successfully:', newImageUrls.length);
      } catch (error) {
        console.error('Gallery fetch error:', error);
        hasFetched.current = false;
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [loading]);

  const gridStyle = {
    '--grid-cols': Math.ceil(Math.sqrt(images.length)),
  } as React.CSSProperties;

  return (
    <div className="futura-scope">
      <div className="gallery-container">
        {loading ? (
          <div className="gallery-empty">
            <p>Loading images...</p>
          </div>
        ) : images.length === 0 ? (
          <div className="gallery-empty">
            <p>No images found in gallery</p>
          </div>
        ) : (
          <div className="gallery-grid" style={gridStyle}>
          {images.map((url, index) => {
            return (
              <div key={url} className="gallery-item">
                <img 
                  src={url} 
                  alt={`Gallery art ${index + 1}`}
                  onError={(e) => {
                    console.error('Image failed to load:', url);
                  }}
                />
              </div>
            );
          })}
          </div>
        )}
      </div>
    </div>
  );
}


