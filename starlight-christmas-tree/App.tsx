import React, { useState, useRef, useEffect } from 'react';
import { TreeCanvas } from './components/TreeCanvas';
import { PhotoCard } from './components/PhotoCard';
import { Point, Photo } from './types';
import { Hand } from 'lucide-react';

// =========================================================================
// 步骤 1: 自动导入 images 文件夹中所有的图片
// =========================================================================
import photo1 from './images/image1.jpg';
import photo5 from './images/image5.png';
import photo6 from './images/image6.jpg';
import photo7 from './images/image7.jpg';
import photo8 from './images/image8.png';
import photo9 from './images/image9.png';
import photo10 from './images/image10.jpg';
import photo11 from './images/image11.JPG';
import photo12 from './images/image12.JPG';
import photo13 from './images/image13.JPG';
import photo14 from './images/image14.JPG';
import photo15 from './images/image15.JPG';
import photo16 from './images/image16.JPG';
import photo17 from './images/image17.JPG';
import photo18 from './images/image18.JPG';
import photo19 from './images/image19.JPG';
import photo20 from './images/image20.JPG';
import photo21 from './images/image21.JPG';
import photo22 from './images/image22.JPG';
import photo23 from './images/image23.JPG';


const App: React.FC = () => {
  const [isInteracting, setIsInteracting] = useState(false);
  const [touchPos, setTouchPos] = useState<Point | null>(null);
  const [revealedPhoto, setRevealedPhoto] = useState<Photo | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);
  
  // =========================================================================
  // 步骤 2: 将所有导入的照片放入一个数组中
  // =========================================================================
  const userPhotos = [
    photo1,
    photo5,
    photo6,
    photo7,
    photo8,
    photo9,
    photo10,
    photo11,
    photo12,
    photo13,
    photo14,
    photo15,
    photo16,
    photo17,
    photo18,
    photo19,
    photo20,
    photo21,
    photo22,
    photo23
  ]; 
  
  // Track long press
  const holdTimerRef = useRef<number | null>(null);
  const isHoldRef = useRef(false);

  const handleStart = (clientX: number, clientY: number) => {
    isHoldRef.current = false;
    setTouchPos({ x: clientX, y: clientY });
    
    if (revealedPhoto) {
        setRevealedPhoto(null);
        return; 
    }

    holdTimerRef.current = window.setTimeout(() => {
      setIsInteracting(true);
      setShowInstructions(false);
      isHoldRef.current = true;
    }, 150);
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (isHoldRef.current) {
        setTouchPos({ x: clientX, y: clientY });
    }
  };

  const handleEnd = () => {
    if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current);
    }

    if (isInteracting) {
        setIsInteracting(false);
        setTouchPos(null);
        
        if (userPhotos.length > 0) {
            const randomPhotoUrl = userPhotos[Math.floor(Math.random() * userPhotos.length)];
            const randomRotation = (Math.random() - 0.5) * 15; 
            
            setTimeout(() => {
                setRevealedPhoto({
                    id: Date.now(),
                    url: randomPhotoUrl,
                    rotation: randomRotation
                });
            }, 600);
        }
    }
    
    isHoldRef.current = false;
  };

  // Input Listeners
  const onMouseDown = (e: React.MouseEvent) => handleStart(e.clientX, e.clientY);
  const onMouseMove = (e: React.MouseEvent) => handleMove(e.clientX, e.clientY);
  const onMouseUp = () => handleEnd();

  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleStart(touch.clientX, touch.clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleMove(touch.clientX, touch.clientY);
  };

  const onTouchEnd = () => handleEnd();

  return (
    <div 
      className="relative w-full h-screen bg-[#050505] overflow-hidden select-none"
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#020b14] via-[#051614] to-[#010502] pointer-events-none" />

        {/* Canvas */}
        <TreeCanvas 
            isInteracting={isInteracting} 
            touchPos={touchPos} 
        />
        
        {/* Overlay Instructions */}
        <div 
            className={`absolute top-0 left-0 right-0 p-12 flex flex-col items-center justify-center transition-opacity duration-1000 pointer-events-none ${showInstructions && !revealedPhoto ? 'opacity-100' : 'opacity-0'}`}
            style={{ top: '20%' }}
        >
            <div className="flex flex-col items-center space-y-4 animate-pulse">
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md border border-white/20">
                     <Hand className="text-white/80 w-8 h-8" />
                </div>
                <p className="text-white/70 font-light tracking-[0.2em] text-sm text-center">
                    HOLD TO UNWRAP MAGIC
                </p>
            </div>
        </div>

        {/* Title */}
        <div className={`absolute bottom-8 left-0 right-0 text-center pointer-events-none transition-opacity duration-500 ${isInteracting ? 'opacity-30' : 'opacity-100'}`}>
            <h1 className="text-2xl md:text-3xl font-serif text-white/90 tracking-widest drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
                Starlight Tree
            </h1>
            <p className="text-xs text-white/40 mt-2 uppercase tracking-widest">
                Interactive Holiday Experience
            </p>
        </div>

        {/* Revealed Photo */}
        <PhotoCard 
            photo={revealedPhoto} 
            onClose={() => setRevealedPhoto(null)} 
        />
    </div>
  );
};

export default App;