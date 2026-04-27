import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music, Activity } from 'lucide-react';
import { TRACKS } from '../constants';
import { Track } from '../types';

export default function MusicPlayer({ 
  playing, 
  onTrackChange, 
  onPlayingChange,
  children
}: { 
  playing: boolean; 
  onTrackChange: (track: Track) => void;
  onPlayingChange: (isPlaying: boolean) => void;
  children: (props: any) => React.ReactNode;
}) {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    onTrackChange(currentTrack);
  }, [currentTrack, onTrackChange]);

  useEffect(() => {
    if (audioRef.current) {
      if (playing) {
        audioRef.current.play().catch(() => onPlayingChange(false));
      } else {
        audioRef.current.pause();
      }
    }
  }, [playing, currentTrackIndex, onPlayingChange]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
      setCurrentTime(audioRef.current.currentTime);
      setDuration(audioRef.current.duration);
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTrackEnd = () => {
    handleNext();
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
  };

  const handleNext = useCallback(() => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  }, []);

  return (
    <>
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
        onLoadedMetadata={() => audioRef.current && setDuration(audioRef.current.duration)}
      />
      {children({
        tracks: TRACKS,
        currentTrack,
        currentTrackIndex,
        playing,
        progress,
        currentTime,
        duration,
        formatTime,
        onTrackSelect: (index: number) => {
          setCurrentTrackIndex(index);
          onPlayingChange(true);
        },
        onPrev: handlePrev,
        onNext: handleNext,
        onTogglePlay: () => onPlayingChange(!playing)
      })}
    </>
  );
}

export function SidebarPlaylist({ tracks, currentTrackIndex, playing, onTrackSelect }: any) {
  return (
    <div className="flex flex-col h-full">
      <h2 className="text-xl font-display uppercase tracking-widest text-[#ff00ff] mb-6 border-b-2 border-[#00ffff] pb-2">DATA_STREAM</h2>
      <div className="space-y-4">
        {tracks.map((track: Track, index: number) => {
          const isActive = index === currentTrackIndex;
          return (
            <button
              key={track.id}
              onClick={() => onTrackSelect(index)}
              className={`w-full p-2 flex items-center gap-4 transition-none border-2 ${
                isActive 
                  ? 'bg-[#00ffff] border-[#00ffff] text-black shadow-[4px_4px_0_#ff00ff]' 
                  : 'bg-black border-[#444] text-[#888] hover:border-[#ff00ff] hover:text-[#ff00ff]'
              }`}
            >
              <div className={`w-10 h-10 bg-black border-2 border-current rounded-none flex items-center justify-center`}>
                {isActive && playing ? (
                  <div className="flex items-end gap-1 h-4">
                    <motion.div animate={{ height: [4, 12, 6] }} transition={{ repeat: Infinity, duration: 0.2 }} className="w-2 bg-current rounded-none" />
                    <motion.div animate={{ height: [8, 16, 10] }} transition={{ repeat: Infinity, duration: 0.15 }} className="w-2 bg-current rounded-none" />
                  </div>
                ) : (
                  <span className="text-lg font-bold font-mono">0{index + 1}</span>
                )}
              </div>
              <div className="text-left overflow-hidden">
                <p className={`text-xl font-mono truncate leading-tight uppercase`}>
                  {track.title}
                </p>
                <p className="text-sm uppercase tracking-tighter opacity-80">
                  {track.artist}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-auto">
        <div className="p-4 bg-black border-2 border-[#ff00ff] shadow-[4px_4px_0_#00ffff]">
          <p className="text-lg text-[#00ffff] uppercase mb-2 font-bold font-display">SYS_LOAD</p>
          <div className="flex justify-between items-center mb-1">
            <span className="text-md text-[#ff00ff] uppercase tracking-widest">MEM_ALLOC</span>
            <span className="text-md text-white tracking-widest font-bold glitch-anim">OVERRIDE</span>
          </div>
          <div className="w-full bg-[#333] h-2 rounded-none overflow-hidden border border-[#00ffff]">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: '85%' }}
              className="bg-[#ff00ff] h-full" 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlayerControls({ 
  track, 
  playing, 
  progress, 
  currentTime, 
  duration, 
  formatTime,
  onPrev,
  onNext,
  onTogglePlay 
}: any) {
  return (
    <div className="flex items-center justify-between w-full h-full px-8">
      {/* Track Info */}
      <div className="flex items-center gap-4 w-80">
        <div className="w-16 h-16 bg-black rounded-none overflow-hidden relative border-2 border-[#00ffff] shadow-[4px_4px_0_#ff00ff]">
           <img src={track.coverUrl} className="w-full h-full object-cover opacity-50 contrast-150 grayscale mix-blend-screen" alt="" />
           <div className="absolute inset-0 flex items-center justify-center">
             <Activity className="w-6 h-6 text-[#00ffff]" />
           </div>
        </div>
        <div>
          <p className="text-xl font-mono leading-none text-white uppercase mb-1">{track.title}</p>
          <p className="text-lg text-[#00ffff] font-mono">
            {formatTime(currentTime)} <span className="text-[#ff00ff]">/</span> {formatTime(duration)}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-8">
          <button onClick={onPrev} className="p-2 border-2 border-transparent hover:border-[#00ffff] hover:text-[#00ffff] transition-none bg-black">
            <SkipBack className="w-6 h-6 fill-current" />
          </button>
          <button 
            onClick={onTogglePlay}
            className="w-16 h-16 bg-[#ff00ff] border-2 border-white rounded-none flex items-center justify-center text-white active:translate-y-1 active:translate-x-1 shadow-[4px_4px_0_#00ffff]"
          >
            {playing ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-2" />}
          </button>
          <button onClick={onNext} className="p-2 border-2 border-transparent hover:border-[#00ffff] hover:text-[#00ffff] transition-none bg-black">
            <SkipForward className="w-6 h-6 fill-current" />
          </button>
        </div>
        <div className="w-[500px] relative">
          <div className="w-full h-4 bg-black border-2 border-[#444] rounded-none overflow-hidden relative">
            <motion.div 
              animate={{ width: `${progress}%` }}
              className="bg-[#00ffff] h-full" 
            />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPgo8cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSI0IiBmaWxsPSIjMDAwMDAwIiBvcGFjaXR5PSIwLjUiPjwvcmVjdD4KPC9zdmc+')] opacity-50" />
          </div>
        </div>
      </div>

      {/* Volume / Extra */}
      <div className="flex items-center justify-end gap-6 w-80">
         <div className="flex gap-2">
           {[1, 2, 3, 4, 5].map((i) => (
             <div key={i} className={`w-3 h-6 border ${i <= 3 ? 'bg-[#ff00ff] border-[#ff00ff]' : 'bg-black border-[#444]'}`} />
           ))}
         </div>
         <div className="px-3 py-2 bg-black border-2 border-[#00ffff] text-sm uppercase text-[#00ffff] font-mono shadow-[2px_2px_0_#ff00ff]">
           VOL 60%
         </div>
      </div>
    </div>
  );
}
