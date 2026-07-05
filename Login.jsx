import { useRef } from 'react';

export default function TrackUploader({ onFile }) {
  const inputRef = useRef(null);

  return (
    <div
      onClick={() => inputRef.current?.click()}
      className="rounded-2xl border-2 border-dashed border-ink/20 hover:border-ember/60 transition-colors p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-white/30 min-h-[128px]"
    >
      <span className="text-2xl mb-1">＋</span>
      <span className="text-sm text-ink/60">Add a track</span>
      <span className="text-[11px] text-ink/40 mt-1">MP3, WAV, FLAC, M4A</span>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
