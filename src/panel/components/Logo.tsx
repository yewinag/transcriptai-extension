import logoSvg from '../../assets/logo.svg?raw';

// Inlined: the panel lives on youtube.com, where "/logo.svg" would be YouTube's URL.
const LOGO_SRC = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(logoSvg)}`;

export function Logo({ size }: { size: number }) {
  return <img src={LOGO_SRC} alt="" width={size} height={size} style={{ width: size, height: size }} />;
}
