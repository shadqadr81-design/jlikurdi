/** Geometric tiger-stripe band, inspired by the faceted logo. */
export default function TigerStripes({
  className = '',
  color = '#09090b',
  flip = false,
}: {
  className?: string;
  color?: string;
  flip?: boolean;
}) {
  const stripes = Array.from({ length: 28 }, (_, i) => {
    const x = i * 52 + ((i * 37) % 19);
    const w = 16 + ((i * 13) % 22);
    const len = 40 + ((i * 29) % 70);
    const skew = ((i * 17) % 30) - 12;
    return `M${x},0 L${x + w},0 L${x + w * 0.55 + skew},${len} L${x + w * 0.2 + skew * 0.6},${len * 0.55} Z`;
  });
  return (
    <svg
      viewBox="0 0 1460 120"
      preserveAspectRatio="none"
      className={className}
      style={{ transform: flip ? 'scaleY(-1)' : undefined }}
      aria-hidden
    >
      {stripes.map((d, i) => (
        <path key={i} d={d} fill={i % 6 === 2 ? '#ff6b1a' : color} />
      ))}
    </svg>
  );
}
