import {useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'framer-motion';
import {Volume2, VolumeX} from 'lucide-react';
import {playPaperOpenSound} from '../utils/soundEffects';

interface EnvelopeOpeningProps {
  onOpened: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const ENVELOPE_TEXTURE = '/src/assets/images/blush_envelope_paper_1797874534631.jpg';
const PAPER_TEXTURE = '/src/assets/images/cotton_a4_paper_1797874533398.jpg';

export function EnvelopeOpening({
  onOpened,
  muted,
  onToggleMute,
}: EnvelopeOpeningProps) {
  const [stage, setStage] = useState<'closed' | 'flap' | 'emerging'>('closed');

  const motes = useMemo(
    () =>
      Array.from({length: 16}, (_, i) => ({
        id: i,
        left: `${6 + ((i * 19.7) % 88)}%`,
        top: `${16 + ((i * 23.3) % 76)}%`,
        size: 3 + (i % 4) * 1.4,
        duration: `${11 + (i % 6) * 2.4}s`,
        delay: `${-(i * 1.7)}s`,
        driftX: `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 6)}px`,
        opacity: i % 3 === 0 ? 0.5 : 0.3,
        color: i % 2 === 0 ? 'rgba(227, 168, 182, 0.7)' : 'rgba(255, 250, 246, 0.9)',
      })),
    [],
  );

  useEffect(() => {
    if (stage === 'flap') {
      const t = window.setTimeout(() => setStage('emerging'), 540);
      return () => window.clearTimeout(t);
    }
    if (stage === 'emerging') {
      const t = window.setTimeout(() => onOpened(), 1050);
      return () => window.clearTimeout(t);
    }
  }, [stage, onOpened]);

  const handleOpen = () => {
    if (stage !== 'closed') return;
    playPaperOpenSound(muted);
    setStage('flap');
  };

  return (
    <motion.div
      key="envelope-screen"
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      exit={{opacity: 0, y: -12}}
      transition={{duration: 0.55, ease: [0.16, 1, 0.3, 1]}}
      className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 py-12"
      style={{
        background:
          'radial-gradient(ellipse at 25% 15%, rgba(255, 252, 249, 0.95) 0%, rgba(249, 240, 236, 0.92) 52%, rgba(243, 230, 228, 0.95) 100%)',
      }}
    >
      {/* Subtle sound toggle in top-right corner */}
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={muted ? 'Unmute paper sounds' : 'Mute paper sounds'}
        title={muted ? 'Unmute sounds' : 'Mute sounds'}
        className="no-print fixed top-5 right-5 z-20 inline-flex items-center gap-2 rounded-full border border-[#e3cdd2] bg-[#fffcfb]/80 px-3.5 py-2 text-xs font-medium text-[#6c5b58] backdrop-blur-sm transition-colors hover:border-[#cfa7b0] hover:bg-white hover:text-[#3b2e2b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c96f84]"
      >
        {muted ? (
          <>
            <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sound Off</span>
          </>
        ) : (
          <>
            <Volume2 className="h-3.5 w-3.5 text-[#c96f84]" aria-hidden="true" />
            <span>Sound On</span>
          </>
        )}
      </button>

      {/* Delicate floating ambient dust motes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {motes.map((m) => (
          <span
            key={m.id}
            className="float-mote motion-safe-float absolute rounded-full"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.size}px`,
              height: `${m.size}px`,
              backgroundColor: m.color,
              filter: 'blur(0.5px)',
              ['--mote-duration' as string]: m.duration,
              ['--mote-delay' as string]: m.delay,
              ['--mote-drift-x' as string]: m.driftX,
              ['--mote-opacity' as string]: String(m.opacity),
            }}
          />
        ))}
      </div>

      {/* Gentle sun-beam vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 h-96 w-96 rounded-full opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,246,242,0.2) 58%, rgba(255,246,242,0) 75%)',
        }}
      />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center text-center">
        {/* Soft editorial invitation message */}
        <motion.h1
          initial={{opacity: 0, y: 12}}
          animate={{opacity: stage === 'emerging' ? 0.25 : 1, y: 0}}
          transition={{duration: 0.7, ease: [0.16, 1, 0.3, 1]}}
          className="font-editorial mb-10 max-w-md text-[clamp(1.75rem,3.6vw,2.5rem)] leading-[1.22] font-normal tracking-[-0.01em] text-[#433534]"
          style={{textWrap: 'balance'}}
        >
          There&apos;s something I wanted to tell you...
        </motion.h1>

        {/* Interactive Minimal Blush Envelope */}
        <motion.div
          initial={{opacity: 0, y: 20, scale: 0.97}}
          animate={{
            opacity: 1,
            y: stage === 'emerging' ? 28 : 0,
            scale: stage === 'emerging' ? 0.96 : 1,
          }}
          transition={{duration: 0.65, ease: [0.16, 1, 0.3, 1]}}
          className="relative w-full max-w-[360px] sm:max-w-[410px]"
          style={{perspective: '1300px'}}
        >
          <button
            type="button"
            onClick={handleOpen}
            disabled={stage !== 'closed'}
            aria-label="Open your apology letter envelope"
            className="group relative block aspect-[1.46/1] w-full cursor-pointer rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#c96f84] disabled:cursor-default"
            style={{
              backgroundColor: '#e8c4cc',
            }}
          >
            {/* Outer soft drop shadow beneath envelope */}
            <div
              aria-hidden="true"
              className="envelope-shadow pointer-events-none absolute inset-0 rounded-[4px]"
            />

            {/* Back envelope interior panel */}
            <div
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden rounded-[4px]"
              style={{
                backgroundColor: '#e7c3cb',
                backgroundImage: `linear-gradient(180deg, rgba(160,108,118,0.16) 0%, rgba(255,244,246,0.06) 100%), url("${ENVELOPE_TEXTURE}")`,
                backgroundSize: '122% 122%',
                backgroundPosition: 'center',
              }}
            />

            {/* Subtle blush inner liner at top */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[55%] rounded-t-[4px]"
              style={{
                background:
                  'linear-gradient(180deg, rgba(188,132,144,0.22) 0%, rgba(244,218,224,0.08) 100%)',
              }}
            />

            {/* Emerging white cotton A4 letter sheet peeking out */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute left-[6%] right-[6%] top-[6%] bottom-[6%] rounded-[2px] border border-[#eed4db]"
              style={{
                backgroundColor: '#fdfbf8',
                backgroundImage: `url("${PAPER_TEXTURE}")`,
                backgroundSize: '126% 126%',
                backgroundPosition: 'center',
                boxShadow: '0 8px 24px rgba(80, 52, 56, 0.14)',
                zIndex: stage === 'emerging' ? 12 : 4,
              }}
              animate={
                stage === 'closed'
                  ? {y: 4, scale: 0.99}
                  : stage === 'flap'
                    ? {y: -26, scale: 0.995}
                    : {y: -124, scale: 1.03}
              }
              transition={{
                duration: stage === 'emerging' ? 0.85 : 0.48,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {/* Delicate pink inner border line preview on emerging sheet */}
              <div className="m-3 flex h-[calc(100%-24px)] flex-col items-start justify-start rounded-[1px] border border-[#f1cfd7] px-4 py-3 text-left">
                <span className="font-handwriting text-[15px] text-[#183a70]/90">
                  Dear Bro, 🤝
                </span>
                <span className="mt-2 h-[1.5px] w-4/5 rounded-full bg-[#183a70]/15" />
                <span className="mt-2 h-[1.5px] w-3/4 rounded-full bg-[#183a70]/12" />
                <span className="mt-2 h-[1.5px] w-3/5 rounded-full bg-[#183a70]/10" />
              </div>
            </motion.div>

            {/* Left side fold triangle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[4px]"
              style={{
                clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                backgroundColor: '#f3d7de',
                backgroundImage: `linear-gradient(135deg, rgba(255,250,251,0.45) 0%, rgba(212,162,174,0.18) 100%), url("${ENVELOPE_TEXTURE}")`,
                backgroundSize: '124% 124%',
                backgroundPosition: 'left center',
              }}
            />

            {/* Right side fold triangle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 rounded-[4px]"
              style={{
                clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                backgroundColor: '#efd0d8',
                backgroundImage: `linear-gradient(225deg, rgba(255,250,251,0.38) 0%, rgba(202,148,162,0.22) 100%), url("${ENVELOPE_TEXTURE}")`,
                backgroundSize: '124% 124%',
                backgroundPosition: 'right center',
              }}
            />

            {/* Bottom front fold triangle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[15] rounded-[4px]"
              style={{
                clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
                backgroundColor: '#f6dde3',
                backgroundImage: `linear-gradient(0deg, rgba(220,174,186,0.22) 0%, rgba(255,250,251,0.5) 100%), url("${ENVELOPE_TEXTURE}")`,
                backgroundSize: '124% 124%',
                backgroundPosition: 'bottom center',
                filter: 'drop-shadow(0 -1px 1.5px rgba(130, 82, 94, 0.14))',
              }}
            />

            {/* Tiny discreet handwritten recipient note on front bottom right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-5 bottom-4 z-[16] opacity-75"
            >
              <span className="font-handwriting text-[13px] tracking-[0.02em] text-[#7c535f]">
                for my bro
              </span>
            </div>

            {/* Top triangular flap that hinges open in 3D */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 origin-top rounded-t-[4px]"
              style={{
                transformStyle: 'preserve-3d',
                zIndex: stage === 'closed' ? 25 : 2,
              }}
              animate={
                stage === 'closed'
                  ? {rotateX: 0}
                  : {rotateX: 172}
              }
              transition={{
                duration: 0.68,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div
                className="absolute inset-0 rounded-t-[4px]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 57%)',
                  backgroundColor: '#f4d8df',
                  backgroundImage: `linear-gradient(180deg, rgba(255,252,253,0.48) 0%, rgba(214,162,175,0.2) 100%), url("${ENVELOPE_TEXTURE}")`,
                  backgroundSize: '124% 124%',
                  backgroundPosition: 'top center',
                  filter: 'drop-shadow(0 4px 6px rgba(112, 66, 78, 0.16))',
                  backfaceVisibility: 'hidden',
                }}
              />
              {/* Backface inside flap visible when folded open */}
              <div
                className="absolute inset-0 rounded-t-[4px]"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 57%)',
                  backgroundColor: '#e9c8d0',
                  backgroundImage: `linear-gradient(180deg, rgba(164,114,126,0.22) 0%, rgba(245,216,223,0.5) 100%)`,
                  transform: 'rotateX(180deg)',
                  backfaceVisibility: 'hidden',
                }}
              />
            </motion.div>

            {/* Classic wax star seal resting over flap tip */}
            <AnimatePresence>
              {stage === 'closed' && (
                <motion.div
                  initial={{scale: 1, opacity: 1}}
                  exit={{scale: 0.72, opacity: 0, y: -6}}
                  transition={{duration: 0.28, ease: 'easeOut'}}
                  className="pointer-events-none absolute left-1/2 top-[55%] z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105"
                  style={{
                    background:
                      'radial-gradient(circle at 32% 28%, #df8d9e 0%, #c86d82 58%, #ab5267 100%)',
                    boxShadow:
                      '0 5px 12px rgba(130, 58, 74, 0.34), inset 0 1.5px 2px rgba(255, 224, 232, 0.55), inset 0 -2px 3px rgba(110, 42, 58, 0.35)',
                  }}
                >
                  {/* Delicate recessed inner seal ring with common embossed star mark */}
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f5c7d2]/45"
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="#fceef1"
                      aria-hidden="true"
                      style={{filter: 'drop-shadow(0 1px 1px rgba(110,42,58,0.28))'}}
                    >
                      <path d="M12 2.4L14.5 9.2L21.6 12L14.5 14.8L12 21.6L9.5 14.8L2.4 12L9.5 9.2L12 2.4Z" />
                    </svg>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </motion.div>

        {/* Primary CTA button */}
        <motion.div
          initial={{opacity: 0, y: 10}}
          animate={{opacity: stage === 'closed' ? 1 : 0, y: stage === 'closed' ? 0 : 8}}
          transition={{duration: 0.45, delay: stage === 'closed' ? 0.2 : 0}}
          className="mt-10"
        >
          <button
            type="button"
            onClick={handleOpen}
            disabled={stage !== 'closed'}
            className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#d691a1]/70 bg-[#c96f84] px-7 py-3 text-[15px] font-medium tracking-[0.01em] text-white shadow-[0_8px_22px_rgba(176,92,112,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#be6277] hover:shadow-[0_12px_28px_rgba(176,92,112,0.3)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c96f84]"
          >
            <span>Open Your Letter ✉️</span>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
