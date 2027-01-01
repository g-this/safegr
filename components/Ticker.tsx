/** Decorative scrolling strip of the newest alerts. The same items are in the list below, so it is hidden from screen readers. */
export default function Ticker({ titles }: { titles: string[] }) {
  if (titles.length === 0) return null;
  const line = titles.map((t) => (t.length > 70 ? `${t.slice(0, 69)}…` : t)).join('  ■  ');
  return (
    <div className="tick" aria-hidden="true">
      <div className="tick-in">
        <span>● {line}  ■ </span>
        <span>● {line}  ■ </span>
      </div>
    </div>
  );
}
