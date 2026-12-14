import { useEffect, useState } from 'react';
import { FastForward, RotateCcw } from 'lucide-react';

interface TimeClockWidgetProps {
  simulatedOffsetHours: number;
  onAdvanceTwoHours: () => void;
  onResetClock: () => void;
}

function formatDigitalClock(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(new Date(ms));
}

function formatShortDate(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(new Date(ms));
}

export function TimeClockWidget({
  simulatedOffsetHours,
  onAdvanceTwoHours,
  onResetClock,
}: TimeClockWidgetProps) {
  const [liveMs, setLiveMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLiveMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const effectiveMs = liveMs + simulatedOffsetHours * 3600 * 1000;
  const dateObj = new Date(effectiveMs);
  const hours = dateObj.getHours();
  const minutes = dateObj.getMinutes();
  const seconds = dateObj.getSeconds();

  // Include simulatedOffsetHours revolutions so clicking "+2 Hours" visibly sweeps the hands forward!
  const baseLiveDate = new Date(liveMs);
  const liveHours = baseLiveDate.getHours();
  const liveMinutes = baseLiveDate.getMinutes();

  const hourAngle = ((liveHours % 12) + liveMinutes / 60 + simulatedOffsetHours) * 30;
  const minuteAngle = liveMinutes * 6 + simulatedOffsetHours * 360;
  const secondAngle = seconds * 6;

  const isSimulated = simulatedOffsetHours > 0;

  return (
    <div
      className={`flex w-full sm:w-auto max-w-full flex-wrap items-center gap-2 border px-2 py-1 transition-colors ${
        isSimulated
          ? 'border-[#FACC15] bg-[#181404]'
          : 'border-neutral-800 bg-[#101010]'
      }`}
      aria-label="Time Simulator Clock Widget"
    >
      {/* Compact Analog Clock Dial with Moving Hands */}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 40 40"
          className="h-8 w-8"
          aria-hidden="true"
        >
          <circle
            cx="20"
            cy="20"
            r="18"
            fill="#070707"
            stroke={isSimulated ? '#FACC15' : '#525252'}
            strokeWidth="1.5"
          />
          {/* 12-hour tick marks */}
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = idx * 30;
            const isCardinal = idx % 3 === 0;
            return (
              <line
                key={idx}
                x1="20"
                y1={isCardinal ? '3.5' : '4.5'}
                x2="20"
                y2={isCardinal ? '6.5' : '6'}
                stroke={isCardinal ? '#FACC15' : '#737373'}
                strokeWidth={isCardinal ? '1.5' : '1'}
                transform={`rotate(${angle} 20 20)`}
              />
            );
          })}

          {/* Hour Hand (sweeps +60deg per +2h click) */}
          <g
            style={{
              transform: `rotate(${hourAngle}deg)`,
              transformOrigin: '20px 20px',
              transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <line
              x1="20"
              y1="20"
              x2="20"
              y2="10.5"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>

          {/* Minute Hand (sweeps 2 full 360deg spins per +2h click) */}
          <g
            style={{
              transform: `rotate(${minuteAngle}deg)`,
              transformOrigin: '20px 20px',
              transition: 'transform 750ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <line
              x1="20"
              y1="20"
              x2="20"
              y2="6.8"
              stroke="#FACC15"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </g>

          {/* Ticking Second Hand */}
          <g
            style={{
              transform: `rotate(${secondAngle}deg)`,
              transformOrigin: '20px 20px',
            }}
          >
            <line
              x1="20"
              y1="22"
              x2="20"
              y2="6.5"
              stroke="#34D399"
              strokeWidth="0.9"
            />
          </g>

          <circle cx="20" cy="20" r="2" fill="#FACC15" />
        </svg>
      </div>

      {/* Digital Readout */}
      <div className="leading-tight pr-0.5">
        <div className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider">
          <span className={isSimulated ? 'text-[#FACC15]' : 'text-emerald-400'}>
            {isSimulated ? `SIM +${simulatedOffsetHours}H` : 'LIVE CLOCK'}
          </span>
          <span className="text-neutral-600" aria-hidden="true">
            ·
          </span>
          <span className="text-neutral-400 tabular-nums">{formatShortDate(effectiveMs)}</span>
        </div>
        <div
          data-testid="digital-clock-readout"
          className="font-mono text-xs font-bold tabular-nums text-white"
        >
          {formatDigitalClock(effectiveMs)}
        </div>
      </div>

      {/* +2 Hours & Reset Clock Buttons */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onAdvanceTwoHours}
          className="inline-flex items-center gap-1 bg-[#FACC15] px-2 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-black transition-colors hover:bg-yellow-300 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
        >
          <FastForward className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>+2 Hours</span>
        </button>

        <button
          type="button"
          onClick={onResetClock}
          className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
            isSimulated
              ? 'border-[#FACC15]/70 bg-[#121212] text-[#FACC15] hover:bg-[#FACC15] hover:text-black'
              : 'border-neutral-700 bg-[#121212] text-neutral-300 hover:border-neutral-500 hover:text-white'
          }`}
        >
          <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>Reset Clock</span>
        </button>
      </div>
    </div>
  );
}
