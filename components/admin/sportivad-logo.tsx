export function SportivadLogoMark({
  className = "w-8 h-8",
  alt = "Sportivad",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src="/icon.png"
      alt={alt}
      width={32}
      height={32}
      className={`object-contain shrink-0 ${className}`}
      decoding="async"
    />
  );
}