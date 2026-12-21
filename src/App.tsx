import {useCallback, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'framer-motion';
import {AlertCircle, Check, Download, RotateCcw} from 'lucide-react';
import {EnvelopeOpening} from './components/EnvelopeOpening';
import {
  AnimationPhase,
  HandwritingAnimation,
} from './components/HandwritingAnimation';
import {LetterControls} from './components/LetterControls';
import {LetterPaper} from './components/LetterPaper';
import {exportLetterAsPDF} from './components/PDFExporter';
import {TOTAL_LETTER_GRAPHEMES, WritingSpeed} from './data/letterContent';

const DESK_BACKDROP = '/src/assets/images/warm_desk_backdrop_1797874533903.jpg';
const MUTE_STORAGE_KEY = 'heart-letter-muted';

export default function App() {
  const [view, setView] = useState<'envelope' | 'letter'>('envelope');
  const [phase, setPhase] = useState<AnimationPhase>('idle');
  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [speed, setSpeed] = useState<WritingSpeed>('normal');
  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const paperRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Persist audio mute preference
  useEffect(() => {
    try {
      window.localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
    } catch {
      // Ignore storage restrictions
    }
  }, [muted]);

  // Track browser fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Auto-dismiss status banner after a few seconds
  useEffect(() => {
    if (!statusMessage) return;
    const t = window.setTimeout(() => setStatusMessage(null), 3600);
    return () => window.clearTimeout(t);
  }, [statusMessage]);

  const handleEnvelopeOpened = useCallback(() => {
    setView('letter');
    setVisibleCount(0);
    setPhase('writing');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleReturnToEnvelope = useCallback(() => {
    setPhase('paused');
    setView('envelope');
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const handleStartOrResume = useCallback(() => {
    if (visibleCount >= TOTAL_LETTER_GRAPHEMES) {
      setVisibleCount(0);
    }
    setPhase('writing');
  }, [visibleCount]);

  const handlePause = useCallback(() => {
    setPhase('paused');
  }, []);

  const handleReplay = useCallback(() => {
    setVisibleCount(0);
    setPhase('writing');
    paperRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  }, []);

  const handleSkip = useCallback(() => {
    setVisibleCount(TOTAL_LETTER_GRAPHEMES);
    setPhase('done');
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => !prev);
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await (containerRef.current ?? document.documentElement).requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Fullscreen mode is not available in this browser view.',
      });
    }
  }, []);

  const handleDownloadPDF = useCallback(async () => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    setStatusMessage(null);
    try {
      await exportLetterAsPDF('A-Letter-From-My-Heart.pdf');
      setStatusMessage({
        type: 'success',
        text: 'Your A4 letter PDF has been saved.',
      });
    } catch (err) {
      console.error('PDF export failed:', err);
      setStatusMessage({
        type: 'error',
        text: 'Could not generate the PDF right now. Please try Print as an alternative.',
      });
    } finally {
      setIsExportingPDF(false);
    }
  }, [isExportingPDF]);

  const handlePrint = useCallback(() => {
    // Ensure full letter is visible before printing
    if (visibleCount < TOTAL_LETTER_GRAPHEMES) {
      setVisibleCount(TOTAL_LETTER_GRAPHEMES);
      setPhase('done');
      window.setTimeout(() => window.print(), 180);
    } else {
      window.print();
    }
  }, [visibleCount]);

  return (
    <div ref={containerRef} className="min-h-screen w-full bg-[#f8f2ec]">
      <AnimatePresence mode="wait">
        {view === 'envelope' ? (
          <EnvelopeOpening
            key="envelope-view"
            onOpened={handleEnvelopeOpened}
            muted={muted}
            onToggleMute={handleToggleMute}
          />
        ) : (
          <motion.main
            key="letter-view"
            initial={{opacity: 0, y: 18}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0}}
            transition={{duration: 0.65, ease: [0.16, 1, 0.3, 1]}}
            className="print-backdrop relative min-h-screen w-full overflow-x-clip px-3 py-6 sm:px-6 sm:py-10 lg:px-10 lg:py-12"
            style={{
              backgroundColor: '#f3ebe3',
              backgroundImage: `linear-gradient(180deg, rgba(250, 244, 238, 0.62) 0%, rgba(244, 233, 224, 0.56) 55%, rgba(240, 228, 220, 0.68) 100%), url("${DESK_BACKDROP}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center top',
              backgroundAttachment: 'fixed',
            }}
          >
            {/* Subtle soft-rose ambient glow outside the desk center */}
            <div
              aria-hidden="true"
              className="no-print pointer-events-none fixed inset-0 z-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(255,244,246,0.42) 0%, rgba(255,244,246,0) 60%)',
              }}
            />

            <div className="relative z-10 mx-auto flex w-full max-w-[1040px] flex-col items-center">
              {/* Functional controls kept cleanly outside the physical A4 paper */}
              <LetterControls
                phase={phase}
                speed={speed}
                onSpeedChange={setSpeed}
                onStartOrResume={handleStartOrResume}
                onPause={handlePause}
                onReplay={handleReplay}
                onSkip={handleSkip}
                onOpenEnvelope={handleReturnToEnvelope}
                onToggleFullscreen={handleToggleFullscreen}
                isFullscreen={isFullscreen}
                onDownloadPDF={handleDownloadPDF}
                isExportingPDF={isExportingPDF}
                onPrint={handlePrint}
                muted={muted}
                onToggleMute={handleToggleMute}
              />

              {/* Subtle status toast for PDF export / fullscreen fallback */}
              <AnimatePresence>
                {statusMessage && (
                  <motion.div
                    initial={{opacity: 0, y: -8}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -8}}
                    transition={{duration: 0.22}}
                    role="status"
                    aria-live="polite"
                    className={`no-print mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium shadow-sm ${
                      statusMessage.type === 'success'
                        ? 'border-[#d8c4cc] bg-[#fffdfc]/95 text-[#2d3b52]'
                        : 'border-[#e6bcc4] bg-[#fff5f6]/95 text-[#8f3246]'
                    }`}
                  >
                    {statusMessage.type === 'success' ? (
                      <Check className="h-3.5 w-3.5 text-[#183a70]" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5 text-[#b5455d]" aria-hidden="true" />
                    )}
                    <span>{statusMessage.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Slight organic angle on desktop makes paper feel truly resting on the oak desk */}
              <motion.div
                initial={{opacity: 0, y: 24, rotate: -0.6}}
                animate={{opacity: 1, y: 0, rotate: 0}}
                transition={{duration: 0.72, ease: [0.22, 1, 0.36, 1]}}
                className="w-full"
              >
                <LetterPaper paperRef={paperRef}>
                  <HandwritingAnimation
                    visibleCount={visibleCount}
                    setVisibleCount={setVisibleCount}
                    phase={phase}
                    setPhase={setPhase}
                    speed={speed}
                    muted={muted}
                    paperRef={paperRef}
                  />
                </LetterPaper>
              </motion.div>

              {/* Gentle emotional closing note revealed after the letter finishes */}
              <AnimatePresence>
                {phase === 'done' && (
                  <motion.footer
                    initial={{opacity: 0, y: 14}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0}}
                    transition={{duration: 0.65, delay: 0.35, ease: [0.16, 1, 0.3, 1]}}
                    className="no-print mt-10 flex w-full max-w-[540px] flex-col items-center text-center pb-8"
                  >
                    <div
                      aria-hidden="true"
                      className="mb-4 h-px w-16 bg-[#d9b8c0]"
                    />
                    <p className="font-editorial text-[21px] sm:text-[23px] italic leading-relaxed text-[#4f3f3c]">
                      No rush to reply — I&apos;m right here whenever you&apos;re ready to talk.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={handleReplay}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#dcc9be] bg-[#fffcfb]/90 px-4 py-2 text-[13px] font-medium text-[#54443f] transition-colors hover:border-[#c9a9a0] hover:bg-white hover:text-[#2f2523]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Read It Again</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadPDF}
                        disabled={isExportingPDF}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#c96f84] bg-[#c96f84] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#b86075] disabled:opacity-60"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isExportingPDF ? 'Saving...' : 'Keep a Copy (PDF)'}</span>
                      </button>
                    </div>
                  </motion.footer>
                )}
              </AnimatePresence>
            </div>
          </motion.main>
        )}
      </AnimatePresence>
    </div>
  );
}
