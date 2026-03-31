import { useState, useRef, useEffect } from 'react';
import type { GameState, ChatMessage, Option } from '../services/types';
import { chatWithParent, generateOpeningLine } from '../services/llm';
import { speak, stopSpeaking, setMuted, getMuted } from '../services/tts';
import { MoodBar } from '../components/MoodBar';
import { ChatBubble, TypingIndicator } from '../components/ChatBubble';

interface ChatPageProps {
  gameState: GameState;
  onUpdate: (state: GameState) => void;
  onFinish: (state: GameState) => void;
}

function RoundPips({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full transition-all duration-300"
          style={{
            background: i < current ? '#C4553A' : 'rgba(92, 61, 46, 0.12)',
            transform: i < current ? 'scale(1)' : 'scale(0.8)',
          }}
        />
      ))}
    </div>
  );
}

function ScoreChangeIndicator({ change }: { change: number | null }) {
  if (change === null) return null;
  const isPositive = change > 0;
  return (
    <div
      className="score-change-float absolute -top-2 right-0 text-sm font-bold pointer-events-none"
      style={{ color: isPositive ? 'var(--color-sage)' : 'var(--color-terracotta)' }}
    >
      {isPositive ? `+${change}` : change}
    </div>
  );
}

function OptionCards({
  options,
  onSelect,
  disabled,
}: {
  options: Option[];
  onSelect: (option: Option) => void;
  disabled: boolean;
}) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  const handleSelect = (option: Option, idx: number) => {
    if (disabled || selectedIdx !== null) return;
    setSelectedIdx(idx);
    setTimeout(() => onSelect(option), 300);
  };

  return (
    <div className="space-y-2">
      <div className="text-[11px] text-brown-muted/60 text-center mb-2">
        选择你的回应
      </div>
      {options.map((option, idx) => {
        const isSelected = selectedIdx === idx;
        const isOther = selectedIdx !== null && selectedIdx !== idx;
        return (
          <button
            key={idx}
            onClick={() => handleSelect(option, idx)}
            disabled={disabled || selectedIdx !== null}
            className={`option-card w-full text-left px-4 py-3 rounded-xl text-[13px] leading-relaxed transition-all duration-300 ${
              isSelected
                ? 'bg-terracotta text-white shadow-md scale-[1.02]'
                : isOther
                  ? 'opacity-30 scale-[0.98]'
                  : 'paper-card text-brown hover:shadow-md hover:scale-[1.01] active:scale-[0.98]'
            }`}
            style={{
              animationDelay: `${idx * 60}ms`,
            }}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}

export function ChatPage({ gameState, onUpdate, onFinish }: ChatPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(getMuted());
  const [isInitializing, setIsInitializing] = useState(true);
  const [scoreChange, setScoreChange] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const optionsEndRef = useRef<HTMLDivElement>(null);

  const parentName = gameState.role === 'mom' ? '妈妈' : '爸爸';

  // Load opening line + initial options
  useEffect(() => {
    const init = async () => {
      if (gameState.scenario.id === 'custom' && !gameState.scenario.openingLine) {
        const result = await generateOpeningLine(gameState.role, gameState.scenario.description);
        const updatedScenario = { ...gameState.scenario, openingLine: result.openingLine };
        const firstMessage: ChatMessage = { role: 'parent', content: result.openingLine, moodScore: gameState.moodScore };
        onUpdate({ ...gameState, scenario: updatedScenario, messages: [firstMessage], currentOptions: result.options });
        speak({ text: result.openingLine, role: gameState.role, moodScore: gameState.moodScore });
      } else if (gameState.messages.length === 0 && gameState.scenario.openingLine) {
        const firstMessage: ChatMessage = { role: 'parent', content: gameState.scenario.openingLine, moodScore: gameState.moodScore };
        // For preset scenarios, get initial options from LLM
        try {
          const response = await chatWithParent(
            gameState.role, gameState.scenario,
            [firstMessage], gameState.moodScore, 0, gameState.maxRounds
          );
          onUpdate({
            ...gameState,
            messages: [firstMessage],
            currentOptions: response.options.length > 0 ? response.options : getDefaultOptions(),
          });
        } catch {
          onUpdate({ ...gameState, messages: [firstMessage], currentOptions: getDefaultOptions() });
        }
        speak({ text: gameState.scenario.openingLine, role: gameState.role, moodScore: gameState.moodScore });
      }
      setIsInitializing(false);
    };
    init();
  }, []);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.messages, isLoading]);

  // Scroll to options when they appear
  useEffect(() => {
    if (gameState.currentOptions.length > 0 && !isLoading) {
      setTimeout(() => {
        optionsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    }
  }, [gameState.currentOptions, isLoading]);

  // Clear score change animation
  useEffect(() => {
    if (scoreChange !== null) {
      const timer = setTimeout(() => setScoreChange(null), 1500);
      return () => clearTimeout(timer);
    }
  }, [scoreChange]);

  const handleOptionSelect = async (option: Option) => {
    if (isLoading) return;

    const userMessage: ChatMessage = { role: 'user', content: option.text };
    const newMessages = [...gameState.messages, userMessage];
    const newRound = gameState.currentRound + 1;
    const newMood = Math.max(0, Math.min(100, gameState.moodScore + option.scoreChange));

    onUpdate({ ...gameState, messages: newMessages, currentRound: newRound, currentOptions: [] });
    setScoreChange(option.scoreChange);
    setIsLoading(true);
    stopSpeaking();

    const isLastRound = newRound >= gameState.maxRounds;

    try {
      const response = await chatWithParent(gameState.role, gameState.scenario, newMessages, newMood, newRound, gameState.maxRounds);
      const parentMessage: ChatMessage = { role: 'parent', content: response.message, moodScore: response.moodScore };
      const updatedMessages = [...newMessages, parentMessage];
      const updatedState: GameState = {
        ...gameState,
        messages: updatedMessages,
        currentRound: newRound,
        moodScore: response.moodScore,
        currentOptions: isLastRound ? [] : response.options,
        isFinished: isLastRound,
      };
      onUpdate(updatedState);
      speak({ text: response.message, role: gameState.role, moodScore: response.moodScore });
      if (isLastRound) setTimeout(() => onFinish(updatedState), 2000);
    } catch (error) {
      console.error('Chat error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    setMuted(newMuted);
    if (newMuted) stopSpeaking();
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="shrink-0 px-5 pt-5 pb-4" style={{ background: 'linear-gradient(180deg, var(--color-cream) 0%, transparent 100%)' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-medium text-brown">
              {parentName}正在生气...
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={toggleMute}
              className="w-8 h-8 rounded-lg flex items-center justify-center paper-card transition-all hover:shadow-sm"
              title={isMuted ? '取消静音' : '静音'}
            >
              <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                {isMuted ? (
                  <>
                    <path d="M3 8v4h3l4 4V4L6 8H3z" fill="var(--color-brown-muted)" stroke="none" opacity="0.3" />
                    <line x1="14" y1="7" x2="18" y2="13" stroke="var(--color-terracotta)" />
                    <line x1="18" y1="7" x2="14" y2="13" stroke="var(--color-terracotta)" />
                  </>
                ) : (
                  <>
                    <path d="M3 8v4h3l4 4V4L6 8H3z" fill="var(--color-brown-muted)" stroke="none" opacity="0.3" />
                    <path d="M14 7c1 1 1.5 2.5 0 5" stroke="var(--color-sage)" />
                    <path d="M16 5c2 2 2.5 5 0 9" stroke="var(--color-sage)" opacity="0.5" />
                  </>
                )}
              </svg>
            </button>
            <RoundPips current={gameState.currentRound} total={gameState.maxRounds} />
          </div>
        </div>
        <div className="relative">
          <MoodBar score={gameState.moodScore} />
          <ScoreChangeIndicator change={scoreChange} />
        </div>
      </div>

      {/* Scene hint */}
      <div className="shrink-0 px-5 pb-2">
        <div className="text-[11px] text-center text-brown-muted/60 py-1.5 px-3 rounded-lg bg-cream-dark/40">
          {gameState.scenario.title} &mdash; {gameState.scenario.description}
        </div>
      </div>

      {/* Chat + Options scrollable area */}
      <div className="flex-1 overflow-y-auto px-5 py-3">
        {isInitializing ? (
          <TypingIndicator parentRole={gameState.role} />
        ) : (
          <>
            {gameState.messages.map((msg, i) => (
              <ChatBubble key={i} message={msg} parentRole={gameState.role} />
            ))}
            {isLoading && <TypingIndicator parentRole={gameState.role} />}
          </>
        )}
        <div ref={chatEndRef} />

        {/* Options area - inside scroll */}
        {!isLoading && !isInitializing && !gameState.isFinished && gameState.currentOptions.length > 0 && (
          <div className="mt-4 mb-2 fade-up">
            <OptionCards
              options={gameState.currentOptions}
              onSelect={handleOptionSelect}
              disabled={isLoading}
            />
          </div>
        )}

        {gameState.isFinished && (
          <div className="text-center text-[13px] text-brown-muted py-4">
            对话结束，正在生成结果...
          </div>
        )}
        <div ref={optionsEndRef} />
      </div>
    </div>
  );
}

function getDefaultOptions(): Option[] {
  return [
    { text: '对不起，我知道错了，我以后一定改', scoreChange: 10 },
    { text: '妈妈/爸爸你别生气了，我给你捶捶背', scoreChange: 12 },
    { text: '可是我不是故意的嘛...', scoreChange: -8 },
    { text: '哦...（低头不说话）', scoreChange: -5 },
    { text: '那我离家出走好了！我带上我的小恐龙！', scoreChange: -15 },
    { text: '你先消消气，我去给你倒杯水？', scoreChange: -6 },
  ];
}
