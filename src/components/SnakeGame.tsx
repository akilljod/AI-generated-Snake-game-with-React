import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, RotateCcw, Play } from 'lucide-react';
import { Direction, Point } from '../types';
import { GRID_SIZE, INITIAL_SNAKE, INITIAL_DIRECTION, GAME_SPEED } from '../constants';

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>(INITIAL_DIRECTION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food is on snake body
      const isOnSnake = currentSnake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood(INITIAL_SNAKE));
    setIsGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction !== 'DOWN') setDirection('UP');
          break;
        case 'ArrowDown':
          if (direction !== 'UP') setDirection('DOWN');
          break;
        case 'ArrowLeft':
          if (direction !== 'RIGHT') setDirection('LEFT');
          break;
        case 'ArrowRight':
          if (direction !== 'LEFT') setDirection('RIGHT');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction]);

  useEffect(() => {
    if (isGameOver || isPaused) return;

    const moveSnake = () => {
      const head = { ...snake[0] };

      switch (direction) {
        case 'UP': head.y -= 1; break;
        case 'DOWN': head.y += 1; break;
        case 'LEFT': head.x -= 1; break;
        case 'RIGHT': head.x += 1; break;
      }

      // Check collisions
      if (
        head.x < 0 || head.x >= GRID_SIZE ||
        head.y < 0 || head.y >= GRID_SIZE ||
        snake.some((segment) => segment.x === head.x && segment.y === head.y)
      ) {
        setIsGameOver(true);
        if (score > highScore) setHighScore(score);
        return;
      }

      const newSnake = [head, ...snake];

      // Check food
      if (head.x === food.x && head.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood(newSnake));
      } else {
        newSnake.pop();
      }

      setSnake(newSnake);
    };

    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [snake, direction, food, isGameOver, isPaused, score, highScore, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cellSize = canvas.width / GRID_SIZE;

    // Clear background
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw snake
    snake.forEach((segment, index) => {
      const isHead = index === 0;
      ctx.fillStyle = isHead ? '#ff00ff' : '#00ffff';
      
      const x = segment.x * cellSize;
      const y = segment.y * cellSize;
      
      ctx.fillRect(x, y, cellSize, cellSize);
    });

    // Draw food
    ctx.fillStyle = '#fff';
    const foodX = food.x * cellSize;
    const foodY = food.y * cellSize;
    ctx.fillRect(foodX, foodY, cellSize, cellSize);

  }, [snake, food]);

  return (
    <div className="relative">
      <div className="relative aspect-square w-full max-w-[500px] bg-black border-4 border-[#00ffff] shadow-[10px_10px_0_#ff00ff] box-content mx-auto mb-4">
        {/* Grid Pattern Overlay */}
        <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'linear-gradient(#ff00ff 1px, transparent 1px), linear-gradient(90deg, #ff00ff 1px, transparent 1px)', backgroundSize: '25px 25px' }}></div>
        
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="block relative z-1"
        />

        <AnimatePresence>
          {(isGameOver || isPaused) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-8 text-center border-4 border-[#00ffff] m-4"
            >
              {isGameOver ? (
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center font-mono">
                    <p className="text-xl uppercase text-[#ff00ff] bg-black px-2 inline-block font-display border-2 border-[#ff00ff] mb-4 text-glitch" data-text="FATAL ERROR">FATAL ERROR</p>
                    <p className="text-3xl font-display text-white mb-4">CRASH DETECTED</p>
                    <p className="text-lg text-[#00ffff] mb-6 uppercase">DATA CORRUPTED: {score}</p>
                  </div>
                  <button
                    onClick={resetGame}
                    className="px-8 py-4 bg-[#ff00ff] text-black font-display uppercase text-xl border-2 border-white hover:bg-[#00ffff] hover:text-black active:translate-y-1 active:translate-x-1 transition-none shadow-[6px_6px_0_white]"
                  >
                    REBOOT SYS
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ scale: 0.9, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <p className="text-xl uppercase text-[#00ffff] mb-4 bg-black px-2 inline-block border-2 border-[#00ffff] font-display text-glitch" data-text="STANDBY">STANDBY</p>
                    <p className="text-4xl font-display text-white mb-6">INIT SLITHER</p>
                  </div>
                  <button
                    onClick={() => setIsPaused(false)}
                    className="px-10 py-4 bg-[#00ffff] text-black font-display text-xl uppercase border-2 border-white hover:bg-[#ff00ff] active:translate-y-1 active:translate-x-1 transition-none shadow-[6px_6px_0_white]"
                  >
                    EXECUTE
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
