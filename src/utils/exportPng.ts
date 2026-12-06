import { toPng } from 'html-to-image';

export interface ExportPngOptions {
  /** Override output pixel ratio (default: 3) */
  pixelRatio?: number;
  /** Override background fill color (default: #0B0B0D) */
  backgroundColor?: string;
  /** Prefer native Web Share Sheet (iOS / Android Stories) when available */
  preferNativeShare?: boolean;
  /** Share sheet title */
  shareTitle?: string;
}

function sanitizeFilenameSegment(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'card';
}

function triggerDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

async function dataUrlToFile(dataUrl: string, filename: string): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: 'image/png' });
}

function shouldIncludeNode(node: Node): boolean {
  if (node instanceof HTMLElement && node.dataset?.noExport === 'true') {
    return false;
  }
  return true;
}

/**
 * Exports a target DOM element as a clean high-resolution 9:16 PNG (`pixelRatio: 3`),
 * automatically stripping UI chrome tagged `data-no-export="true"`.
 *
 * When `preferNativeShare` is enabled on mobile browsers supporting `navigator.share`
 * with files (iOS Safari / Android Chrome), opens the native Share Sheet directly for
 * Instagram Stories, Messages, or Photos—falling back cleanly to PNG download on desktop.
 */
export async function exportElementAsPng(
  element: HTMLElement,
  name: string,
  options: ExportPngOptions = {}
): Promise<'shared' | 'downloaded'> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const pixelRatio = options.pixelRatio ?? 3;
  const backgroundColor = options.backgroundColor ?? '#0B0B0D';
  const filename = `ai-wrapped-2026-${sanitizeFilenameSegment(name)}.png`;

  const baseOptions = {
    pixelRatio,
    backgroundColor,
    cacheBust: true,
    skipAutoScale: true,
    filter: shouldIncludeNode,
  };

  let dataUrl: string;
  try {
    dataUrl = await toPng(element, baseOptions);
  } catch {
    dataUrl = await toPng(element, {
      ...baseOptions,
      skipFonts: true,
    });
  }

  if (
    options.preferNativeShare &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    try {
      const file = await dataUrlToFile(dataUrl, filename);
      const shareData: ShareData = {
        files: [file],
        title: options.shareTitle ?? '2026 AI Wrapped',
      };
      if (!navigator.canShare || navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return 'shared';
      }
    } catch (err) {
      // If user dismissed share sheet, do not force download; otherwise fall back
      if (err instanceof DOMException && err.name === 'AbortError') {
        return 'shared';
      }
    }
  }

  triggerDownload(dataUrl, filename);
  return 'downloaded';
}

export default exportElementAsPng;
