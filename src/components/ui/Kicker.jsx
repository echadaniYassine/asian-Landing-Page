export default function Kicker({ index, children }) {
  return (
    <p className="flex items-center gap-3.5 text-[13px] font-semibold tracking-[0.12em] text-accent-2 uppercase" data-reveal>
      <span>{index}</span>
      <span aria-hidden="true" className="h-px w-8 bg-accent-2" />
      <span>{children}</span>
    </p>
  );
}
