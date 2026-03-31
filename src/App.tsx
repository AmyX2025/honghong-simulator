import { useState } from 'react';
import type { ParentRole, Scenario, GameState } from './services/types';
import { HomePage } from './pages/HomePage';
import { ChatPage } from './pages/ChatPage';
import { ResultPage } from './pages/ResultPage';

type Page = 'home' | 'chat' | 'result';

const INITIAL_MOOD = 35;
const MAX_ROUNDS = 7;

function App() {
  const [page, setPage] = useState<Page>('home');
  const [gameState, setGameState] = useState<GameState | null>(null);

  const handleStart = (role: ParentRole, scenario: Scenario) => {
    setGameState({
      role,
      scenario,
      currentRound: 0,
      maxRounds: MAX_ROUNDS,
      moodScore: INITIAL_MOOD,
      messages: [],
      currentOptions: [],
      isFinished: false,
    });
    setPage('chat');
  };

  const handleUpdateGame = (state: GameState) => setGameState(state);

  const handleFinish = (state: GameState) => {
    setGameState(state);
    setPage('result');
  };

  const handleRestart = () => {
    setGameState(null);
    setPage('home');
  };

  return (
    <div className="max-w-md mx-auto min-h-screen paper-bg">
      {page === 'home' && <HomePage onStart={handleStart} />}
      {page === 'chat' && gameState && (
        <ChatPage gameState={gameState} onUpdate={handleUpdateGame} onFinish={handleFinish} />
      )}
      {page === 'result' && gameState && (
        <ResultPage gameState={gameState} onRestart={handleRestart} />
      )}
    </div>
  );
}

export default App;
