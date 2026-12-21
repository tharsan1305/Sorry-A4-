import React from 'react';
import {BLOCK_GRAPHEMES, LETTER_BLOCKS} from '../data/letterContent';

interface LetterContentProps {
  visibleBodyCount: number;
  isBodyActive: boolean;
  anchorRef?: React.RefObject<HTMLSpanElement | null>;
}

/**
 * Renders the exact handwritten apology letter paragraphs verbatim in natural
 * blue ballpoint ink (#183A70), keeping emojis intact via grapheme slicing.
 */
export function LetterContent({
  visibleBodyCount,
  isBodyActive,
  anchorRef,
}: LetterContentProps) {
  let remaining = visibleBodyCount;
  let placedAnchor = false;

  return (
    <div className="font-handwriting ink-text relative z-10 w-full select-text">
      {LETTER_BLOCKS.map((block, index) => {
        const graphemes = BLOCK_GRAPHEMES[index];
        const sliceCount = Math.max(0, Math.min(remaining, graphemes.length));
        remaining -= sliceCount;

        const isCurrentBlock =
          isBodyActive &&
          !placedAnchor &&
          (sliceCount < graphemes.length ||
            (index === LETTER_BLOCKS.length - 1 && sliceCount === graphemes.length));

        if (isCurrentBlock) {
          placedAnchor = true;
        }

        const shownText =
          sliceCount === graphemes.length
            ? block.text
            : graphemes.slice(0, sliceCount).join('');

        // Keep layout gently stable as lines appear; hide completely unwritten blocks
        if (sliceCount === 0 && !isCurrentBlock) {
          return null;
        }

        if (block.kind === 'greeting') {
          return (
            <p
              key={block.id}
              className="m-0 mb-3 text-[20px] sm:text-[22px] leading-[1.45] font-normal"
              style={{
                color: '#183a70',
                letterSpacing: block.letterSpacing,
              }}
            >
              {shownText}
              {isCurrentBlock && (
                <span
                  ref={anchorRef}
                  aria-hidden="true"
                  className="inline-block w-[1px] h-[1.05em] align-middle"
                />
              )}
            </p>
          );
        }

        return (
          <p
            key={block.id}
            className="m-0 break-words text-[14.5px] sm:text-[15.25px] leading-[1.58] font-normal"
            style={{
              color: '#183a70',
              marginTop: `${block.marginTopPx ?? 9}px`,
              textIndent: block.indent ? '1.65em' : '0',
              letterSpacing: block.letterSpacing,
              wordSpacing: '0.03em',
            }}
          >
            {shownText}
            {isCurrentBlock && (
              <span
                ref={anchorRef}
                aria-hidden="true"
                className="inline-block w-[1px] h-[1.05em] align-middle"
              />
            )}
          </p>
        );
      })}
    </div>
  );
}
