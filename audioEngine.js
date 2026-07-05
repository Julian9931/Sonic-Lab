import { useEffect, useRef, useState } from 'react';
import { AudioEngine, EQ_BANDS } from '../lib/audioEngine';
import { logout } from '../lib/auth';
import MixerChannel from './MixerChannel';
import TrackUploader from './TrackUploader';
import EqualizerPanel from './EqualizerPanel';

export default function Dashboard({ user, onLogout }) {
  const engineRef = useRef(null);
  const [tracks, setTracks] = useState([]);
  const [activeTrack, setActiveTrack] = useState(null);
  const [eqValues, setEqValues] = useState(Array(EQ_BANDS.length).fill(0));
  const [bassBoost, setBassBoost] = useState(0);
  const [masterVolume, setMasterVolume] = useState(0.9);

  useEffect(() => {
    engineRef.current = new AudioEngine();
    return () => engineRef.current?.context.close();
  }, []);

  const handleFile = async (file) => {
    await engineRef.current.resume();
    const track = engineRef.current.addTrack(file.name.replace(/\.[^/.]+$/, ''));
    await track.loadFile(file);
    track.setBassBoost(bassBoost);
    eqValues.forEach((db, i) => track.setEqBand(i, db));
    setTracks((prev) => [...prev, track]);
    setActiveTrack(track);
  };

  const removeTrack = (track) => {
    engineRef.current.removeTrack(track);
    setTracks((prev) => prev.filter((t) => t !== track));
    if (activeTrack === track) setActiveTrack(null);
  };

  // EQ + bass boost apply to whichever track is selected. To make a preset
  // "global," this same setter loop could be applied to every track — kept
  // per-track here so tracks in a mix can be voiced differently.
  const applyEqToActive = (index, db) => {
    const next = [...eqValues];
    next[index] = db;
    setEqValues(next);
    activeTrack?.setEqBand(index, db);
  };

  const applyBassBoostToActive = (db) => {
    setBassBoost(db);
    activeTrack?.setBassBoost(db);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-sand via-clay to-sand relative overflow-hidden">
      <div className="absolute -top-32 -left-20 w-[380px] h-[380px] rounded-full bg-ember/40 blur-[110px]" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-white/40 blur-[90px]" />

      <header className="relative flex items-center justify-between px-8 py-6">
        <span className="font-display text-xl text-ink">Sonic Lab</span>
        <div className="flex items-center gap-4">
          <span className="text-sm text-ink/60">{user?.name}</span>
          <button
            onClick={onLogout}
            className="text-xs px-4 py-2 rounded-full bg-ink text-sand hover:bg-ink/90"
          >
            Log out
          </button>
        </div>
      </header>

      <main className="relative px-8 pb-16 grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-8 max-w-6xl mx-auto">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl text-ink">Mixer</h2>
            <div className="flex items-center gap-2 w-40">
              <span className="text-[11px] text-ink/50">Master</span>
              <input
                type="range"
                className="h-slider flex-1"
                min={0}
                max={1.2}
                step={0.01}
                value={masterVolume}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setMasterVolume(v);
                  engineRef.current.setMasterVolume(v);
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {tracks.map((track) => (
              <MixerChannel
                key={track.label + Math.random()}
                track={track}
                isActive={activeTrack === track}
                onSelect={setActiveTrack}
                onRemove={removeTrack}
              />
            ))}
            <TrackUploader onFile={handleFile} />
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink mb-4">
            {activeTrack ? `Tuning “${activeTrack.label}”` : 'Select a track to tune it'}
          </h2>
          <EqualizerPanel
            eqValues={eqValues}
            onEqChange={applyEqToActive}
            bassBoost={bassBoost}
            onBassBoostChange={applyBassBoostToActive}
          />

          <div className="mt-6 rounded-2xl bg-ink text-sand px-6 py-5">
            <p className="font-display text-lg mb-1">A note on hardware</p>
            <p className="text-sm text-sand/70 leading-relaxed">
              Sonic Lab shapes the signal before it leaves your device — EQ,
              bass response, and peak limiting so nothing clips. The final
              sound still depends on your earphones, headset, or Bluetooth
              speaker's own drivers and codec. Better tuning, same hardware
              ceiling.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
