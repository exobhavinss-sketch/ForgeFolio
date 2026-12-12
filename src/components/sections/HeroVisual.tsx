/** Responsive, art-directed hero visual for the landing page. */
export function HeroVisual({ className = "" }: { className?: string }) {
  return (
    <picture>
      <source
        media="(max-width: 639px)"
        srcSet="/images/hero/hero-mobile.webp"
        width={900}
        height={1200}
      />
      <source
        media="(max-width: 1023px)"
        srcSet="/images/hero/hero-tablet.webp"
        width={1200}
        height={900}
      />
      <source
        media="(min-width: 1536px)"
        srcSet="/images/hero/hero-wide.webp"
        width={1920}
        height={800}
      />
      <img
        src="/images/hero/hero-desktop.webp"
        alt="A student portfolio website shown on desktop and mobile"
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        className={`h-auto w-full ${className}`}
      />
    </picture>
  );
}

export default HeroVisual;
