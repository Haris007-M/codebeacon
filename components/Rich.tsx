// Renders text with `inline code` and line breaks (no HTML injection).
export default function Rich({ text, className = "" }: { text: string; className?: string }) {
  const lines = text.split("\n");
  return (
    <span className={className}>
      {lines.map((line, li) => (
        <span key={li}>
          {li > 0 && <br />}
          {line.split(/(`[^`]+`)/g).map((part, i) =>
            part.startsWith("`") && part.endsWith("`") && part.length > 2
              ? <code key={i} className="rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[0.88em]">{part.slice(1, -1)}</code>
              : <span key={i}>{part}</span>
          )}
        </span>
      ))}
    </span>
  );
}
