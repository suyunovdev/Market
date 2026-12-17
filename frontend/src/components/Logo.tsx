interface Props {
  size?: number;
}

/**
 * Market belgisi (vaqtinchalik — Nurmuhammad T-09 da almashtiradi).
 * public/favicon.svg bilan bir xil shakl. Yonida "Market" yozuvi turadi, shuning uchun bezak.
 */
export function Logo({ size = 32 }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={{ display: 'block', flex: 'none' }}
    >
      <rect width="64" height="64" rx="15" fill="var(--ant-color-primary)" />
      <path fill="white" d={AWNING} />
      <path fill="white" d={BUILDING} fillRule="evenodd" />
    </svg>
  );
}

const AWNING = 'M17 14h30l5 11a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0z';
const BUILDING = 'M16 31h32v19H16zM28 37h8v13h-8z';
