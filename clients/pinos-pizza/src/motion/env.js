// Shared media-query flags.
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = matchMedia('(pointer: fine)').matches;
export const isMobile = () => innerWidth <= 760;
