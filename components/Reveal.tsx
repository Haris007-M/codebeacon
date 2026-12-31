// Children slide in as they scroll into view. Pure CSS (see .reveal in globals.css), so the content is
// always in the HTML and stays visible where scroll-driven animation is not supported.
export default function Reveal({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
