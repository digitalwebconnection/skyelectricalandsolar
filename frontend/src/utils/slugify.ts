export function generateSlug(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/&/g, '-and-') // Replace & with 'and'
    .replace(/[^\w-]+/g, '') // Remove all non-word characters
    .replace(/--+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
}

export function validateSlug(slug: string): { isValid: boolean; error?: string } {
  if (!slug || !slug.trim()) {
    return { isValid: false, error: 'Slug cannot be empty.' };
  }
  const clean = slug.trim();
  if (clean.length < 3) {
    return { isValid: false, error: 'Slug must be at least 3 characters long.' };
  }
  if (clean.length > 120) {
    return { isValid: false, error: 'Slug cannot exceed 120 characters.' };
  }
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  if (!slugRegex.test(clean)) {
    return {
      isValid: false,
      error: 'Slug must only contain lowercase letters, numbers, and single hyphens without leading or trailing hyphens.',
    };
  }
  return { isValid: true };
}
