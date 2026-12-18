const COMBINING_MARKS = /[\u0300-\u036f]/g;

/** Turns a title into a lowercase URL slug: "Crème Brûlée, 2 ways!" -> "creme-brulee-2-ways". */
export function slugify(input: string): string {
  return input
    .normalize('NFKD')
    .replace(COMBINING_MARKS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Slugifies `input` and, if the slug is already taken, appends the smallest
 * free numeric suffix starting at 2: "hello", "hello-2", "hello-3", ...
 */
export function uniqueSlug(input: string, taken: ReadonlySet<string>): string {
  const base = slugify(input);
  if (base === '') {
    throw new RangeError('input has no letters or digits to build a slug from');
  }
  if (!taken.has(base)) {
    return base;
  }
  for (let suffix = 2; ; suffix++) {
    const candidate = `${base}-${suffix}`;
    if (!taken.has(candidate)) {
      return candidate;
    }
  }
}
