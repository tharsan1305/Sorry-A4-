import {
  Download,
  FastForward,
  Loader2,
  Mail,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {WritingSpeed} from '../data/letterContent';
import {AnimationPhase} from './HandwritingAnimation';

interface LetterControlsProps {
  phase: AnimationPhase;
  speed: WritingSpeed;
  onSpeedChange: (speed: WritingSpeed) => void;
  onStartOrResume: () => void;
  onPause: () => void;
  onReplay: () => void;
  onSkip: () => void;
  onOpenEnvelope: () => void;
  onToggleFullscreen: () => void;
  isFullscreen: boolean;
  onDownloadPDF: () => void;
  isExportingPDF: boolean;
  onPrint: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const SPEED_OPTIONS: {value: WritingSpeed; label: string}[] = [
  {value: 'slow', label: 'Slow'},
  {value: 'normal', label: 'Normal'},
  {value: 'fast', label: 'Fast'},
];

export function LetterControls({
  phase,
  speed,
  onSpeedChange,
  onStartOrResume,
  onPause,
  onReplay,
  onSkip,
  onOpenEnvelope,
  onToggleFullscreen,
  isFullscreen,
  onDownloadPDF,
  isExportingPDF,
  onPrint,
  muted,
  onToggleMute,
}: LetterControlsProps) {
  const isWriting = phase === 'writing';
  const isPaused = phase === 'paused';
  const isDone = phase === 'done';

  const baseBtn =
    'inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[13px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c96f84] disabled:cursor-not-allowed disabled:opacity-55';

  const secondaryBtn = `${baseBtn} border border-[#dfd1c6] bg-[#fffdfc]/90 text-[#4d403b] hover:border-[#cdb6aa] hover:bg-white hover:text-[#2a221f]`;

  const primaryBtn = `${baseBtn} border border-[#c96f84] bg-[#c96f84] text-white shadow-[0_3px_10px_rgba(176,92,112,0.2)] hover:bg-[#bb6176]`;

  return (
    <div
      role="toolbar"
      aria-label="Letter controls"
      className="no-print mx-auto mb-6 w-full max-w-[920px] rounded-xl border border-[#e3d7ce]/90 bg-[#fbf7f2]/88 px-3.5 py-2.5 shadow-[0_8px_28px_rgba(72,52,38,0.08)] backdrop-blur-md sm:mb-8 sm:px-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left group: Envelope + Writing Playback */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenEnvelope}
            className={secondaryBtn}
            title="Return to envelope"
          >
            <Mail className="h-3.5 w-3.5 text-[#b36879]" aria-hidden="true" />
            <span>Open Letter</span>
          </button>

          {!isWriting && !isDone && (
            <button
              type="button"
              onClick={onStartOrResume}
              className={primaryBtn}
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{isPaused ? 'Resume' : 'Start Writing'}</span>
            </button>
          )}

          {isWriting && (
            <button
              type="button"
              onClick={onPause}
              className={primaryBtn}
            >
              <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Pause Writing</span>
            </button>
          )}

          <button
            type="button"
            onClick={onReplay}
            className={secondaryBtn}
            title="Replay handwriting animation from the beginning"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>

          {!isDone && (
            <button
              type="button"
              onClick={onSkip}
              className={secondaryBtn}
              title="Show the complete letter immediately"
            >
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Skip</span>
            </button>
          )}
        </div>

        {/* Center/Right group: Speed segmented selector */}
        <div
          role="group"
          aria-label="Writing speed"
          className="inline-flex items-center rounded-lg border border-[#dfd1c6] bg-[#f1e9e1]/80 p-0.5"
        >
          {SPEED_OPTIONS.map((opt) => {
            const active = speed === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onSpeedChange(opt.value)}
                className={`h-8 shrink-0 cursor-pointer whitespace-nowrap rounded-md px-2.5 text-[12px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#c96f84] ${
                  active
                    ? 'bg-white text-[#2f2523] shadow-[0_1px_3px_rgba(45,32,24,0.12)]'
                    : 'text-[#6e5f59] hover:text-[#372c29]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Right utility actions: Sound, Fullscreen, Print, PDF */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
            className={`${secondaryBtn} px-2.5`}
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#8c7b74]" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#c96f84]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen view' : 'Enter fullscreen view'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen view'}
            className={`${secondaryBtn} px-2.5`}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">Fullscreen</span>
          </button>

          <button
            type="button"
            onClick={onPrint}
            className={secondaryBtn}
            title="Print A4 letter"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Print</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPDF}
            disabled={isExportingPDF}
            className={`${baseBtn} border border-[#183a70] bg-[#183a70] text-white shadow-[0_3px_10px_rgba(24,58,112,0.2)] hover:bg-[#132f5c]`}
            title="Download letter as an exact A4 PDF"
          >
            {isExportingPDF ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Preparing PDF...</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
