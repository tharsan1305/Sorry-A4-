import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {
  BLOCK_GRAPHEMES,
  LETTER_BLOCKS,
  SIGNATURE_GRAPHEMES,
  TOTAL_BODY_GRAPHEMES,
  TOTAL_LETTER_GRAPHEMES,
  WritingSpeed,
  getCharDelayMs,
} from '../data/letterContent';
import {playPenScratchSound} from '../utils/soundEffects';
import {HandwrittenSignature} from './HandwrittenSignature';
import {LetterContent} from './LetterContent';
import {PenCursor} from './PenCursor';

export type AnimationPhase = 'idle' | 'writing' | 'paused' | 'done';

interface HandwritingAnimationProps {
  visibleCount: number;
  setVisibleCount: React.Dispatch<React.SetStateAction<number>>;
  phase: AnimationPhase;
  setPhase: (phase: AnimationPhase) => void;
  speed: WritingSpeed;
  muted: boolean;
  paperRef: React.RefObject<HTMLDivElement | null>;
}

/** Given a global grapheme index, locate its block index & offset inside that block */
function locateGrapheme(globalIndex: number): {
  blockIndex: number;
  char: string;
  isEndOfBlock: boolean;
  isSignature: boolean;
} {
  if (globalIndex >= TOTAL_BODY_GRAPHEMES) {
    const sigIdx = globalIndex - TOTAL_BODY_GRAPHEMES;
    return {
      blockIndex: LETTER_BLOCKS.length,
      char: SIGNATURE_GRAPHEMES[sigIdx] ?? ' ',
      isEndOfBlock: sigIdx >= SIGNATURE_GRAPHEMES.length - 1,
      isSignature: true,
    };
  }
  let cursor = globalIndex;
  for (let i = 0; i < BLOCK_GRAPHEMES.length; i++) {
    const len = BLOCK_GRAPHEMES[i].length;
    if (cursor < len) {
      return {
        blockIndex: i,
        char: BLOCK_GRAPHEMES[i][cursor],
        isEndOfBlock: cursor === len - 1,
        isSignature: false,
      };
    }
    cursor -= len;
  }
  return {
    blockIndex: LETTER_BLOCKS.length - 1,
    char: ' ',
    isEndOfBlock: true,
    isSignature: false,
  };
}

export function HandwritingAnimation({
  visibleCount,
  setVisibleCount,
  phase,
  setPhase,
  speed,
  muted,
  paperRef,
}: HandwritingAnimationProps) {
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const [penPos, setPenPos] = useState<{x: number; y: number; ready: boolean}>({
    x: 68,
    y: 78,
    ready: false,
  });
  const [isPausing, setIsPausing] = useState(false);

  const visibleBodyCount = Math.min(visibleCount, TOTAL_BODY_GRAPHEMES);
  const visibleSigCount = Math.max(0, visibleCount - TOTAL_BODY_GRAPHEMES);
  const isBodyActive = visibleCount < TOTAL_BODY_GRAPHEMES;
  const showFlourish = visibleCount >= TOTAL_LETTER_GRAPHEMES;

  const visibleSignatureText =
    visibleSigCount >= SIGNATURE_GRAPHEMES.length
      ? SIGNATURE_GRAPHEMES.join('')
      : SIGNATURE_GRAPHEMES.slice(0, visibleSigCount).join('');

  // Track active pen anchor coordinate relative to the A4 paper container
  const updatePenPosition = useCallback(() => {
    const paperEl = paperRef.current;
    const anchorEl = anchorRef.current;
    if (!paperEl || !anchorEl) return;

    const paperRect = paperEl.getBoundingClientRect();
    const anchorRect = anchorEl.getBoundingClientRect();
    const x = anchorRect.left - paperRect.left + anchorRect.width;
    const y = anchorRect.top - paperRect.top + anchorRect.height * 0.72;
    setPenPos({x, y, ready: true});
  }, [paperRef]);

  useLayoutEffect(() => {
    updatePenPosition();
  }, [visibleCount, phase, updatePenPosition]);

  useEffect(() => {
    window.addEventListener('resize', updatePenPosition);
    window.addEventListener('scroll', updatePenPosition, {passive: true});
    return () => {
      window.removeEventListener('resize', updatePenPosition);
      window.removeEventListener('scroll', updatePenPosition);
    };
  }, [updatePenPosition]);

  // Progressive natural handwriting loop
  useEffect(() => {
    if (phase !== 'writing') {
      setIsPausing(false);
      return;
    }

    if (visibleCount >= TOTAL_LETTER_GRAPHEMES) {
      setIsPausing(false);
      setPhase('done');
      return;
    }

    const {blockIndex, char, isEndOfBlock} = locateGrapheme(visibleCount);
    const delay = getCharDelayMs(char, isEndOfBlock, speed, blockIndex);
    setIsPausing(isEndOfBlock || char === '.' || char === '!' || char === '?');

    const timer = window.setTimeout(() => {
      if (char.trim().length > 0 && speed !== 'fast') {
        playPenScratchSound(muted);
      } else if (char.trim().length > 0 && visibleCount % 3 === 0) {
        playPenScratchSound(muted);
      }
      setVisibleCount((prev) => {
        const next = prev + 1;
        if (next >= TOTAL_LETTER_GRAPHEMES) {
          return TOTAL_LETTER_GRAPHEMES;
        }
        return next;
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [phase, visibleCount, speed, muted, setPhase, setVisibleCount]);

  // Gently scroll the writing line into view on mobile/shorter viewports
  useEffect(() => {
    if (phase !== 'writing') return;
    if (visibleCount % 24 !== 0) return;
    const anchorEl = anchorRef.current;
    if (!anchorEl) return;
    const rect = anchorEl.getBoundingClientRect();
    const bottomLimit = window.innerHeight - 130;
    if (rect.bottom > bottomLimit) {
      anchorEl.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
  }, [visibleCount, phase]);

  const penVisible =
    penPos.ready && (phase === 'writing' || phase === 'paused') && visibleCount < TOTAL_LETTER_GRAPHEMES;

  return (
    <div className="flex flex-1 flex-col justify-between">
      {/* Subtle floating placeholder prompt only when sheet is completely blank in idle state */}
      {visibleCount === 0 && phase === 'idle' && (
        <div className="pointer-events-none flex flex-1 items-center justify-center py-20 text-center">
          <p className="font-handwriting text-[18px] text-[#183a70]/40">
            Press &ldquo;Start Writing&rdquo; to watch the letter appear...
          </p>
        </div>
      )}

      <div className="flex-1">
        <LetterContent
          visibleBodyCount={visibleBodyCount}
          isBodyActive={isBodyActive}
          anchorRef={anchorRef}
        />

        <HandwrittenSignature
          visibleText={visibleSignatureText}
          showFlourish={showFlourish}
          isActiveAnchor={!isBodyActive && visibleCount < TOTAL_LETTER_GRAPHEMES}
          anchorRef={anchorRef}
        />
      </div>

      {/* Live angled blue ballpoint pen cursor positioned over the A4 paper */}
      <PenCursor
        x={penPos.x}
        y={penPos.y}
        visible={penVisible}
        isWriting={phase === 'writing'}
        isPausing={isPausing}
      />
    </div>
  );
}
