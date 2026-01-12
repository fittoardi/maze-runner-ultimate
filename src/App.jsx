import React, { useState } from 'react';
import Menu from './components/Menu';
import GameCanvas from './components/GameCanvas';

function App() {
  const [screen, setScreen] = useState('menu');
  const [gameConfig, setGameConfig] = useState(null);

  const startGame = (config) => {
    setGameConfig(config);
    setScreen('game');
  };

  return (
    <div className="app-wrapper">
      {screen === 'menu' && <Menu onStart={startGame} />}
      {screen === 'game' && <GameCanvas config={gameConfig} onExit={() => setScreen('menu')} />}
    </div>
  );
}

export default App;