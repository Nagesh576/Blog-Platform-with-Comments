/**
 * Estimates reading time of a text in minutes
 * @param text The markdown or plain text content
 */
export function estimateReadingTime(text: string): string {
  const wordsPerMinute = 200;
  const cleanText = text.replace(/[#*`_\[\]()\-]/g, ''); // Remove basic markdown symbols
  const words = cleanText.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
}
