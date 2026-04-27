import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SnakeGame from './components/SnakeGame';
import BrickBreaker from './components/BrickBreaker';
import MusicPlayer, { SidebarPlaylist, PlayerControls } from './components/MusicPlayer';
import { Track } from './types';

export default function App() {
  const [activeGame, setActiveGame] = useState<'SLITHER' | 'BREAKER'>('SLITHER');
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);

  const handleTrackChange = useCallback((track: Track) => {
    setActiveTrack(track);
  }, []);

  const handlePlayingChange = useCallback((playing: boolean) => {
    setIsPlaying(playing);
  }, []);

  return (
    <div className="w-full h-screen bg-[#050505] text-white flex flex-col overflow-hidden font-sans relative crt-overlay crt-flicker">
      <div className="noise-overlay" />
      <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[10%] bg-[#00ffff] blur-[80px] origin-center -rotate-12 mix-blend-color-dodge" />
        <div className="absolute bottom-[20%] left-[-10%] w-[50%] h-[10%] bg-[#ff00ff] blur-[80px] origin-center rotate-6 mix-blend-color-dodge" />
      </div>

      <MusicPlayer 
        playing={isPlaying} 
        onTrackChange={handleTrackChange} 
        onPlayingChange={handlePlayingChange}
      >
        {({ tracks, currentTrackIndex, currentTrack, progress, currentTime, duration, formatTime, onTrackSelect, onPrev, onNext, onTogglePlay }) => (
          <>
            <header className="h-20 border-b-4 border-[#ff00ff] flex items-center justify-between px-8 bg-[#0a0a0a] relative z-10 box-border">
              <div className="flex items-center gap-4 border-l-4 border-r-4 border-[#00ffff] px-4 py-2">
                <div className="w-6 h-6 bg-[#00ffff] rounded-none shadow-[0_0_20px_rgba(0,255,255,0.8)] animate-pulse"></div>
                <h1 
                  data-text="NEON PULSE ARCADE"
                  className="text-2xl md:text-3xl font-display uppercase italic text-white text-glitch"
                >
                  NEON PULSE ARCADE
                </h1>
              </div>
              <div className="flex items-center gap-12">
                <div className="flex flex-col items-end border-r-2 border-[#ff00ff] pr-4">
                  <span className="text-[12px] uppercase tracking-widest text-[#ff00ff] font-bold">/// SYS_STAT</span>
                  <span className="text-2xl font-mono text-[#00ffff] uppercase font-black tracking-tighter">SYNC_LOCKED</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[12px] uppercase tracking-widest text-[#00ffff] font-bold">AI_NODE</span>
                  <span className="text-2xl font-mono text-[#ff00ff] uppercase font-black tracking-tighter italic">V-2.0</span>
                </div>
              </div>
            </header>

            <main className="flex-1 flex overflow-hidden relative z-10">
              <aside className="w-80 border-r-4 border-[#00ffff] bg-[#000] p-6 flex flex-col uppercase font-mono">
                <SidebarPlaylist 
                  tracks={tracks} 
                  currentTrackIndex={currentTrackIndex} 
                  playing={isPlaying}
                  onTrackSelect={onTrackSelect}
                />
              </aside>

              <section className="flex-1 bg-transparent flex flex-col items-center justify-center relative overflow-hidden">
                {/* Game Selector Tabs */}
                <div className="absolute top-8 flex gap-4 z-20">
                  <button 
                    onClick={() => setActiveGame('SLITHER')}
                    className={`px-6 py-2 text-sm font-display uppercase tracking-widest transition-none border-2 ${
                      activeGame === 'SLITHER' 
                        ? 'bg-[#00ffff] text-black border-[#00ffff] shadow-[4px_4px_0_#ff00ff]' 
                        : 'bg-black text-[#00ffff] border-[#00ffff] hover:bg-[#111]'
                    }`}
                  >
                    Slither.exe
                  </button>
                  <button 
                    onClick={() => setActiveGame('BREAKER')}
                    className={`px-6 py-2 text-sm font-display uppercase tracking-widest transition-none border-2 ${
                      activeGame === 'BREAKER' 
                        ? 'bg-[#ff00ff] text-white border-[#ff00ff] shadow-[4px_4px_0_#00ffff]' 
                        : 'bg-black text-[#ff00ff] border-[#ff00ff] hover:bg-[#111]'
                    }`}
                  >
                    Breaker.io
                  </button>
                </div>

                <div 
                  data-text="SYS_ERR"
                  className="absolute top-12 left-12 text-[#ff00ff] text-[8vw] font-display uppercase pointer-events-none select-none leading-none tracking-tighter italic opacity-20 text-glitch"
                >
                  SYS_ERR
                </div>
                <div 
                  data-text="0xDEAD"
                  className="absolute bottom-12 right-12 text-[#00ffff] text-[8vw] font-display uppercase pointer-events-none select-none leading-none tracking-tighter italic opacity-20 text-glitch"
                >
                  0xDEAD
                </div>
                
                <div className="relative z-10 transition-all duration-500 transform scale-110">
                  <AnimatePresence mode="wait">
                    {activeGame === 'SLITHER' ? (
                      <motion.div
                        key="slither"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                      >
                        <SnakeGame />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="breaker"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                      >
                        <BrickBreaker />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black to-transparent pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent pointer-events-none" />
              </section>
            </main>

            <footer className="h-28 bg-[#000] border-t-4 border-[#00ffff] relative z-20 font-mono">
              <PlayerControls 
                track={currentTrack}
                playing={isPlaying}
                progress={progress}
                currentTime={currentTime}
                duration={duration}
                formatTime={formatTime}
                onPrev={onPrev}
                onNext={onNext}
                onTogglePlay={onTogglePlay}
              />
            </footer>
          </>
        )}
      </MusicPlayer>
    </div>
  );
}
