"use client";

import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="sponsor-logos">
          <div className="sponsor-logo">
            <img 
              src="/logo/futuracanvas_logo.jpeg" 
              alt="FuturaCanvas Logo" 
              className="logo-image"
            />
          </div>
          <div className="sponsor-logo">
            <img 
              src="/logo/bluenode_logo.png" 
              alt="BlueNode Logo" 
              className="logo-image"
            />
          </div>
          <div className="sponsor-logo">
            <img 
              src="/logo/sogniai_logo.png" 
              alt="SogniAI Logo" 
              className="logo-image"
            />
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;