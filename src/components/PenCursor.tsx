import {motion} from 'framer-motion';

interface PenCursorProps {
  x: number;
  y: number;
  visible: boolean;
  isWriting: boolean;
  isPausing: boolean;
}

/**
 * Realistic angled blue ballpoint pen that tracks the active writing position
 * using compositor transforms (GPU-accelerated translate3d).
 */
export function PenCursor({
  x,
  y,
  visible,
  isWriting,
  isPausing,
}: PenCursorProps) {
  if (!visible) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="no-print pointer-events-none absolute top-0 left-0 z-30 select-none"
      initial={{opacity: 0}}
      animate={{
        opacity: 1,
        x: x,
        y: y,
      }}
      exit={{opacity: 0}}
      transition={{
        x: {type: 'spring', stiffness: 520, damping: 38, mass: 0.35},
        y: {type: 'spring', stiffness: 460, damping: 38, mass: 0.38},
        opacity: {duration: 0.25},
      }}
      style={{
        transformOrigin: '0px 0px',
        willChange: 'transform, opacity',
      }}
    >
      {/* Pen nib rests directly on (0, 0); body extends up-right at a natural writer's angle */}
      <motion.div
        animate={
          isWriting && !isPausing
            ? {
                rotate: [0, -2.5, 1.5, -1.2, 0],
                y: [0, -1.5, 0.4, -1, 0],
              }
            : isPausing
              ? {
                  rotate: 6,
                  y: -6,
                }
              : {
                  rotate: 4,
                  y: -3,
                }
        }
        transition={
          isWriting && !isPausing
            ? {
                duration: 0.38,
                repeat: Infinity,
                ease: 'easeInOut',
              }
            : {
                duration: 0.32,
                ease: 'easeOut',
              }
        }
        style={{transformOrigin: '2px 2px'}}
      >
        {/* Soft cast shadow on cotton paper */}
        <svg
          width="96"
          height="96"
          viewBox="0 0 110 110"
          fill="none"
          className="overflow-visible"
          style={{
            marginTop: '-90px',
            marginLeft: '-2px',
            filter: 'drop-shadow(5px 9px 7px rgba(24, 34, 56, 0.19))',
          }}
        >
          {/* Classic translucent blue-barrel ballpoint pen angled bottom-left tip -> top-right end */}
          <g transform="translate(2, 92) rotate(-47)">
            {/* Fine steel ballpoint nib tip */}
            <path d="M0 0 L8 -2.4 L8 2.4 Z" fill="#C7D0DC" />
            <circle cx="0.6" cy="0" r="1.2" fill="#183A70" />
            {/* Metallic cone */}
            <path
              d="M8 -2.5 L20 -4.8 L20 4.8 L8 2.5 Z"
              fill="url(#penMetalCone)"
            />
            {/* Ink tube visible slightly inside grip */}
            <rect x="20" y="-1.3" width="66" height="2.6" rx="1" fill="#183A70" opacity="0.65" />
            {/* Textured rubber grip sleeve */}
            <rect
              x="20"
              y="-5.1"
              width="24"
              height="10.2"
              rx="1.8"
              fill="url(#penGrip)"
            />
            <line x1="25" y1="-4.8" x2="25" y2="4.8" stroke="#0E2244" strokeWidth="0.9" opacity="0.55" />
            <line x1="29" y1="-4.8" x2="29" y2="4.8" stroke="#0E2244" strokeWidth="0.9" opacity="0.55" />
            <line x1="33" y1="-4.8" x2="33" y2="4.8" stroke="#0E2244" strokeWidth="0.9" opacity="0.55" />
            <line x1="37" y1="-4.8" x2="37" y2="4.8" stroke="#0E2244" strokeWidth="0.9" opacity="0.55" />
            {/* Main slim ballpoint barrel */}
            <rect
              x="44"
              y="-4.8"
              width="62"
              height="9.6"
              rx="2.4"
              fill="url(#penBarrel)"
            />
            {/* Subtle glossy highlight along barrel */}
            <rect x="46" y="-3.2" width="56" height="2.1" rx="1" fill="#FFFFFF" opacity="0.32" />
            {/* Subtle brushed clip ring */}
            <rect x="92" y="-5.2" width="3.5" height="10.4" rx="0.8" fill="#D5DCE6" />
            {/* Pocket clip */}
            <path
              d="M95 -4.9 L66 -6.8 C64.2 -6.9 63.4 -5.8 64.5 -4.9 L94 -3.8 Z"
              fill="#CBD4E1"
            />
            {/* End click button / cap */}
            <rect x="106" y="-3.8" width="9" height="7.6" rx="2.2" fill="#1B3C72" />
            <rect x="113.5" y="-2.7" width="3.2" height="5.4" rx="1.4" fill="#CBD4E1" />
          </g>
          <defs>
            <linearGradient id="penMetalCone" x1="8" y1="-5" x2="8" y2="5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E6ECF5" />
              <stop offset="48%" stopColor="#AAB6C7" />
              <stop offset="100%" stopColor="#697589" />
            </linearGradient>
            <linearGradient id="penGrip" x1="20" y1="-5" x2="20" y2="5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#264D8B" />
              <stop offset="50%" stopColor="#193A70" />
              <stop offset="100%" stopColor="#0E2346" />
            </linearGradient>
            <linearGradient id="penBarrel" x1="44" y1="-5" x2="44" y2="5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3B629D" />
              <stop offset="30%" stopColor="#234880" />
              <stop offset="72%" stopColor="#183A70" />
              <stop offset="100%" stopColor="#112951" />
            </linearGradient>
          </defs>
        </svg>
      </motion.div>
    </motion.div>
  );
}
