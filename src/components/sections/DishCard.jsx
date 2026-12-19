export default function DishCard({ dish, description, categoryLabel, currency, piecesLabel }) {
  return (
    <article
      data-tilt
      className="group flex w-[280px] shrink-0 snap-start flex-col gap-3.5 rounded-[28px] border border-line bg-bg p-5 transition-[border-color,transform] duration-300 hover:border-accent-2/60 md:w-[340px] dark:bg-surface-2"
    >
      <div className="relative grid aspect-[10/7.2] place-items-center overflow-hidden rounded-[20px] bg-surface dark:bg-bg/55">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,var(--at-glow),transparent_60%)]" />
        <img
          src={dish.image}
          width="400"
          height="400"
          loading="lazy"
          decoding="async"
          alt=""
          className="relative w-[72%] transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3"
        />
      </div>
      <p className="text-[11px] font-semibold tracking-[0.12em] text-accent-2 uppercase">
        {categoryLabel}
        {dish.pieces && <span className="text-muted"> · {dish.pieces} {piecesLabel}</span>}
      </p>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-[21px] font-bold md:text-2xl">{dish.name}</h3>
        <p className="shrink-0 font-semibold">
          {dish.price} {currency}
        </p>
      </div>
      <p className="text-sm leading-normal text-muted md:text-[15px]">{description}</p>
    </article>
  );
}
