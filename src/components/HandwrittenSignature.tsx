import {motion} from 'framer-motion';

interface HandwrittenSignatureProps {
  visibleText: string;
  showFlourish: boolean;
  isActiveAnchor?: boolean;
  anchorRef?: React.RefObject<HTMLSpanElement | null>;
}

/**
 * Slightly larger, slanted natural blue-ink sign-off ("Your Friend 🤝😊")
 * accompanied by a subtle hand-drawn star & friendly underline flourish.
 */
export function HandwrittenSignature({
  visibleText,
  showFlourish,
  isActiveAnchor = false,
  anchorRef,
}: HandwrittenSignatureProps) {
  if (!visibleText && !showFlourish) return null;

  return (
    <div
      className="mt-6 flex flex-col items-end pr-2 sm:pr-4 select-text"
      style={{transform: 'rotate(-1.1deg)'}}
    >
      <div className="inline-flex items-center gap-2.5">
        <span
          className="font-signature ink-text text-[26px] sm:text-[31px] leading-[1.2] tracking-[0.01em]"
          style={{color: '#183a70'}}
        >
          {visibleText}
          {isActiveAnchor && (
            <span
              ref={anchorRef}
              aria-hidden="true"
              className="inline-block w-[1px] h-[1.05em] align-middle"
            />
          )}
        </span>

        {/* Small hand-drawn ballpoint star mark beside signature */}
        {showFlourish && (
          <motion.svg
            width="24"
            height="24"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            initial={{opacity: 0, scale: 0.85}}
            animate={{opacity: 0.9, scale: 1}}
            transition={{duration: 0.45, ease: 'easeOut'}}
            className="shrink-0 overflow-visible"
            style={{marginTop: '1px'}}
          >
            <motion.path
              d="M16 4L18.8 12.2L27.2 15.2L18.8 18.2L16 26.4L13.2 18.2L4.8 15.2L13.2 12.2L16 4Z"
              stroke="#183a70"
              strokeWidth="1.55"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{pathLength: 0}}
              animate={{pathLength: 1}}
              transition={{duration: 0.85, ease: 'easeInOut'}}
            />
            <motion.path
              d="M7 28C12.5 28.9 19.5 28.2 25.5 26.8"
              stroke="#E3A8B6"
              strokeWidth="1.2"
              strokeLinecap="round"
              initial={{pathLength: 0, opacity: 0}}
              animate={{pathLength: 1, opacity: 0.85}}
              transition={{duration: 0.55, delay: 0.6, ease: 'easeOut'}}
            />
          </motion.svg>
        )}
      </div>

      {/* Subtle handwritten ink underline beneath signature */}
      {showFlourish && (
        <motion.svg
          width="148"
          height="10"
          viewBox="0 0 156 12"
          fill="none"
          aria-hidden="true"
          className="mt-0.5 mr-4"
        >
          <motion.path
            d="M4 7.5C42 4.2 98 3.5 151 6.2"
            stroke="#183a70"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.48"
            initial={{pathLength: 0}}
            animate={{pathLength: 1}}
            transition={{duration: 0.7, delay: 0.25, ease: 'easeOut'}}
          />
        </motion.svg>
      )}
    </div>
  );
}
