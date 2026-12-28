export const MOBILE = "not all and (min-width: 48rem)";

export function useIsMobile(report: (isMobile: boolean) => void): () => void {
  const query = matchMedia(MOBILE);
  const tell = (): void => report(query.matches);
  tell();
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
}
