/**
 * Calculates word count from a text or HTML string
 */
export function calculateWordCount(textOrHtml: string): number {
  if (!textOrHtml) return 0;
  // Strip HTML tags
  const cleanText = textOrHtml.replace(/<[^>]*>/g, " ");
  // Match words
  const words = cleanText.trim().match(/\S+/g);
  return words ? words.length : 0;
}

/**
 * Calculates estimated reading time in minutes based on 200 wpm
 */
export function calculateReadingTime(wordCount: number): number {
  if (!wordCount || wordCount < 0) return 1;
  const wordsPerMinute = 200;
  const minutes = Math.ceil(wordCount / wordsPerMinute);
  return Math.max(1, minutes);
}
