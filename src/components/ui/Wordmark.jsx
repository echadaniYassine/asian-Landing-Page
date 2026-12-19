export default function Wordmark({ size = 'md' }) {
  const badge = size === 'sm' ? 'size-9 text-lg' : 'size-11 text-[22px]';
  const word = size === 'sm' ? 'text-lg' : 'text-[23px]';
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden="true" className={`grid place-items-center rounded-full bg-accent font-display font-bold text-on-accent ${badge}`}>
        味
      </span>
      <span className={`font-display font-bold whitespace-nowrap text-ink ${word}`}>Asian Taste</span>
    </span>
  );
}
