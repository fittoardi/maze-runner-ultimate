import React, { useRef, useEffect, useState } from 'react';
import { generateMaze } from '../utils/mazeGenerator';
import { defaultQuestions } from '../data';
import { FaArrowLeft, FaExclamationTriangle, FaTrophy, FaUserAstronaut } from 'react-icons/fa';

const GameCanvas = ({ config, onExit }) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null); // Ref untuk container pembungkus
  const [grid, setGrid] = useState([]);
  const [cols, setCols] = useState(20);
  const [size, setSize] = useState(20);
  const [players, setPlayers] = useState([]);
  const [turn, setTurn] = useState(0);
  
  // Quiz State
  const [quiz, setQuiz] = useState({ active: false, data: null, pendingMove: null });
  const [qPool, setQPool] = useState([]);

  // Setup Game Logic
  useEffect(() => {
    // Determine Grid Dimensions based on difficulty
    let c = 20, r = 20;
    if (config.diff === 'medium') { c = 25; r = 25; }
    if (config.diff === 'hard') { c = 40; r = 40; }
    if (config.diff === 'very hard') { c = 60; r = 60; }
    setCols(c);
    
    // Generate Maze
    const newGrid = generateMaze(c, r);
    setGrid(newGrid);

    // Setup Players
    const p = [{ x: 0, y: 0, color: '#f87171', name: 'Player 1' }];
    if (config.mode === 'multi') {
      p.push({ x: 0, y: 0, color: '#60a5fa', name: 'Player 2' });
    }
    setPlayers(p);

    // Setup Questions
    const questions = config.source === 'custom' ? config.questions : defaultQuestions;
    setQPool([...questions]);

  }, [config]);

  // --- RESPONSIVE RESIZE LOGIC ---
  useEffect(() => {
    const handleResize = () => {
      if (!canvasRef.current || !containerRef.current || cols === 0) return;

      // Ambil dimensi window
      const w = window.innerWidth;
      const h = window.innerHeight;

      // Hitung area aman (dikurangi header tinggi sekitar 100px dan padding)
      const maxWidth = w - 40; 
      const maxHeight = h - 140; // Space untuk header & footer hint

      // Maze harus kotak, jadi ambil sisi terkecil dari width vs height
      const squareSize = Math.min(maxWidth, maxHeight);
      
      // Hitung ukuran per cell
      const cellSize = Math.floor(squareSize / cols);
      
      // Update State
      setSize(cellSize);

      // Set Canvas Attributes secara presisi
      canvasRef.current.width = cellSize * cols;
      canvasRef.current.height = cellSize * cols; // Square aspect ratio
    };

    // Panggil saat awal dan saat window di resize
    handleResize();
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, [cols, grid]); // Re-run jika jumlah kolom berubah


  // Handle Input Keyboard (Sama seperti sebelumnya)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (quiz.active || grid.length === 0) return;
      const p = players[turn];
      const cellIdx = p.x + p.y * cols;
      const cell = grid[cellIdx];
      if (!cell) return;

      let nx = p.x, ny = p.y, moved = false;
      if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code) > -1) e.preventDefault();

      if (e.key === "ArrowUp" && !cell.walls[0]) { ny--; moved = true; }
      else if (e.key === "ArrowRight" && !cell.walls[1]) { nx++; moved = true; }
      else if (e.key === "ArrowDown" && !cell.walls[2]) { ny++; moved = true; }
      else if (e.key === "ArrowLeft" && !cell.walls[3]) { nx--; moved = true; }

      if (moved) {
        if (Math.random() < 0.05) triggerQuiz(nx, ny);
        else updatePlayerPos(nx, ny);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [grid, players, turn, quiz.active, cols, size]);

  // Render Canvas Drawing (Visual Update)
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs || grid.length === 0 || size === 0) return;
    const ctx = cvs.getContext('2d');
    
    // Clear
    ctx.fillStyle = "#0f172a"; // Latar belakang labirin gelap
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    
    // Draw Walls
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = size < 10 ? 1 : 2;
    ctx.lineCap = "round";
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

    // Draw Goal (Efek Berdenyut Sederhana)
    const goalX = (cols-1) * size + 2;
    const goalY = (cols-1) * size + 2;
    ctx.fillStyle = "#10b981";
    ctx.shadowColor = "#10b981";
    ctx.shadowBlur = 15;
    ctx.fillRect(goalX, goalY, size - 4, size - 4);
    ctx.shadowBlur = 0;

    // Draw Players
    players.forEach((p, i) => {
      ctx.fillStyle = p.color;
      const cx = p.x * size + size/2;
      const cy = p.y * size + size/2;
      const radius = (size/2) - 2;

      ctx.beginPath();
      ctx.arc(cx, cy, radius > 0 ? radius : 1, 0, 2 * Math.PI);
      ctx.fill();

      // Indikator Giliran Aktif
      if (config.mode === 'multi' && i === turn) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.stroke(); // Double stroke for glow
        ctx.shadowBlur = 0;
      }
    });

  }, [grid, players, turn, size, config.diff]);

  // --- GAME LOGIC HELPERS ---
  const triggerQuiz = (nx, ny) => {
    let pool = qPool.length > 0 ? qPool : (config.source === 'custom' ? config.questions : defaultQuestions);
    const randIdx = Math.floor(Math.random() * pool.length);
    const question = pool[randIdx];
    const newPool = pool.filter((_, i) => i !== randIdx);
    setQPool(newPool.length === 0 ? (config.source === 'custom' ? config.questions : defaultQuestions) : newPool);

    setQuiz({ active: true, data: question, pendingMove: { x: nx, y: ny } });
  };

  const handleAnswer = (idx) => {
    if (idx === quiz.data.k) {
      updatePlayerPos(quiz.pendingMove.x, quiz.pendingMove.y);
    } else {
      nextTurn();
    }
    setQuiz({ active: false, data: null, pendingMove: null });
  };

  const updatePlayerPos = (x, y) => {
    const newPlayers = [...players];
    newPlayers[turn] = { ...newPlayers[turn], x, y };
    setPlayers(newPlayers);
    if (x === cols - 1 && y === cols - 1) {
      setTimeout(() => { alert(`🏆 ${newPlayers[turn].name} MENANG!`); onExit(); }, 100);
    } else {
      nextTurn();
    }
  };

  const nextTurn = () => {
    if (config.mode === 'single') return;
    setTurn(turn === 0 ? 1 : 0);
  };

  return (
    <div className="game-wrapper" ref={containerRef}>
      <style>{`
        .game-wrapper {
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: #0f172a;
          display: flex; flex-direction: column; align-items: center; justify-content: flex-start;
          padding-top: 20px;
          overflow: hidden; /* Mencegah scrollbar */
        }
        
        /* Header Bar Flexible */
        .game-header {
          width: 90%; max-width: 1200px;
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 15px; height: 60px;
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
        }

        /* Canvas Container */
        .canvas-box {
          border: 1px solid rgba(255,255,255,0.1);
          box-shadow: 0 0 50px rgba(0,0,0,0.5);
          border-radius: 8px;
          display: flex; justify-content: center; align-items: center;
          background: #000;
        }
        
        /* Quiz Modal */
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
      `}</style>

      {/* Header Info */}
      <div className="game-header">
         <button className="btn-glass" onClick={onExit}><FaArrowLeft/> Quit</button>
         
         <div className="player-badge">
            <FaUserAstronaut style={{color: players[turn]?.color}} />
            <span style={{color: '#cbd5e1'}}>
                {config.mode === 'single' ? 'Single Player' : `Giliran: ${players[turn]?.name}`}
            </span>
         </div>
      </div>

      {/* Dynamic Canvas */}
      <div className="canvas-box">
         <canvas ref={canvasRef} />
      </div>
      
      <p style={{color:'#64748b', fontSize:'0.9rem', marginTop:'10px'}}>
        Gunakan tombol Arrow Keyboard untuk bergerak
      </p>

      {/* QUIZ MODAL */}
      {quiz.active && (
        <div className="modal-overlay">
           <div className="quiz-card">
              <FaExclamationTriangle size={50} color="#ef4444" style={{marginBottom:'15px'}} />
              <h2 style={{margin:'0 0 10px 0'}}>JEBAKAN!</h2>
              <p style={{fontSize:'1.1rem', lineHeight:'1.5'}}>{quiz.data.t}</p>
              <div className="quiz-opts">
                  {quiz.data.p.map((o, i) => (
                      <button key={i} className="quiz-btn" onClick={()=>handleAnswer(i)}>{o}</button>
                  ))}
              </div>
           </div>
        </div>
      )}

    </div>
  );
};

export default GameCanvas;