import React, { useRef, useEffect, useState, useCallback } from 'react';
import { generateMaze } from '../utils/mazeGenerator';
import { defaultQuestions } from '../data';
import {
  FaArrowLeft,
  FaArrowUp,
  FaArrowRight,
  FaArrowDown,
  FaExclamationTriangle,
  FaUserAstronaut
} from 'react-icons/fa';

const GameCanvas = ({ config, onExit }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [grid, setGrid] = useState([]);
  const [cols, setCols] = useState(20);
  const [size, setSize] = useState(20);
  const [players, setPlayers] = useState([]);
  const [turn, setTurn] = useState(0);
  const [quiz, setQuiz] = useState({ active: false, data: null, pendingMove: null });
  const [qPool, setQPool] = useState([]);

  useEffect(() => {
    let c = 20, r = 20;
    if (config.diff === 'medium') { c = 25; r = 25; }
    if (config.diff === 'hard') { c = 40; r = 40; }
    if (config.diff === 'very hard') { c = 60; r = 60; }
    setCols(c);

    const newGrid = generateMaze(c, r);
    setGrid(newGrid);

    const p = [{ x: 0, y: 0, color: '#f87171', name: 'Player 1' }];
    if (config.mode === 'multi') {
      p.push({ x: 0, y: 0, color: '#60a5fa', name: 'Player 2' });
    }
    setPlayers(p);

    const questions = config.source === 'custom' ? config.questions : defaultQuestions;
    setQPool([...questions]);
  }, [config]);

  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !containerRef.current || cols === 0) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      const maxWidth = w - 40;
      const maxHeight = h - 200;
      const squareSize = Math.min(maxWidth, maxHeight);
      const cellSize = Math.floor(squareSize / cols);

      setSize(cellSize);
      canvasRef.current.width = cellSize * cols;
      canvasRef.current.height = cellSize * cols;
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [cols, grid]);

  const nextTurn = useCallback(() => {
    if (config.mode === 'single') return;
    setTurn(prev => (prev === 0 ? 1 : 0));
  }, [config.mode]);

  const updatePlayerPos = useCallback((x, y) => {
    setPlayers(prevPlayers => {
      const newPlayers = [...prevPlayers];
      const currentPlayer = newPlayers[turn];
      if (!currentPlayer) return prevPlayers;

      newPlayers[turn] = { ...currentPlayer, x, y };

      if (x === cols - 1 && y === cols - 1) {
        setTimeout(() => {
          alert(`🏆 ${newPlayers[turn].name} MENANG!`);
          onExit();
        }, 100);
      } else {
        nextTurn();
      }

      return newPlayers;
    });
  }, [cols, onExit, nextTurn, turn]);

  const triggerQuiz = useCallback((nx, ny) => {
    let pool = qPool.length > 0 ? qPool : (config.source === 'custom' ? config.questions : defaultQuestions);
    const randIdx = Math.floor(Math.random() * pool.length);
    const question = pool[randIdx];
    const newPool = pool.filter((_, i) => i !== randIdx);
    setQPool(newPool.length === 0 ? (config.source === 'custom' ? config.questions : defaultQuestions) : newPool);

    setQuiz({ active: true, data: question, pendingMove: { x: nx, y: ny } });
  }, [config.questions, config.source, qPool]);

  const movePlayer = useCallback((direction) => {
    if (quiz.active || grid.length === 0 || players.length === 0) return;

    const p = players[turn];
    const cellIdx = p.x + p.y * cols;
    const cell = grid[cellIdx];
    if (!cell) return;

    let nx = p.x;
    let ny = p.y;
    let moved = false;

    switch (direction) {
      case 'up':
        if (!cell.walls[0]) {
          ny--;
          moved = true;
        }
        break;
      case 'right':
        if (!cell.walls[1]) {
          nx++;
          moved = true;
        }
        break;
      case 'down':
        if (!cell.walls[2]) {
          ny++;
          moved = true;
        }
        break;
      case 'left':
        if (!cell.walls[3]) {
          nx--;
          moved = true;
        }
        break;
      default:
        break;
    }

    if (moved) {
      if (Math.random() < 0.05) triggerQuiz(nx, ny);
      else updatePlayerPos(nx, ny);
    }
  }, [cols, grid, players, quiz.active, triggerQuiz, turn, updatePlayerPos]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (quiz.active || grid.length === 0) return;

      const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
      if (arrows.includes(e.code)) e.preventDefault();

      if (e.key === 'ArrowUp') movePlayer('up');
      else if (e.key === 'ArrowRight') movePlayer('right');
      else if (e.key === 'ArrowDown') movePlayer('down');
      else if (e.key === 'ArrowLeft') movePlayer('left');
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [grid.length, movePlayer, quiz.active]);

  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs || grid.length === 0 || size === 0) return;
    const ctx = cvs.getContext('2d');

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cvs.width, cvs.height);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = size < 10 ? 1 : 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    grid.forEach(cell => {
      const x = cell.i * size;
      const y = cell.j * size;
      if (cell.walls[0]) { ctx.moveTo(x, y); ctx.lineTo(x + size, y); }
      if (cell.walls[1]) { ctx.moveTo(x + size, y); ctx.lineTo(x + size, y + size); }
      if (cell.walls[2]) { ctx.moveTo(x + size, y + size); ctx.lineTo(x, y + size); }
      if (cell.walls[3]) { ctx.moveTo(x, y + size); ctx.lineTo(x, y); }
    });
    ctx.stroke();

    const goalX = (cols - 1) * size + 2;
    const goalY = (cols - 1) * size + 2;
    ctx.fillStyle = '#10b981';
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 15;
    ctx.fillRect(goalX, goalY, size - 4, size - 4);
    ctx.shadowBlur = 0;

    players.forEach((p, i) => {
      ctx.fillStyle = p.color;
      const cx = p.x * size + size / 2;
      const cy = p.y * size + size / 2;
      const radius = (size / 2) - 2;

      ctx.beginPath();
      ctx.arc(cx, cy, radius > 0 ? radius : 1, 0, 2 * Math.PI);
      ctx.fill();

      if (config.mode === 'multi' && i === turn) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
    });
  }, [cols, config.diff, config.mode, grid, players, size, turn]);

  const handleAnswer = (idx) => {
    if (idx === quiz.data.k) {
      updatePlayerPos(quiz.pendingMove.x, quiz.pendingMove.y);
    } else {
      nextTurn();
    }
    setQuiz({ active: false, data: null, pendingMove: null });
  };

  const handleControl = (direction) => {
    movePlayer(direction);
  };

  const controlButtonProps = (direction) => ({
    className: 'control-btn',
    type: 'button',
    onClick: () => handleControl(direction),
    onMouseDown: (e) => {
      e.preventDefault();
      handleControl(direction);
    },
    onTouchStart: (e) => {
      e.preventDefault();
      handleControl(direction);
    },
    onTouchEnd: (e) => e.preventDefault(),
    onContextMenu: (e) => e.preventDefault(),
    'aria-label': `Move ${direction}`,
  });

  return (
    <div className="game-wrapper" ref={containerRef}>
      <style>{`
        .game-wrapper {
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: #0f172a;
          display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
          padding-top: 20px;
          overflow: hidden;
        }

        .game-header {
          width: 90%; max-width: 1200px;
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 15px; height: 60px;
          gap: 12px;
        }

        .btn-glass {
          background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.2);
          color: white; padding: 8px 20px; border-radius: 30px; cursor: pointer;
          display: flex; align-items: center; gap: 8px; transition: 0.3s;
        }

        .btn-glass:hover { background: rgba(239,68,68,0.3); border-color: #ef4444; }

        .player-badge {
          display: flex; align-items: center; gap: 10px;
          background: rgba(0,0,0,0.3); padding: 8px 20px; border-radius: 30px;
          border: 1px solid rgba(255,255,255,0.1);
          max-width: 100%;
        }

        .canvas-box {
          border: 1px solid rgba(255,255,255,0.1);
          box-shadow: 0 0 50px rgba(0,0,0,0.5);
          border-radius: 8px;
          display: flex; justify-content: center; align-items: center;
          background: #000;
        }

        .hint-text {
          color:#64748b;
          font-size:0.9rem;
          margin-top:10px;
          text-align:center;
          padding: 0 12px;
        }

        .mobile-controls {
          display: none;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          margin-top: 18px;
          user-select: none;
          touch-action: none;
        }

        .control-row {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
        }

        .control-btn {
          width: 64px;
          height: 64px;
          border: 1px solid rgba(255,255,255,0.18);
          border-radius: 18px;
          background: rgba(255,255,255,0.10);
          color: #fff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 24px;
          box-shadow: 0 8px 25px rgba(0,0,0,0.28);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          transition: transform 0.08s ease, background 0.2s ease, border-color 0.2s ease;
          -webkit-tap-highlight-color: transparent;
        }

        .control-btn:active {
          transform: scale(0.94);
          background: rgba(59,130,246,0.35);
          border-color: rgba(59,130,246,0.7);
        }

        .control-btn:focus {
          outline: none;
        }

        .modal-overlay {
          position: fixed; top:0; left:0; width:100%; height:100%;
          background: rgba(0,0,0,0.8); backdrop-filter: blur(8px);
          z-index: 100; display: flex; justify-content: center; align-items: center;
        }

        .quiz-card {
          background: #1e293b; border: 2px solid #ef4444; padding: 30px;
          border-radius: 20px; width: 90%; max-width: 500px; text-align: center;
          color: white; box-shadow: 0 0 50px rgba(239,68,68,0.2);
        }

        .quiz-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
        .quiz-btn {
          background: #334155; border: none; padding: 15px; color: white;
          border-radius: 8px; cursor: pointer; font-size: 1rem; transition: 0.2s;
        }

        .quiz-btn:hover { background: #3b82f6; transform: scale(1.02); }

        @media (max-width: 768px) {
          .game-wrapper {
            padding-top: 14px;
          }

          .game-header {
            width: 94%;
            height: auto;
            margin-bottom: 12px;
          }

          .btn-glass {
            padding: 8px 14px;
            font-size: 0.95rem;
          }

          .player-badge {
            padding: 8px 14px;
            font-size: 0.92rem;
          }

          .hint-text {
            display: none;
          }

          .mobile-controls {
            display: flex;
          }

          .control-btn {
            width: 60px;
            height: 60px;
            border-radius: 16px;
          }

          .quiz-card {
            padding: 22px;
          }

          .quiz-opts {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="game-header">
        <button className="btn-glass" onClick={onExit}>
          <FaArrowLeft /> Quit
        </button>

        <div className="player-badge">
          <FaUserAstronaut style={{ color: players[turn]?.color || '#fff' }} />
          <span style={{ color: '#cbd5e1' }}>
            {config.mode === 'single' ? 'Single Player' : `Giliran: ${players[turn]?.name || '-'}`}
          </span>
        </div>
      </div>

      <div className="canvas-box">
        <canvas ref={canvasRef} />
      </div>

      <p className="hint-text">
        Gunakan tombol Arrow Keyboard untuk bergerak
      </p>

      <div className="mobile-controls" aria-label="Mobile controls">
        <button {...controlButtonProps('up')}>
          <FaArrowUp />
        </button>

        <div className="control-row">
          <button {...controlButtonProps('left')}>
            <FaArrowLeft />
          </button>

          <button {...controlButtonProps('down')}>
            <FaArrowDown />
          </button>

          <button {...controlButtonProps('right')}>
            <FaArrowRight />
          </button>
        </div>
      </div>

      {quiz.active && (
        <div className="modal-overlay">
          <div className="quiz-card">
            <FaExclamationTriangle size={50} color="#ef4444" style={{ marginBottom: '15px' }} />
            <h2 style={{ margin: '0 0 10px 0' }}>JEBAKAN!</h2>
            <p style={{ fontSize: '1.1rem', lineHeight: '1.5' }}>{quiz.data.t}</p>
            <div className="quiz-opts">
              {quiz.data.p.map((o, i) => (
                <button key={i} className="quiz-btn" onClick={() => handleAnswer(i)}>
                  {o}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;
