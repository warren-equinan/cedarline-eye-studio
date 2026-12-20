export interface ReadingProgressInput {
  scrollY: number;
  // Offset of the article from the top of the document.
  articleTop: number;
  articleHeight: number;
  viewportHeight: number;
}

// Reading progress as an integer from 0 to 100: how much of the article the bottom
// edge of the viewport has passed. Invalid measurements give 0.
export function calculateReadingProgress(input: ReadingProgressInput): number {
  const { scrollY, articleTop, articleHeight, viewportHeight } = input;
  if (
    !Number.isFinite(scrollY) ||
    !Number.isFinite(articleTop) ||
    !Number.isFinite(viewportHeight) ||
    !Number.isFinite(articleHeight) ||
    articleHeight <= 0
  ) {
    return 0;
  }
  const ratio = (scrollY + viewportHeight - articleTop) / articleHeight;
  return Math.round(Math.min(1, Math.max(0, ratio)) * 100);
}
