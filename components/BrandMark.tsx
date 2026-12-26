/** The Soldier to Millionaire challenge coin. One path, so the ring and star are true cut-outs on any background. */
export const COIN_PATH =
  'M4 50a46 46 0 1 0 92 0a46 46 0 1 0 -92 0zM10.75 50a39.25 39.25 0 1 0 78.5 0a39.25 39.25 0 1 0 -78.5 0zM14.25 50a35.75 35.75 0 1 0 71.5 0a35.75 35.75 0 1 0 -71.5 0zM50.00 24.00L56.91 42.49L76.63 43.35L61.18 55.63L66.46 74.65L50.00 63.76L33.54 74.65L38.82 55.63L23.37 43.35L43.09 42.49z'

export default function BrandMark({ size, color = '#C9A84C' }: { size: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d={COIN_PATH} fill={color} fillRule="evenodd" />
    </svg>
  )
}
