import { useEffect, useState } from 'react';

interface MoodBarProps {
  score: number;
  maxScore?: number;
}

function MoodFace({ score }: { score: number }) {
  const eyebrowAngle = score < 40 ? 15 : score < 60 ? 5 : score < 80 ? -3 : -8;
  const mouthCurve = score < 40 ? 8 : score < 60 ? 2 : score < 80 ? -4 : -10;
  const faceColor = score < 40 ? '#C4553A' : score < 60 ? '#D4A03C' : score < 80 ? '#E8947A' : '#7BA387';
  const cheekOpacity = score >= 60 ? 0.3 : 0;

  return (
    <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0" style={{ filter: `drop-shadow(0 1px 3px ${faceColor}40)` }}>
      <circle cx="24" cy="24" r="22" fill={faceColor} opacity="0.12" />
      <circle cx="24" cy="24" r="17" fill={faceColor} opacity="0.15" />
      <circle cx="14" cy="28" r="4" fill="#E8947A" opacity={cheekOpacity} />
      <circle cx="34" cy="28" r="4" fill="#E8947A" opacity={cheekOpacity} />
      <circle cx="17" cy="22" r="2.5" fill={faceColor} />
      <circle cx="31" cy="22" r="2.5" fill={faceColor} />
      <line x1="13" y1={17 - eyebrowAngle * 0.3} x2="21" y2={17 + eyebrowAngle * 0.3}
        stroke={faceColor} strokeWidth="2" strokeLinecap="round" />
      <line x1="27" y1={17 + eyebrowAngle * 0.3} x2="35" y2={17 - eyebrowAngle * 0.3}
        stroke={faceColor} strokeWidth="2" strokeLinecap="round" />
      <path d={`M 17 32 Q 24 ${32 + mouthCurve} 31 32`}
        fill="none" stroke={faceColor} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MoodBar({ score, maxScore = 100 }: MoodBarProps) {
  const [displayScore, setDisplayScore] = useState(score);

  useEffect(() => {
    const start = displayScore;
    const diff = score - start;
    if (diff === 0) return;
    const duration = 600;
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(start + diff * eased));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score]);

  const percentage = (displayScore / maxScore) * 100;

  const getBarColor = () => {
    if (displayScore < 40) return '#C4553A';
    if (displayScore < 60) return '#D4A03C';
    if (displayScore < 80) return '#E8947A';
    return '#7BA387';
  };

  const getLabel = () => {
    if (displayScore < 40) return '非常生气';
    if (displayScore < 60) return '还在气头上';
    if (displayScore < 80) return '开始消气了';
    return '心情不错了';
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <MoodFace score={displayScore} />
          <span className="text-[13px] font-medium" style={{ color: getBarColor() }}>{getLabel()}</span>
        </div>
        <span className="text-xl font-display tabular-nums" style={{ color: getBarColor() }}>
          {displayScore}<span className="text-[11px] font-sans ml-0.5 opacity-50">分</span>
        </span>
      </div>
      <div className="w-full h-2 bg-brown/6 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${displayScore < 40 ? 'mood-pulse' : ''}`}
          style={{
            width: `${percentage}%`,
            background: `linear-gradient(90deg, ${getBarColor()}aa, ${getBarColor()})`,
          }}
        />
      </div>
    </div>
  );
}
