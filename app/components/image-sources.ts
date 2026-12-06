/** All candidates are pre-sized local WebP files, ready to serve without transcoding. */
export function imageSources(src: string, width: number, smallerWidths: number[]) {
  const basename = src.replace(/\.webp$/, "");
  const candidates = smallerWidths
    .filter((candidate) => candidate < width)
    .map((candidate) => `${basename}-${candidate}.webp ${candidate}w`);
  return [...candidates, `${src} ${width}w`].join(", ");
}
