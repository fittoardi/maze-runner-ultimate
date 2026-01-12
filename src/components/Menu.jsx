import React, { useState } from 'react';
import { FaUser, FaUsers, FaDice, FaTools, FaPlay, FaArrowLeft, FaGamepad } from 'react-icons/fa';

// ⚠️ PENTING: Pastikan path/lokasi file gambar sesuai dengan tempat kamu menyimpannya
// Jika file ada di folder yang sama dengan Menu.js, gunakan './logo.png'
import logoImg from "../assets/Logo.png";

const Menu = ({ onStart }) => {
  const [mode, setMode] = useState('single');
  const [source, setSource] = useState('random');
  const [diff, setDiff] = useState('medium');
  const [view, setView] = useState('main');
  
  // Custom Question State
  const [customQs, setCustomQs] = useState([]);
  const [form, setForm] = useState({ t: '', a: '', b: '', c: '', d: '', k: 0 });
  const [editingId, setEditingId] = useState(null);

  const handleStart = () => {
    if (source === 'custom') {
      setView('custom');
    } else {
      onStart({ mode, source, diff, questions: [] });
    }
  };

  // --- LOGIC CRUD ---
  const validate = () => {
    if (!form.t || !form.a || !form.b) {
      alert("Mohon isi Pertanyaan serta minimal Opsi A dan B!");
      return false;
    }
    return true;
  };

  const addCustomQ = () => {
    if (!validate()) return;
    const newQ = { t: form.t, p: [form.a, form.b, form.c, form.d], k: parseInt(form.k) };
    setCustomQs([...customQs, newQ]);
    resetForm();
  };

  const updateCustomQ = () => {
    if (!validate()) return;
    const updatedQs = [...customQs];
    updatedQs[editingId] = { t: form.t, p: [form.a, form.b, form.c, form.d], k: parseInt(form.k) };
    setCustomQs(updatedQs);
    resetForm();
  };

  const handleEdit = (index) => {
    const q = customQs[index];
    setForm({ t: q.t, a: q.p[0]||'', b: q.p[1]||'', c: q.p[2]||'', d: q.p[3]||'', k: q.k });
    setEditingId(index);
  };

  const handleDelete = (index) => {
    if (window.confirm("Hapus soal ini?")) {
      const filtered = customQs.filter((_, i) => i !== index);
      setCustomQs(filtered);
      if (editingId === index) resetForm();
    }
  };

  const resetForm = () => {
    setForm({ t: '', a: '', b: '', c: '', d: '', k: 0 });
    setEditingId(null);
  };

  const startCustomGame = () => {
    onStart({ mode, source, diff, questions: customQs });
  };

  // Component Helper
  const OptionBtn = ({ label, icon, active, onClick, isSmall }) => (
    <button 
      className={`btn-option ${active ? 'btn-active-cyan' : 'btn-inactive'} ${isSmall ? 'btn-small-text' : ''}`}
      onClick={onClick}
    >
      <span className="btn-icon">{icon}</span>
      {label}
    </button>
  );

  return (
    <div className="menu-container">
      <style>{`
        /* Global Layout */
        .menu-container {
          min-height: 100vh;
          width: 100vw;
          display: flex;
          justify-content: center;
          align-items: center;
          background: radial-gradient(circle at center, #1e293b 0%, #0f0c29 100%);
          font-family: 'Segoe UI', Roboto, sans-serif;
          color: white;
          padding: 20px;
          box-sizing: border-box;
        }

        /* Panel Utama - Responsive Grid */
        .menu-panel {
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 24px;
          padding: 40px;
          width: 100%;
          max-width: 1200px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
          
          /* Layout 2 Kolom untuk Desktop */
          display: grid;
          grid-template-columns: 1fr 1fr; 
          gap: 50px;
          align-items: center;
        }

        /* Kolom Kiri: Branding & Logo */
        .hero-section {
          text-align: center; /* Center logo di mobile dan desktop agar rapi */
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        
        /* STYLE KHUSUS LOGO GAMBAR */
        .hero-logo {
            width: 100%;
            max-width: 450px; /* Batas lebar logo agar tidak terlalu besar */
            height: auto;
            /* Efek bayangan neon agar menyatu dengan background */
            filter: drop-shadow(0 0 25px rgba(59, 130, 246, 0.4)); 
            margin-bottom: 20px;
            animation: float 6s ease-in-out infinite; /* Animasi melayang halus */
        }

        @keyframes float {
            0% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
            100% { transform: translateY(0px); }
        }

        .hero-desc {
          font-size: 1.1rem;
          color: #cbd5e1;
          line-height: 1.6;
          max-width: 90%;
          text-align: center; /* Deskripsi centered */
        }

        /* Kolom Kanan: Controls */
        .controls-section {
          background: rgba(255, 255, 255, 0.03);
          padding: 30px;
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .section-label {
          display: block; margin-bottom: 10px; font-size: 0.85rem; color: #94a3b8;
          text-transform: uppercase; letter-spacing: 1px; font-weight: 700;
        }

        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px; }
        .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 30px; }

        /* Buttons & Inputs */
        .btn-option {
          display: flex; align-items: center; justify-content: center;
          padding: 15px; border: none; border-radius: 12px;
          font-weight: 600; font-size: 1rem; cursor: pointer;
          transition: all 0.3s ease; color: white; width: 100%;
        }
        .btn-active-cyan { background: linear-gradient(135deg, #06b6d4, #3b82f6); box-shadow: 0 0 20px rgba(6, 182, 212, 0.4); border: 1px solid transparent; }
        .btn-inactive { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #cbd5e1; }
        .btn-inactive:hover { background: rgba(255,255,255,0.1); }
        
        .btn-action {
          width: 100%; padding: 18px; border: none; border-radius: 12px;
          font-size: 1.3rem; font-weight: bold; color: white; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          transition: transform 0.2s;
        }
        .btn-action:hover { transform: translateY(-2px); box-shadow: 0 10px 20px rgba(0,0,0,0.3); }
        .btn-green { background: linear-gradient(135deg, #22c55e, #10b981); }
        .btn-blue { background: linear-gradient(135deg, #3b82f6, #06b6d4); }
        
        /* Custom Mode Styles */
        .custom-panel { grid-column: span 2; }
        .inp-field { 
            width: 100%; padding: 12px; border-radius: 8px; border: 1px solid #475569; 
            background: #fff; color: #1e293b; margin-bottom: 10px;
        }

        /* --- RESPONSIVE MOBILE (< 900px) --- */
        @media (max-width: 900px) {
          .menu-panel {
            grid-template-columns: 1fr;
            padding: 25px;
            gap: 30px;
          }
          .hero-logo { max-width: 300px; } /* Logo lebih kecil di HP */
          .grid-4 { grid-template-columns: 1fr 1fr; }
          .custom-panel { grid-column: span 1; }
        }
      `}</style>

      {/* TAMPILAN CUSTOM SOAL */}
      {view === 'custom' ? (
        <div className="menu-panel">
          <div className="custom-panel">
             <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'20px'}}>
                <h2 style={{fontSize:'2rem', margin:0}}>🛠️ Custom Level</h2>
                <button className="btn-option btn-inactive" style={{width:'auto'}} onClick={() => setView('main')}><FaArrowLeft/> Back</button>
             </div>
             
             {/* Form Input */}
             <div style={{background: 'rgba(0,0,0,0.2)', padding:'20px', borderRadius:'15px', marginBottom:'20px'}}>
                <textarea className="inp-field" rows={2} placeholder="Tulis Pertanyaan..." value={form.t} onChange={e=>setForm({...form, t:e.target.value})}/>
                <div className="grid-2">
                    <input className="inp-field" placeholder="Opsi A" value={form.a} onChange={e=>setForm({...form, a:e.target.value})}/>
                    <input className="inp-field" placeholder="Opsi B" value={form.b} onChange={e=>setForm({...form, b:e.target.value})}/>
                    <input className="inp-field" placeholder="Opsi C" value={form.c} onChange={e=>setForm({...form, c:e.target.value})}/>
                    <input className="inp-field" placeholder="Opsi D" value={form.d} onChange={e=>setForm({...form, d:e.target.value})}/>
                </div>
                <div style={{display:'flex', gap:'10px'}}>
                    <select className="inp-field" style={{width:'100px', margin:0}} value={form.k} onChange={e=>setForm({...form, k:e.target.value})}>
                        <option value={0}>A Benar</option>
                        <option value={1}>B Benar</option>
                        <option value={2}>C Benar</option>
                        <option value={3}>D Benar</option>
                    </select>
                    {editingId !== null ? 
                        <button className="btn-action btn-green" style={{padding:'10px'}} onClick={updateCustomQ}>Simpan Edit</button> :
                        <button className="btn-action btn-blue" style={{padding:'10px'}} onClick={addCustomQ}>+ Tambah</button>
                    }
                </div>
             </div>

             {/* List Soal */}
             <div style={{maxHeight:'300px', overflowY:'auto'}}>
                 {customQs.map((q, i) => (
                     <div key={i} style={{background:'rgba(255,255,255,0.05)', padding:'10px', marginBottom:'5px', borderRadius:'8px', display:'flex', justifyContent:'space-between'}}>
                         <span><b>#{i+1}</b> {q.t}</span>
                         <div>
                             <button onClick={()=>handleEdit(i)} style={{background:'none', border:'none', cursor:'pointer', marginRight:'10px'}}>✏️</button>
                             <button onClick={()=>handleDelete(i)} style={{background:'none', border:'none', cursor:'pointer'}}>🗑️</button>
                         </div>
                     </div>
                 ))}
             </div>
             
             <div style={{marginTop:'20px'}}>
                 <button className="btn-action btn-green" disabled={customQs.length<5} onClick={startCustomGame} 
                 style={{opacity: customQs.length<5?0.5:1}}>
                    {customQs.length < 5 ? `Tambah ${5-customQs.length} Soal Lagi` : 'MAIN SEKARANG 🚀'}
                 </button>
             </div>
          </div>
        </div>
      ) : (
        /* TAMPILAN MENU UTAMA */
        <div className="menu-panel">
          
          {/* BAGIAN KIRI: LOGO GAMBAR */}
          <div className="hero-section">
            
            {/* INI BAGIAN GAMBAR LOGO */}
            <img src={logoImg} alt="Maze Runner Ultimate Logo" className="hero-logo" />

            <p className="hero-desc">
              Jelajahi labirin tanpa batas. Tantang temanmu dalam mode Multiplayer atau asah otakmu dengan kuis jebakan yang mematikan.
            </p>
            <div style={{display:'flex', gap:'10px', marginTop:'20px', color: '#64748b'}}>
                <FaGamepad size={30} /> 
                <span>Support Keyboard Arrow</span>
            </div>
          </div>

          {/* BAGIAN KANAN: KONTROL */}
          <div className="controls-section">
            <div style={{ marginBottom: '20px' }}>
              <label className="section-label">Mode Permainan</label>
              <div className="grid-2">
                <OptionBtn label="Single" icon={<FaUser />} active={mode === 'single'} onClick={() => setMode('single')} />
                <OptionBtn label="Multi" icon={<FaUsers />} active={mode === 'multi'} onClick={() => setMode('multi')} />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label className="section-label">Sumber Soal</label>
              <div className="grid-2">
                <OptionBtn label="Random" icon={<FaDice />} active={source === 'random'} onClick={() => setSource('random')} />
                <OptionBtn label="Custom" icon={<FaTools />} active={source === 'custom'} onClick={() => setSource('custom')} />
              </div>
            </div>

            <div style={{ marginBottom: '30px' }}>
              <label className="section-label">Tingkat Kesulitan</label>
              <div className="grid-4">
                <OptionBtn isSmall label="Easy" active={diff === 'easy'} onClick={() => setDiff('easy')} />
                <OptionBtn isSmall label="Med" active={diff === 'medium'} onClick={() => setDiff('medium')} />
                <OptionBtn isSmall label="Hard" active={diff === 'hard'} onClick={() => setDiff('hard')} />
                <OptionBtn isSmall label="Hell" active={diff === 'very hard'} onClick={() => setDiff('very hard')} />
              </div>
            </div>

            <button className="btn-action btn-green" onClick={handleStart}>
              START GAME <FaPlay style={{ fontSize: '0.8em' }} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;