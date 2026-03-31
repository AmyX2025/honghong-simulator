import { useState } from 'react';
import type { ParentRole, Scenario } from '../services/types';
import { presetScenarios, createCustomScenario } from '../data/scenarios';

interface HomePageProps {
  onStart: (role: ParentRole, scenario: Scenario) => void;
}

function HeroIllustration() {
  return (
    <svg viewBox="0 0 200 140" className="w-48 mx-auto mb-2 gentle-float">
      {/* Sofa */}
      <rect x="30" y="80" width="140" height="40" rx="12" fill="#E8C4B8" />
      <rect x="25" y="70" width="30" height="50" rx="8" fill="#D4A08E" />
      <rect x="145" y="70" width="30" height="50" rx="8" fill="#D4A08E" />
      {/* Parent figure */}
      <circle cx="90" cy="55" r="16" fill="#F2C9A3" />
      <ellipse cx="90" cy="42" rx="12" ry="10" fill="#5C3D2E" />
      <circle cx="85" cy="56" r="1.5" fill="#5C3D2E" />
      <circle cx="95" cy="56" r="1.5" fill="#5C3D2E" />
      <line x1="83" y1="51" x2="89" y2="53" stroke="#5C3D2E" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="91" y1="53" x2="97" y2="51" stroke="#5C3D2E" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M85 62 Q90 65 95 62" fill="none" stroke="#C4553A" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="78" y="72" width="24" height="28" rx="4" fill="#B5A3C7" />
      {/* Anger symbols */}
      <g opacity="0.6">
        <path d="M120 35 L128 30 L124 38 L132 33" fill="none" stroke="#C4553A" strokeWidth="2" strokeLinecap="round" />
        <path d="M60 40 L55 33 L63 37 L58 30" fill="none" stroke="#C4553A" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      {/* Child figure - small, to the side */}
      <circle cx="145" cy="68" r="10" fill="#F2C9A3" />
      <ellipse cx="145" cy="60" rx="8" ry="7" fill="#5C3D2E" />
      <circle cx="142" cy="69" r="1.2" fill="#5C3D2E" />
      <circle cx="148" cy="69" r="1.2" fill="#5C3D2E" />
      <circle cx="139" cy="72" r="2" fill="#E8947A" opacity="0.3" />
      <circle cx="151" cy="72" r="2" fill="#E8947A" opacity="0.3" />
      <path d="M143 74 Q145 73 147 74" fill="none" stroke="#8B6E5A" strokeWidth="1" strokeLinecap="round" />
      <rect x="138" y="79" width="14" height="18" rx="3" fill="#7BA387" opacity="0.8" />
      {/* Speech bubble from parent */}
      <path d="M108 45 Q108 35 118 35 L130 35 Q138 35 138 45 L138 50 Q138 55 130 55 L115 55 L110 62 L112 55 Q108 55 108 50 Z"
        fill="white" stroke="#E8C4B8" strokeWidth="1" />
      <text x="123" y="48" textAnchor="middle" fontSize="10" fill="#C4553A" fontWeight="bold">!</text>
    </svg>
  );
}

export function HomePage({ onStart }: HomePageProps) {
  const [role, setRole] = useState<ParentRole>('mom');
  const [selectedId, setSelectedId] = useState<string>(presetScenarios[0].id);
  const [customText, setCustomText] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  const handleStart = () => {
    if (isCustom) {
      if (!customText.trim()) return;
      onStart(role, createCustomScenario(customText.trim()));
    } else {
      const scenario = presetScenarios.find(s => s.id === selectedId);
      if (scenario) onStart(role, scenario);
    }
  };

  const selectedScenario = presetScenarios.find(s => s.id === selectedId);

  return (
    <div className="min-h-screen flex flex-col px-5 pt-10 pb-8">
      {/* Hero */}
      <div className="stagger-in stagger-in-1">
        <HeroIllustration />
        <h1 className="font-display text-4xl text-terracotta text-center tracking-wide">
          哄哄模拟器
        </h1>
        <p className="text-brown-muted text-[13px] leading-relaxed text-center mt-3 max-w-[260px] mx-auto">
          扮演孩子的角色，试着哄好生气的爸爸妈妈<br />
          <span className="text-coral">感受一下，被批评的孩子有多不容易</span>
        </p>
      </div>

      {/* Divider */}
      <div className="my-6 flex items-center gap-3 stagger-in stagger-in-2">
        <div className="flex-1 h-px bg-brown/8" />
        <span className="text-[11px] text-brown-muted tracking-widest uppercase">选择对象</span>
        <div className="flex-1 h-px bg-brown/8" />
      </div>

      {/* Role Selection */}
      <div className="flex gap-3 stagger-in stagger-in-2">
        {(['mom', 'dad'] as const).map((r) => {
          const isMom = r === 'mom';
          const selected = role === r;
          return (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-5 rounded-2xl text-center transition-all duration-300 relative overflow-hidden ${
                selected
                  ? 'shadow-lg scale-[1.02]'
                  : 'hover:scale-[1.01]'
              }`}
              style={{
                background: selected
                  ? (isMom ? 'linear-gradient(135deg, #F5DED6, #E8C4B8)' : 'linear-gradient(135deg, #D6E8F0, #B8D4E3)')
                  : 'var(--color-paper)',
                border: selected
                  ? `2px solid ${isMom ? '#E8947A' : '#7BA387'}`
                  : '2px solid transparent',
              }}
            >
              <svg viewBox="0 0 48 48" className="w-12 h-12 mx-auto mb-1">
                <circle cx="24" cy="24" r="20" fill="#F2C9A3" />
                {isMom ? (
                  <>
                    <ellipse cx="24" cy="14" rx="16" ry="12" fill="#5C3D2E" />
                    <ellipse cx="12" cy="24" rx="5" ry="9" fill="#5C3D2E" />
                    <ellipse cx="36" cy="24" rx="5" ry="9" fill="#5C3D2E" />
                  </>
                ) : (
                  <path d="M6 22 Q6 8 24 8 Q42 8 42 22" fill="#3D2E1E" />
                )}
                <circle cx="18" cy="26" r="2" fill="#5C3D2E" />
                <circle cx="30" cy="26" r="2" fill="#5C3D2E" />
                <path d={selected ? 'M19 33 Q24 36 29 33' : 'M19 33 Q24 30 29 33'}
                  fill="none" stroke={selected ? '#7BA387' : '#C4553A'} strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span className="text-sm font-medium text-brown">{isMom ? '妈妈' : '爸爸'}</span>
            </button>
          );
        })}
      </div>

      {/* Scenario Section */}
      <div className="my-6 flex items-center gap-3 stagger-in stagger-in-3">
        <div className="flex-1 h-px bg-brown/8" />
        <span className="text-[11px] text-brown-muted tracking-widest uppercase">选择场景</span>
        <div className="flex-1 h-px bg-brown/8" />
      </div>

      <div className="stagger-in stagger-in-3">
        {/* Tab toggle */}
        <div className="flex p-1 rounded-xl bg-cream-dark/80 mb-4">
          <button
            onClick={() => setIsCustom(false)}
            className={`flex-1 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
              !isCustom
                ? 'bg-terracotta text-white shadow-sm'
                : 'text-brown-muted hover:text-brown'
            }`}
          >
            经典场景
          </button>
          <button
            onClick={() => setIsCustom(true)}
            className={`flex-1 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 ${
              isCustom
                ? 'bg-terracotta text-white shadow-sm'
                : 'text-brown-muted hover:text-brown'
            }`}
          >
            自定义场景
          </button>
        </div>

        {isCustom ? (
          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="描述你遇到的场景，比如：孩子偷偷玩游戏被发现了..."
            className="w-full h-28 px-4 py-3 rounded-2xl paper-card text-sm text-brown placeholder-brown-muted/50 resize-none focus:outline-none focus:ring-2 focus:ring-terracotta/20 transition-all"
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 max-h-[240px] overflow-y-auto -mx-1 px-1">
              {presetScenarios.map((s) => {
                const selected = selectedId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className={`py-3 px-3.5 rounded-xl text-left transition-all duration-200 ${
                      selected
                        ? 'bg-terracotta text-white shadow-md scale-[1.02]'
                        : 'paper-card text-brown-light hover:text-brown hover:shadow-sm'
                    }`}
                  >
                    <span className="text-[13px] font-medium">{s.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Preview */}
            {selectedScenario && (
              <div className="mt-4 px-4 py-3 rounded-xl bg-cream-dark/60 border-l-3 border-coral">
                <p className="text-[13px] text-brown-muted leading-relaxed">{selectedScenario.description}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Spacer */}
      <div className="flex-1 min-h-6" />

      {/* Start button */}
      <div className="stagger-in stagger-in-4">
        <button
          onClick={handleStart}
          disabled={isCustom && !customText.trim()}
          className="w-full py-4 rounded-2xl font-display text-lg tracking-wide text-white transition-all duration-200 shadow-lg hover:shadow-xl active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
          style={{
            background: 'linear-gradient(135deg, #C4553A, #D4715A)',
          }}
        >
          开始哄{role === 'mom' ? '妈妈' : '爸爸'}
        </button>
        <p className="mt-3 text-[11px] text-brown-muted/60 text-center">
          7轮对话 &middot; 把情绪从40分以下提升到60分以上
        </p>
      </div>
    </div>
  );
}
