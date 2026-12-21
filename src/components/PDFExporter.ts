import html2canvas from 'html2canvas';
import {jsPDF} from 'jspdf';
import {LETTER_BLOCKS, LETTER_PS, LETTER_SIGNATURE} from '../data/letterContent';

// Exact A4 dimensions at 96 CSS DPI
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const OUTER_PAD_PX = 18;
const FRAME_GAP_PX = 4;
const INNER_PAD_X_PX = 46;
const INNER_PAD_Y_PX = 42;
const USABLE_HEIGHT_PX =
  A4_HEIGHT_PX - (OUTER_PAD_PX + FRAME_GAP_PX + INNER_PAD_Y_PX) * 2 - 14;

/**
 * Builds an isolated A4 DOM sheet using strictly hex/rgba inline styles
 * so html2canvas renders accurately with zero Tailwind v4 oklch() errors.
 */
function createA4PageElement(): {
  page: HTMLDivElement;
  content: HTMLDivElement;
} {
  const page = document.createElement('div');
  Object.assign(page.style, {
    width: `${A4_WIDTH_PX}px`,
    height: `${A4_HEIGHT_PX}px`,
    boxSizing: 'border-box',
    backgroundColor: '#fdfbf8',
    backgroundImage:
      'radial-gradient(ellipse at 18% 12%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0) 60%), radial-gradient(ellipse at 86% 90%, rgba(242,232,224,0.45) 0%, rgba(255,255,255,0) 58%), repeating-linear-gradient(0deg, rgba(229,209,214,0.12) 0px, rgba(229,209,214,0.12) 1px, transparent 1px, transparent 29px)',
    padding: `${OUTER_PAD_PX}px`,
    position: 'relative',
    fontFamily: "'Kalam', 'Caveat', cursive",
    color: '#183a70',
    overflow: 'hidden',
  });

  const outerFrame = document.createElement('div');
  Object.assign(outerFrame.style, {
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
    border: '1.5px solid #ebbec9',
    padding: `${FRAME_GAP_PX}px`,
  });

  const innerFrame = document.createElement('div');
  Object.assign(innerFrame.style, {
    width: '100%',
    height: '100%',
    boxSizing: 'border-box',
    border: '0.75px solid #f4dbe2',
    padding: `${INNER_PAD_Y_PX}px ${INNER_PAD_X_PX}px`,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  });

  const content = document.createElement('div');
  Object.assign(content.style, {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
  });

  innerFrame.appendChild(content);
  outerFrame.appendChild(innerFrame);
  page.appendChild(outerFrame);

  return {page, content};
}

function createParagraphNode(
  text: string,
  kind: 'greeting' | 'body' | 'pause' | 'closing',
  indent: boolean,
  marginTopPx: number,
  letterSpacing: string,
): HTMLParagraphElement {
  const p = document.createElement('p');
  p.textContent = text;
  if (kind === 'greeting') {
    Object.assign(p.style, {
      margin: '0 0 12px 0',
      fontSize: '21px',
      lineHeight: '1.45',
      fontFamily: "'Kalam', 'Caveat', cursive",
      color: '#183a70',
      letterSpacing,
      textShadow: '0 0 0.3px rgba(24,58,112,0.32)',
    });
  } else {
    Object.assign(p.style, {
      margin: `${marginTopPx}px 0 0 0`,
      fontSize: '14.5px',
      lineHeight: '1.55',
      fontFamily: "'Kalam', 'Caveat', cursive",
      color: '#183a70',
      textIndent: indent ? '1.65em' : '0',
      letterSpacing,
      wordSpacing: '0.03em',
      overflowWrap: 'break-word',
      textShadow: '0 0 0.3px rgba(24,58,112,0.3)',
    });
  }
  return p;
}

function createSignatureNode(): HTMLDivElement {
  const wrapper = document.createElement('div');
  Object.assign(wrapper.style, {
    marginTop: '20px',
    paddingRight: '10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    transform: 'rotate(-1deg)',
  });

  const row = document.createElement('div');
  Object.assign(row.style, {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
  });

  const sigText = document.createElement('span');
  sigText.textContent = LETTER_SIGNATURE;
  Object.assign(sigText.style, {
    fontFamily: "'Caveat', 'Kalam', cursive",
    fontSize: '30px',
    lineHeight: '1.2',
    color: '#183a70',
    letterSpacing: '0.01em',
    textShadow: '0 0 0.3px rgba(24,58,112,0.3)',
  });

  const starSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  starSvg.setAttribute('width', '24');
  starSvg.setAttribute('height', '24');
  starSvg.setAttribute('viewBox', '0 0 32 32');
  starSvg.setAttribute('fill', 'none');
  const starPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  starPath.setAttribute(
    'd',
    'M16 4L18.8 12.2L27.2 15.2L18.8 18.2L16 26.4L13.2 18.2L4.8 15.2L13.2 12.2L16 4Z',
  );
  starPath.setAttribute('stroke', '#183a70');
  starPath.setAttribute('stroke-width', '1.6');
  starPath.setAttribute('stroke-linecap', 'round');
  starPath.setAttribute('stroke-linejoin', 'round');
  starSvg.appendChild(starPath);

  const pinkUnderline = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pinkUnderline.setAttribute('d', 'M7 28C12.5 28.9 19.5 28.2 25.5 26.8');
  pinkUnderline.setAttribute('stroke', '#E3A8B6');
  pinkUnderline.setAttribute('stroke-width', '1.2');
  pinkUnderline.setAttribute('stroke-linecap', 'round');
  pinkUnderline.setAttribute('opacity', '0.85');
  starSvg.appendChild(pinkUnderline);

  row.appendChild(sigText);
  row.appendChild(starSvg);
  wrapper.appendChild(row);

  const flourish = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  flourish.setAttribute('width', '142');
  flourish.setAttribute('height', '10');
  flourish.setAttribute('viewBox', '0 0 156 12');
  flourish.setAttribute('fill', 'none');
  flourish.style.marginRight = '14px';
  const flourishPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  flourishPath.setAttribute('d', 'M4 7.5C42 4.2 98 3.5 151 6.2');
  flourishPath.setAttribute('stroke', '#183a70');
  flourishPath.setAttribute('stroke-width', '1.2');
  flourishPath.setAttribute('stroke-linecap', 'round');
  flourishPath.setAttribute('opacity', '0.5');
  flourish.appendChild(flourishPath);

  wrapper.appendChild(flourish);
  return wrapper;
}

function createPSNode(): HTMLParagraphElement {
  const p = document.createElement('p');
  p.textContent = LETTER_PS;
  Object.assign(p.style, {
    margin: '18px 0 0 0',
    fontSize: '14.25px',
    lineHeight: '1.55',
    fontFamily: "'Kalam', 'Caveat', cursive",
    color: '#183a70',
    letterSpacing: '0.009em',
    wordSpacing: '0.03em',
    overflowWrap: 'break-word',
    textShadow: '0 0 0.3px rgba(24,58,112,0.3)',
  });
  return p;
}

/**
 * Generates an exact A4 PDF preserving pastel pink borders, handwriting fonts,
 * blue ballpoint ink, emojis, and signature—automatically paginating across
 * multiple A4 sheets if content height ever exceeds one page.
 */
export async function exportLetterAsPDF(
  filename = 'A-Letter-From-My-Heart.pdf',
): Promise<void> {
  if (typeof document === 'undefined') return;

  // Wait for handwriting Google Fonts so glyphs never fall back to system sans
  if ('fonts' in document && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const host = document.createElement('div');
  Object.assign(host.style, {
    position: 'fixed',
    left: '-12000px',
    top: '0',
    width: `${A4_WIDTH_PX}px`,
    pointerEvents: 'none',
    zIndex: '-1',
  });
  document.body.appendChild(host);

  try {
    const pages: HTMLDivElement[] = [];
    let current = createA4PageElement();
    host.appendChild(current.page);
    pages.push(current.page);

    for (const block of LETTER_BLOCKS) {
      const node = createParagraphNode(
        block.text,
        block.kind,
        Boolean(block.indent),
        block.marginTopPx ?? 9,
        block.letterSpacing ?? '0.009em',
      );
      current.content.appendChild(node);

      if (
        current.content.scrollHeight > USABLE_HEIGHT_PX &&
        current.content.children.length > 1
      ) {
        current.content.removeChild(node);
        current = createA4PageElement();
        host.appendChild(current.page);
        pages.push(current.page);
        node.style.marginTop = '0px';
        current.content.appendChild(node);
      }
    }

    const sigNode = createSignatureNode();
    current.content.appendChild(sigNode);
    if (
      current.content.scrollHeight > USABLE_HEIGHT_PX &&
      current.content.children.length > 1
    ) {
      current.content.removeChild(sigNode);
      current = createA4PageElement();
      host.appendChild(current.page);
      pages.push(current.page);
      sigNode.style.marginTop = '16px';
      current.content.appendChild(sigNode);
    }

    const psNode = createPSNode();
    current.content.appendChild(psNode);
    if (
      current.content.scrollHeight > USABLE_HEIGHT_PX &&
      current.content.children.length > 1
    ) {
      current.content.removeChild(psNode);
      current = createA4PageElement();
      host.appendChild(current.page);
      pages.push(current.page);
      psNode.style.marginTop = '0px';
      current.content.appendChild(psNode);
    }

    // Small settle delay so fonts & emojis paint cleanly before rasterization
    await new Promise((resolve) => window.setTimeout(resolve, 160));

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    for (let i = 0; i < pages.length; i++) {
      if (i > 0) {
        pdf.addPage('a4', 'portrait');
      }
      const canvas = await html2canvas(pages[i], {
        scale: 2.2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#fdfbf8',
        width: A4_WIDTH_PX,
        height: A4_HEIGHT_PX,
        windowWidth: A4_WIDTH_PX,
        windowHeight: A4_HEIGHT_PX,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.96);
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    }

    pdf.save(filename);
  } finally {
    if (host.parentNode) {
      host.parentNode.removeChild(host);
    }
  }
}
