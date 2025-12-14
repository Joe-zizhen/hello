import React, { useEffect, useState } from 'react';
import { Photo } from '../types';

interface PhotoCardProps {
  photo: Photo | null;
  onClose: () => void;
}

export const PhotoCard: React.FC<PhotoCardProps> = ({ photo, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (photo) {
      // Small delay to allow enter animation
      const timer = setTimeout(() => setIsVisible(true), 50);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [photo]);

  if (!photo) return null;

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center p-8 pointer-events-none transition-all duration-500 ease-out ${isVisible ? 'opacity-100 backdrop-blur-sm bg-black/40' : 'opacity-0'}`}
    >
      <div 
        className={`relative bg-white p-2 pb-8 shadow-2xl transform transition-all duration-700 cubic-bezier(0.34, 1.56, 0.64, 1) ${isVisible ? 'scale-100 translate-y-0 rotate-0' : 'scale-0 translate-y-20 rotate-12'}`}
        style={{ 
          transform: isVisible ? `rotate(${photo.rotation}deg)` : `scale(0.2) translate(0, 100px)`,
          maxWidth: '85vw',
          maxHeight: '70vh'
        }}
      >
        <img 
          src={photo.url} 
          alt="Memory" 
          className="w-full h-auto rounded-sm object-cover max-h-[60vh] border border-gray-100"
          style={{ minWidth: '200px' }}
        />
        <div className="absolute bottom-2 left-0 right-0 text-center font-serif text-gray-500 text-xs tracking-widest uppercase">
          Merry Christmas
        </div>

        {/* Close Button Interaction Layer (Needs pointer-events-auto) */}
        <div className="absolute -top-4 -right-4 pointer-events-auto">
          <button 
            onClick={onClose}
            className="bg-white text-black rounded-full w-8 h-8 flex items-center justify-center shadow-lg font-bold border border-gray-200 active:scale-90 transition-transform"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};
