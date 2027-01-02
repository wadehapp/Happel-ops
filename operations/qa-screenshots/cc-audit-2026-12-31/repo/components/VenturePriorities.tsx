export function VenturePriorities({
  items,
  accent,
  glow,
}: {
  items: string[];
  accent: string;
  glow: string;
}) {
  return (
    <ul className="venture-priorities">
      {items.map((item) => (
        <li key={item} style={{ ["--venture-dot" as string]: accent, ["--venture-glow" as string]: glow }}>
          <span className="venture-dot" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
