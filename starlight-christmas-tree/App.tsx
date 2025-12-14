import React, { useState, useRef, useEffect } from 'react';
import { TreeCanvas } from './components/TreeCanvas';
import { PhotoCard } from './components/PhotoCard';
import { Point, Photo } from './types';
import { Upload, Hand, ImagePlus } from 'lucide-react';

const App: React.FC = () => {
  const [isInteracting, setIsInteracting] = useState(false);
  const [touchPos, setTouchPos] = useState<Point | null>(null);
  const [revealedPhoto, setRevealedPhoto] = useState<Photo | null>(null);
  const [showInstructions, setShowInstructions] = useState(true);
  
  // Photo State
  const [userPhotos, setUserPhotos] = useState<string[]>([]);
  
  // Track long press
  const holdTimerRef = useRef<number | null>(null);
  const isHoldRef = useRef(false);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        
        // Trigger photo reveal ONLY if user has uploaded photos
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

  // Image Upload Handlers
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
        const newPhotos: string[] = [];
        Array.from(files).forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                if (e.target?.result) {
                    newPhotos.push(e.target.result as string);
                    // Update state when last file is processed
                    if (newPhotos.length === files.length) {
                        setUserPhotos(prev => [...prev, ...newPhotos]);
                    }
                }
            };
            reader.readAsDataURL(file as Blob);
        });
    }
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

        {/* Upload Button (Top Right) - pointer-events-auto allows clicking through overlay */}
        <div className="absolute top-6 right-6 z-20 pointer-events-auto">
            <input 
                type="file" 
                ref={fileInputRef}
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
            />
            <button 
                onClick={handleUploadClick}
                className="bg-white/10 backdrop-blur-md border border-white/20 text-white/80 p-3 rounded-full hover:bg-white/20 transition-all active:scale-95 flex items-center gap-2"
                title="Upload Photos"
            >
                <ImagePlus className="w-5 h-5" />
                <span className="text-xs font-medium uppercase tracking-wider hidden md:inline">Upload Memories</span>
            </button>
        </div>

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
                {userPhotos.length === 0 && (
                    <p className="text-white/40 text-xs mt-2">
                        (Upload photos first to see them appear)
                    </p>
                )}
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