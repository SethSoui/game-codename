
import { useState, useEffect, useRef } from 'react';
import Board from './components/Board';
import type { GameState } from './types';
import { createNewGame, selectCard, passTurn } from './gameLogic';
import './App.css';
import './GameInfo.css';

const STORAGE_KEY = 'codenamesGameState';

function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedState = localStorage.getItem(STORAGE_KEY);
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        if (parsedState.board && parsedState.currentTeam) {
          setGameState(parsedState);
        }
      } catch (e) {
        console.error("Failed to parse saved state:", e);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (gameState) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    }
  }, [gameState]);

  const handleNewGame = () => {
    localStorage.removeItem(STORAGE_KEY);
    setGameState(null);
  };

  const startGame = (words?: string[]) => {
    const newGame = createNewGame(words);
    setGameState(newGame);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result;
        if (typeof text !== 'string') {
          throw new Error('File could not be read');
        }
        const data = JSON.parse(text);
        if (data && Array.isArray(data.words)) {
          startGame(data.words);
        } else {
          alert('無効なファイル形式です。wordsプロパティを持つJSONファイルを選択してください。');
        }
      } catch (error) {
        alert(`ファイルの読み込みに失敗しました: ${error instanceof Error ? error.message : String(error)}`);
      }
    };
    reader.onerror = () => {
      alert('ファイルの読み込みに失敗しました。');
    };
    reader.readAsText(file);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  if (!gameState) {
    return (
      <div className="App setup-screen">
        <header className="app-header">
          <h1>コードネーム風ゲーム</h1>
        </header>
        <main className="setup-controls">
          <h2>ゲームを開始</h2>
          <button onClick={() => startGame()}>デフォルトの単語で開始</button>
          <button onClick={triggerFileUpload}>単語リストをアップロード</button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json"
            style={{ display: 'none' }}
          />
        </main>
      </div>
    );
  }

  const handleCardClick = (index: number) => {
    const newState = selectCard(gameState, index);
    setGameState(newState);
  };

  const handlePassTurn = () => {
    setGameState(passTurn(gameState));
  };

  const toggleViewMode = () => {
    setGameState(prev => {
      if (!prev) return null;
      return {
        ...prev,
        viewMode: prev.viewMode === 'agent' ? 'spymaster' : 'agent',
      };
    });
  };

  const { board, viewMode, currentTeam, redRemaining, blueRemaining, gameOver, winner } = gameState;

  return (
    <div className="App">
      <header className="app-header">
        <h1>コードネーム風ゲーム</h1>
        <div className="controls">
          <button onClick={toggleViewMode}>
            {viewMode === 'agent' ? 'スパイマスター表示' : 'エージェント表示'}
          </button>
          <button onClick={handlePassTurn} disabled={gameOver}>
            パス
          </button>
          <button onClick={handleNewGame}>
            新規ゲーム
          </button>
        </div>
      </header>

      <div className="game-status">
        <div className="team-info red">赤チーム: 残り {redRemaining}</div>
        <div className={`current-turn ${currentTeam}`}>
          {currentTeam === 'red' ? '赤' : '青'}チームのターン
        </div>
        <div className="team-info blue">青チーム: 残り {blueRemaining}</div>
      </div>

      {gameOver && (
        <div className="game-over-message">
          <h2>ゲーム終了！</h2>
          <p>{winner ? `${winner.toUpperCase()} チームの勝利！` : 'エラー'}</p>
        </div>
      )}

      <main>
        <Board board={board} viewMode={viewMode} onCardClick={handleCardClick} />
      </main>
    </div>
  );
}

export default App;
