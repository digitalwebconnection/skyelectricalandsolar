/**
 * Basic HTML sanitizer to strip dangerous script tags and inline event handlers
 */
export function sanitizeHtml(rawHtml: string): string {
  if (!rawHtml) return "";

  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:[^"']*/gi, "");
}
