// Text helpers shared by URLs and display code.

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
