import React, { useState } from 'react';
import GlassCard from './ui/GlassCard';
import ControlButton from './ui/ControlButton';
import { useAppStore } from '../store/appStore';
import type { SignPipeline } from '../hooks/useSignPipeline';

interface TeachPanelProps {
  pipeline: SignPipeline;
}

/** Teach the app your own signs: show a sign, name it, record it. Only taught signs are recognized. */
const TeachPanel: React.FC<TeachPanelProps> = ({ pipeline }) => {
  const counts = useAppStore((s) => s.teachCounts);
  const recording = useAppStore((s) => s.recording);
  const handStatus = useAppStore((s) => s.handStatus);
  const cameraStatus = useAppStore((s) => s.cameraStatus);
  const [name, setName] = useState('');

  const label = name.trim().toUpperCase();
  const ready = cameraStatus === 'active' && handStatus === 'ready';
  const labels = Object.keys(counts).sort();

  const handStatusText: Record<typeof handStatus, string> = {
    idle: 'Start the camera to load the hand model.',
    loading: 'Loading the hand model...',
    ready: 'Hand model ready.',
    error: 'The hand model failed to load.',
  };

  return (
    <GlassCard className="flex flex-col gap-5 p-5 md:p-6">
      <header>
        <h2 className="text-2xl font-semibold text-white">Teach signs</h2>
        <p className="mt-1 text-sm text-slate-400">
          Show a sign to the camera, type its name, then press Record and hold the sign steady for about two seconds.
          Only signs you have taught are recognized. {handStatusText[handStatus]}
        </p>
      </header>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          aria-label="Sign name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && ready && label && !recording) pipeline.recordSamples(label);
          }}
          placeholder="Sign name, for example HELLO"
          className="w-full min-w-0 rounded-md border border-line bg-navy-950 px-4 py-2.5 text-base text-white placeholder:text-slate-500 sm:flex-1"
        />
        <ControlButton
          label={recording ? `Recording ${recording.label}...` : 'Record sign'}
          variant="primary"
          onClick={() => pipeline.recordSamples(label)}
          disabled={!ready || !label || recording !== null}
          className="w-full sm:w-auto"
        />
      </div>
      {recording && (
        <p role="status" className="text-base text-slate-200">
          {recording.waiting
            ? `No hand seen yet. Hold your hand in view of the camera to record ${recording.label}.`
            : `Hold the sign ${recording.label} steady. Samples left: ${recording.remaining}`}
        </p>
      )}

      <section aria-label="Taught signs">
        <h3 className="mb-2 text-base font-medium text-slate-300">Taught signs</h3>
        {labels.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-4 text-slate-400">No signs taught yet.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {labels.map((sign) => (
              <li key={sign} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-navy-950 px-4 py-2.5">
                <span className="text-base text-white">
                  {sign} <span className="text-sm text-slate-400">({counts[sign]} samples)</span>
                </span>
                <ControlButton label="Delete" variant="danger" onClick={() => pipeline.deleteLabel(sign)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </GlassCard>
  );
};

export default TeachPanel;
