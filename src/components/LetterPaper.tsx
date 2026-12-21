import React from 'react';

interface LetterPaperProps {
  children: React.ReactNode;
  paperRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

const PAPER_TEXTURE = '/src/assets/images/cotton_a4_paper_1797874533398.jpg';

/**
 * Physical A4 cotton sheet (210mm × 297mm proportions on desktop, fluidly
 * readable and vertically scrollable on mobile) with a thin pastel pink border.
 */
export function LetterPaper({
  children,
  paperRef,
  className = '',
}: LetterPaperProps) {
  return (
    <article
      ref={paperRef}
      aria-label="Handwritten apology letter"
      className={`print-only-sheet a4-paper-shadow paper-cotton-surface relative mx-auto w-full max-w-[794px] rounded-[3px] ${className}`}
      style={{
        // Exact A4 proportion on tablet/desktop while allowing natural growth on small screens
        minHeight: 'min(1123px, 141.4vw)',
        backgroundColor: '#fdfbf8',
      }}
    >
      {/* Clipped background layer so textures stay inside sheet edges while pen cursor can overhang naturally */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[3px]"
      >
        {/* Subtle real cotton paper fiber photograph overlay */}
        <div
          className="absolute inset-0 opacity-[0.42]"
          style={{
            backgroundImage: `url("${PAPER_TEXTURE}")`,
            backgroundSize: '122% 122%',
            backgroundPosition: 'center',
            mixBlendMode: 'multiply',
          }}
        />

        {/* Very delicate natural lighting sheen across paper */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(255,252,249,0.08) 48%, rgba(226,208,196,0.14) 100%)',
          }}
        />
      </div>

      {/* Thin pastel pink outer border frame */}
      <div
        className="relative z-10 flex min-h-[inherit] flex-col p-[11px] sm:p-[18px]"
      >
        <div
          className="flex min-h-[inherit] flex-1 flex-col p-[4px]"
          style={{
            border: '1.5px solid #ebbec9',
          }}
        >
          {/* Delicate inner stationery hairline */}
          <div
            className="flex flex-1 flex-col px-6 py-8 sm:px-[46px] sm:py-[42px]"
            style={{
              border: '0.75px solid #f4dbe2',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </article>
  );
}
