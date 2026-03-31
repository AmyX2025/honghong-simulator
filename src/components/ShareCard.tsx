import { useRef, useCallback } from 'react';
import type { ParentRole, Scenario } from '../services/types';

interface ShareCardProps {
  role: ParentRole;
  scenario: Scenario;
  finalScore: number;
  monologue: string;
}

export function ShareCard({ role, scenario, finalScore, monologue }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const getGrade = () => {
    if (finalScore >= 80) return { label: '哄娃达人', color: '#5B8268' };
    if (finalScore >= 60) return { label: '成功哄好了', color: '#D4715A' };
    return { label: '还需要加油', color: '#C4553A' };
  };

  const grade = getGrade();

  const generateImage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 750;
    const h = 1000;
    canvas.width = w;
    canvas.height = h;

    // Background
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, '#FDF6EC');
    gradient.addColorStop(1, '#F5EDE0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Decorative border
    ctx.strokeStyle = '#E8C4B8';
    ctx.lineWidth = 3;
    roundRect(ctx, 30, 30, w - 60, h - 60, 24);
    ctx.stroke();

    // Inner decorative line
    ctx.strokeStyle = 'rgba(232, 196, 184, 0.3)';
    ctx.lineWidth = 1;
    roundRect(ctx, 45, 45, w - 90, h - 90, 18);
    ctx.stroke();

    // Title
    ctx.fillStyle = '#C4553A';
    ctx.font = '44px ZCOOL KuaiLe, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('哄哄模拟器', w / 2, 110);

    // Subtitle
    ctx.fillStyle = '#8B6E5A';
    ctx.font = '22px Noto Sans SC, sans-serif';
    const parentName = role === 'mom' ? '妈妈' : '爸爸';
    ctx.fillText(`场景：${scenario.title}  ·  哄${parentName}`, w / 2, 155);

    // Divider
    ctx.strokeStyle = '#E8C4B8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(120, 180);
    ctx.lineTo(w - 120, 180);
    ctx.stroke();

    // Score circle
    const centerX = w / 2;
    const centerY = 310;
    const radius = 85;

    // Circle background
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(232, 196, 184, 0.2)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = grade.color;
    ctx.stroke();

    // Score
    ctx.fillStyle = grade.color;
    ctx.font = 'bold 64px ZCOOL KuaiLe, sans-serif';
    ctx.fillText(`${finalScore}`, centerX, centerY + 18);
    ctx.font = '20px Noto Sans SC, sans-serif';
    ctx.fillText('分', centerX, centerY + 50);

    // Grade
    ctx.font = 'bold 28px Noto Sans SC, sans-serif';
    ctx.fillStyle = grade.color;
    ctx.fillText(grade.label, w / 2, 440);

    // Monologue section
    ctx.fillStyle = 'rgba(250, 243, 232, 0.8)';
    roundRect(ctx, 70, 480, w - 140, 220, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 196, 184, 0.5)';
    ctx.lineWidth = 1;
    roundRect(ctx, 70, 480, w - 140, 220, 16);
    ctx.stroke();

    // Quote mark
    ctx.fillStyle = '#E8947A';
    ctx.font = '48px serif';
    ctx.textAlign = 'left';
    ctx.fillText('"', 90, 525);

    ctx.fillStyle = '#5C3D2E';
    ctx.font = '18px Noto Sans SC, sans-serif';
    ctx.textAlign = 'left';
    const lines = wrapText(ctx, monologue, w - 200);
    lines.forEach((line, i) => {
      ctx.fillText(line, 105, 555 + i * 32);
    });

    // Section label
    ctx.fillStyle = '#A08878';
    ctx.font = '16px Noto Sans SC, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('— 孩子的心里话 —', w / 2, 730);

    // Footer
    ctx.fillStyle = '#C4553A';
    ctx.font = '20px Noto Sans SC, sans-serif';
    ctx.fillText('你也来试试，能哄好你的爸爸/妈妈吗？', w / 2, 820);

    // QR placeholder
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, w / 2 - 45, 850, 90, 90, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(92, 61, 46, 0.15)';
    ctx.lineWidth = 1;
    roundRect(ctx, w / 2 - 45, 850, 90, 90, 8);
    ctx.stroke();
    ctx.fillStyle = '#A08878';
    ctx.font = '13px Noto Sans SC, sans-serif';
    ctx.fillText('二维码', w / 2, 902);
  }, [role, scenario, finalScore, monologue, grade]);

  const downloadImage = () => {
    generateImage();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `哄哄模拟器-${finalScore}分.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div>
      <canvas ref={canvasRef} className="hidden" />
      <button
        onClick={downloadImage}
        className="w-full py-3.5 rounded-2xl font-medium text-[14px] text-white transition-all duration-200 shadow-md hover:shadow-lg active:scale-[0.98]"
        style={{ background: 'linear-gradient(135deg, #C4553A, #D4715A)' }}
      >
        <span className="flex items-center justify-center gap-2">
          <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M10 3v10M6 9l4 4 4-4M4 15h12" />
          </svg>
          生成分享卡片并下载
        </span>
      </button>
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let currentLine = '';
  for (const char of text) {
    const testLine = currentLine + char;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = char;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines.slice(0, 5);
}
