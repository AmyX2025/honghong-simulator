import { useState, useEffect } from 'react';
import type { GameState } from '../services/types';
import { generateMonologue } from '../services/llm';
import { ShareCard } from '../components/ShareCard';

interface ResultPageProps {
  gameState: GameState;
  onRestart: () => void;
}

function ResultIllustration({ score }: { score: number }) {
  const happy = score >= 60;
  return (
    <svg viewBox="0 0 160 120" className="w-40 mx-auto">
      {/* Parent and child together */}
      <circle cx="70" cy="50" r="22" fill="#F2C9A3" />
      <ellipse cx="70" cy="32" rx="16" ry="13" fill="#5C3D2E" />
      <ellipse cx="58" cy="48" rx="5" ry="10" fill="#5C3D2E" />
      <ellipse cx="82" cy="48" rx="5" ry="10" fill="#5C3D2E" />
      <circle cx="64" cy="52" r="2" fill="#5C3D2E" />
      <circle cx="76" cy="52" r="2" fill="#5C3D2E" />
      {happy && <>
        <circle cx="59" cy="56" r="3.5" fill="#E8947A" opacity="0.3" />
        <circle cx="81" cy="56" r="3.5" fill="#E8947A" opacity="0.3" />
      </>}
      <path d={happy ? 'M64 60 Q70 65 76 60' : 'M64 60 Q70 58 76 60'}
        fill="none" stroke={happy ? '#7BA387' : '#C4553A'} strokeWidth="2" strokeLinecap="round" />
      <rect x="58" y="74" width="24" height="30" rx="4" fill="#B5A3C7" />

      {/* Child - close to parent if happy */}
      <g transform={happy ? 'translate(0, 0)' : 'translate(10, 0)'}>
        <circle cx="110" cy="62" r="14" fill="#F2C9A3" />
        <ellipse cx="110" cy="52" rx="10" ry="8" fill="#5C3D2E" />
        <circle cx="106" cy="63" r="1.5" fill="#5C3D2E" />
        <circle cx="114" cy="63" r="1.5" fill="#5C3D2E" />
        <circle cx="103" cy="66" r="2.5" fill="#E8947A" opacity="0.3" />
        <circle cx="117" cy="66" r="2.5" fill="#E8947A" opacity="0.3" />
        <path d={happy ? 'M107 69 Q110 72 113 69' : 'M107 70 Q110 68 113 70'}
          fill="none" stroke={happy ? '#7BA387' : '#8B6E5A'} strokeWidth="1.5" strokeLinecap="round" />
        <rect x="103" y="77" width="14" height="20" rx="3" fill="#7BA387" opacity="0.8" />
      </g>

      {/* Hearts if happy */}
      {happy && (
        <g opacity="0.5" className="gentle-float">
          <path d="M90 30 C90 26 95 24 95 28 C95 24 100 26 100 30 C100 35 95 38 95 38 C95 38 90 35 90 30Z" fill="#E8947A" />
          <path d="M115 35 C115 33 117 32 117 34 C117 32 119 33 119 35 C119 37 117 39 117 39 C117 39 115 37 115 35Z" fill="#E8947A" />
        </g>
      )}
    </svg>
  );
}

export function ResultPage({ gameState, onRestart }: ResultPageProps) {
  const [monologue, setMonologue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showScore, setShowScore] = useState(false);

  const parentName = gameState.role === 'mom' ? '妈妈' : '爸爸';
  const score = gameState.moodScore;

  const getResult = () => {
    if (score >= 80) return {
      title: '太棒了!',
      subtitle: `${parentName}不但消气了，还很开心!`,
      color: '#5B8268',
      bgColor: '#B5D4BC',
    };
    if (score >= 60) return {
      title: '成功了!',
      subtitle: `${parentName}没那么生气了`,
      color: '#D4715A',
      bgColor: '#F2B5A0',
    };
    return {
      title: '还需要加油...',
      subtitle: `${parentName}还是有点生气`,
      color: '#C4553A',
      bgColor: '#E8C4B8',
    };
  };

  const result = getResult();

  useEffect(() => {
    setTimeout(() => setShowScore(true), 400);
    const loadMonologue = async () => {
      try {
        const res = await generateMonologue(gameState.role, gameState.scenario, gameState.messages, score);
        setMonologue(res.monologue);
      } catch {
        setMonologue('我也想做个乖孩子，可有时候真的好难...希望爸爸妈妈能多一点耐心。');
      } finally {
        setIsLoading(false);
      }
    };
    loadMonologue();
  }, []);

  return (
    <div className="min-h-screen flex flex-col px-5 pt-8 pb-8">
      {/* Illustration */}
      <div className="fade-up">
        <ResultIllustration score={score} />
      </div>

      {/* Title */}
      <div className="text-center mt-4 fade-up fade-up-delay-1">
        <h1 className="font-display text-3xl" style={{ color: result.color }}>{result.title}</h1>
        <p className="text-[13px] text-brown-muted mt-1">{result.subtitle}</p>
      </div>

      {/* Score */}
      {showScore && (
        <div className="flex justify-center mt-6 fade-up fade-up-delay-2">
          <div className="relative">
            {/* Score circle */}
            <div
              className="score-pop w-28 h-28 rounded-full flex flex-col items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${result.bgColor}, ${result.bgColor}dd)` }}
            >
              <span className="font-display text-4xl" style={{ color: result.color }}>{score}</span>
              <span className="text-[11px] text-brown-muted -mt-1">分</span>
            </div>
            {/* Arrow from 35 to score */}
            <div className="absolute -left-20 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              <span className="text-[12px] text-brown-muted/50 bg-cream-dark px-2 py-0.5 rounded-md">35</span>
              <svg viewBox="0 0 24 8" className="w-6 h-3" fill="none" stroke="var(--color-brown-muted)" strokeWidth="1" opacity="0.3">
                <path d="M0 4h20M17 1l3 3-3 3" />
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Child's monologue */}
      <div className="mt-8 fade-up fade-up-delay-3">
        <div className="flex items-center gap-2 mb-3">
          <svg viewBox="0 0 20 20" className="w-4 h-4">
            <path d="M4 10 Q4 4 10 4 Q16 4 16 10 Q16 14 12 15 L10 18 L9 15 Q4 14 4 10Z"
              fill="none" stroke="var(--color-coral)" strokeWidth="1.5" />
          </svg>
          <span className="text-[12px] font-medium text-brown-muted tracking-wider">孩子的心里话</span>
        </div>
        <div className="paper-card rounded-2xl px-5 py-4">
          {isLoading ? (
            <div className="flex items-center gap-2 py-2">
              <div className="h-3 w-full shimmer-loading rounded" />
            </div>
          ) : (
            <p className="text-[14px] text-brown leading-relaxed italic">"{monologue}"</p>
          )}
        </div>
      </div>

      {/* Reflection */}
      <div className="mt-5 fade-up fade-up-delay-4 px-5 py-4 rounded-2xl" style={{ background: 'var(--color-lavender-light)', opacity: 0.8 }}>
        <p className="text-[13px] text-brown-light leading-relaxed text-center">
          {score >= 60
            ? '即使成功哄好了，孩子在这个过程中也承受了很多。下次发火之前，请想想孩子的感受。'
            : '哄好一个大人真的不容易。这就是你的孩子每次被批评时面对的处境。'
          }
        </p>
      </div>

      {/* Spacer */}
      <div className="flex-1 min-h-4" />

      {/* Actions */}
      <div className="mt-6 space-y-3">
        {!isLoading && monologue && (
          <ShareCard role={gameState.role} scenario={gameState.scenario} finalScore={score} monologue={monologue} />
        )}
        <button
          onClick={onRestart}
          className="w-full py-3.5 rounded-2xl text-[14px] font-medium text-brown-muted transition-all duration-200 paper-card hover:shadow-md active:scale-[0.98]"
        >
          再试一次
        </button>
      </div>
    </div>
  );
}
