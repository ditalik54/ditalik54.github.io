// Static export on GitHub Pages: plain <img> and links to files in /public need the base path.
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${BASE}${path}`;
