import { useEffect, useRef, useState } from 'react';

export default function MixerChannel({ track, isActive, onSelect, onRemove }) {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.85);
  const [pan, setPan] = useState(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      const data = track.getWaveform();
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      ctx.strokeStyle = '#E8895B';
      ctx.lineWidth = 2;
      const sliceWidth = width / data.length;
      let x = 0;
      for (let i = 0; i < data.length; i++) {
        const v = data[i] / 128.0;
        const y = (v * height) / 2;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        x += sliceWidth;
      }
      ctx.stroke();
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [track]);

  const togglePlay = () => {
    if (isPlaying) {
      track.pause();
      setIsPlaying(false);
    } else {
      track.onEnded = () => setIsPlaying(false);
      track.play();
      setIsPlaying(true);
    }
  };

  return (
    <div
      onClick={() => onSelect(track)}
      className={`rounded-2xl p-4 cursor-pointer transition-all border ${
        isActive ? 'bg-ink text-sand border-ink' : 'bg-white/60 border-white/60 hover:bg-white/80 text-ink'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium truncate max-w-[140px]">{track.label}</span>
        <button
          onClick={(e) => { e.stopPropagation(); onRemove(track); }}
          className={`text-xs ${isActive ? 'text-sand/50 hover:text-sand' : 'text-ink/40 hover:text-ink'}`}
        >
          ✕
        </button>
      </div>

      <canvas ref={canvasRef} width={220} height={40} className="w-full h-10 mb-3 opacity-80" />

      <div className="flex items-center gap-3">
        <button
          onClick={(e) => { e.stopPropagation(); togglePlay(); }}
          className={`w-9 h-9 rounded-full flex items-center justify-center text-sm shrink-0 ${
            isActive ? 'bg-ember text-ink' : 'bg-ink text-sand'
          }`}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>

        <div className="flex-1">
          <input
            type="range"
            className="h-slider w-full"
            min={0}
            max={1.2}
            step={0.01}
            value={volume}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => { const v = Number(e.target.value); setVolume(v); track.setVolume(v); }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-2">
        <span className={`text-[10px] ${isActive ? 'text-sand/50' : 'text-ink/40'}`}>L</span>
        <input
          type="range"
          className="h-slider flex-1"
          min={-1}
          max={1}
          step={0.05}
          value={pan}
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => { const v = Number(e.target.value); setPan(v); track.setPan(v); }}
        />
        <span className={`text-[10px] ${isActive ? 'text-sand/50' : 'text-ink/40'}`}>R</span>
      </div>
    </div>
  );
}
