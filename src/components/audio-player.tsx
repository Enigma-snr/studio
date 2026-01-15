'use client';

import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from './ui/button';

interface AudioPlayerProps {
  src: string;
  onClose: () => void;
}

export function AudioPlayer({ src, onClose }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    audioRef.current?.play();
  }, [src]);

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-card/80 backdrop-blur-lg border border-white/10 p-4 rounded-lg shadow-2xl flex items-center gap-4 w-full max-w-sm animate-fade-in-up">
      <audio ref={audioRef} controls src={src} className="w-full">
        Your browser does not support the audio element.
      </audio>
      <Button variant="ghost" size="icon" onClick={onClose} className="shrink-0">
        <X className="h-5 w-5" />
      </Button>
    </div>
  );
}
