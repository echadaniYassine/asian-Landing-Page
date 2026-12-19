const base =
  'inline-flex items-center justify-center gap-2.5 rounded-full font-semibold transition-[background-color,color,border-color,transform] duration-300 will-change-transform';
const variants = {
  fill: 'bg-accent text-on-accent hover:brightness-110',
  line: 'border border-line text-ink hover:border-ink',
};
const sizes = {
  md: 'px-7 py-4 text-base',
  sm: 'px-5 py-3 text-sm',
};

export default function Button({ as: Tag = 'a', variant = 'fill', size = 'md', className = '', children, ...props }) {
  return (
    <Tag data-magnetic className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </Tag>
  );
}
