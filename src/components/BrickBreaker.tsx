import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play } from 'lucide-react';

const CANVAS_WIDTH = 500;
const CANVAS_HEIGHT = 500;
const PADDLE_WIDTH = 80;
const PADDLE_HEIGHT = 10;
const BALL_RADIUS = 6;
const BRICK_ROWS = 5;
const BRICK_COLS = 7;
const BRICK_HEIGHT = 20;
const BRICK_GAP = 10;

interface Brick {
  x: number;
  y: number;
  active: boolean;
  color: string;
}

export default function BrickBreaker() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  // Game State Refs (to avoid Rerenders during animation loop)
  const gameState = useRef({
    paddleX: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
    ballX: CANVAS_WIDTH / 2,
    ballY: CANVAS_HEIGHT - 30,
    dx: 4,
    dy: -4,
    bricks: [] as Brick[],
  });

  const initBricks = useCallback(() => {
    const colors = ['#ff00ff', '#00ffff', '#fff', '#ff00ff', '#00ffff'];
    const bricks: Brick[] = [];
    const brickWidth = (CANVAS_WIDTH - (BRICK_COLS + 1) * BRICK_GAP) / BRICK_COLS;
    
    for (let r = 0; r < BRICK_ROWS; r++) {
      for (let c = 0; c < BRICK_COLS; c++) {
        bricks.push({
          x: c * (brickWidth + BRICK_GAP) + BRICK_GAP,
          y: r * (BRICK_HEIGHT + BRICK_GAP) + 60,
          active: true,
          color: colors[r % colors.length],
        });
      }
    }
    return bricks;
  }, []);

  const resetGame = () => {
    gameState.current = {
      paddleX: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
      ballX: CANVAS_WIDTH / 2,
      ballY: CANVAS_HEIGHT - 30,
      dx: 4,
      dy: -4,
      bricks: initBricks(),
    };
    setScore(0);
    setIsGameOver(false);
    setIsPlaying(true);
  };

  useEffect(() => {
    gameState.current.bricks = initBricks();
  }, [initBricks]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const rect = canvasRef.current.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      gameState.current.paddleX = Math.max(0, Math.min(CANVAS_WIDTH - PADDLE_WIDTH, relativeX - PADDLE_WIDTH / 2));
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const state = gameState.current;
      
      // Clear
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      // Draw Bricks
      state.bricks.forEach(brick => {
        if (!brick.active) return;
        const brickWidth = (CANVAS_WIDTH - (BRICK_COLS + 1) * BRICK_GAP) / BRICK_COLS;
        
        ctx.fillStyle = brick.color;
        ctx.fillRect(brick.x, brick.y, brickWidth, BRICK_HEIGHT);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(brick.x, brick.y, brickWidth, BRICK_HEIGHT);
      });

      // Draw Paddle
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(state.paddleX, CANVAS_HEIGHT - PADDLE_HEIGHT - 10, PADDLE_WIDTH, PADDLE_HEIGHT);

      // Draw Ball
      ctx.fillStyle = '#ff00ff';
      ctx.beginPath();
      ctx.arc(state.ballX, state.ballY, BALL_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      // Ball Physics
      state.ballX += state.dx;
      state.ballY += state.dy;

      // Wall Collisions
      if (state.ballX + state.dx > CANVAS_WIDTH - BALL_RADIUS || state.ballX + state.dx < BALL_RADIUS) {
        state.dx = -state.dx;
      }
      if (state.ballY + state.dy < BALL_RADIUS) {
        state.dy = -state.dy;
      } else if (state.ballY + state.dy > CANVAS_HEIGHT - BALL_RADIUS - 5) {
        // Paddle Collision
        if (state.ballX > state.paddleX && state.ballX < state.paddleX + PADDLE_WIDTH) {
          state.dy = -state.dy;
          // Add some angle based on where it hit the paddle
          const hitPos = (state.ballX - (state.paddleX + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2);
          state.dx = hitPos * 5;
        } else {
          setIsGameOver(true);
          setIsPlaying(false);
          setHighScore(prev => Math.max(prev, score));
        }
      }

      // Brick Collisions
      const brickWidth = (CANVAS_WIDTH - (BRICK_COLS + 1) * BRICK_GAP) / BRICK_COLS;
      state.bricks.forEach(brick => {
        if (!brick.active) return;
        if (
          state.ballX > brick.x && 
          state.ballX < brick.x + brickWidth && 
          state.ballY > brick.y && 
          state.ballY < brick.y + BRICK_HEIGHT
        ) {
          state.dy = -state.dy;
          brick.active = false;
          setScore(s => s + 50);
        }
      });

      // Win Condition
      if (state.bricks.every(b => !b.active)) {
        setIsGameOver(true);
        setIsPlaying(false);
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [isPlaying, isGameOver, score]);

  return (
    <div className="relative">
      <div className="relative aspect-square w-full max-w-[500px] bg-black border-4 border-[#ff00ff] shadow-[10px_10px_0_#00ffff] box-content mx-auto mb-4">
        <div className="absolute inset-0 pointer-events-none opacity-30" style={{ backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)', backgroundSize: '50px 50px' }}></div>
        
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="block relative z-1 cursor-none"
        />

        <AnimatePresence>
          {(!isPlaying || isGameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-8 text-center border-4 border-[#ff00ff] m-4"
            >
              {isGameOver ? (
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <p className="text-xl uppercase text-[#00ffff] bg-black px-2 inline-block border-2 border-[#00ffff] mb-4 font-display text-glitch" data-text="ALERT">ALERT</p>
                    <p className="text-3xl font-display text-white mb-4">
                      {gameState.current.bricks.every(b => !b.active) ? 'DATA CLEARED' : 'PROCESS KILLED'}
                    </p>
                    <p className="text-lg text-[#ff00ff] mb-6 uppercase">LINES: {score}</p>
                  </div>
                  <button
                    onClick={resetGame}
                    className="px-8 py-4 bg-[#00ffff] text-black font-display uppercase border-2 border-white hover:bg-[#ff00ff] hover:text-white active:translate-y-1 active:translate-x-1 transition-none shadow-[6px_6px_0_white]"
                  >
                    RESTART_PRC
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <p className="text-xl uppercase text-[#ff00ff] bg-black px-2 inline-block border-2 border-[#ff00ff] mb-4 font-display text-glitch" data-text="MOD_BRK">MOD_BRK</p>
                    <p className="text-3xl font-display text-white mb-6">DEFENCE GRID</p>
                    <p className="text-md text-[#00ffff] mb-8 max-w-xs mx-auto uppercase border border-[#00ffff] p-2 bg-black/50">
                       INPUT: MOUSE_X
                       <br/>OBJECTIVE: DESTROY WALL
                    </p>
                  </div>
                  <button
                    onClick={resetGame}
                    className="px-10 py-4 bg-[#ff00ff] text-white font-display text-xl uppercase border-2 border-white hover:bg-[#00ffff] hover:text-black active:translate-y-1 active:translate-x-1 transition-none shadow-[6px_6px_0_white]"
                  >
                    LOAD_SYS
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between px-2">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-1">Score Matrix</span>
          <span className="text-xl font-mono text-white font-bold leading-none">{score.toString().padStart(6, '0')}</span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[9px] uppercase tracking-[0.2em] text-gray-500 font-bold mb-1">Top Score</span>
          <span className="text-xl font-mono text-[#00f3ff] font-bold leading-none italic">{highScore.toString().padStart(6, '0')}</span>
        </div>
      </div>
    </div>
  );
}
