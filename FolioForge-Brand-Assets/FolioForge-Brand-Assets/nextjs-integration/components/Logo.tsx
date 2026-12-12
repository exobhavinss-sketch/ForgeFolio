import Image from "next/image";

type LogoProps = { className?: string; priority?: boolean };

/** FolioForge logo: dark on light themes, white on dark themes. Height-driven sizing. */
export default function Logo({ className = "h-8", priority = true }: LogoProps) {
  return (
    <span className={`inline-flex items-center ${className}`} aria-label="FolioForge">
      {/* Icon only on very small screens */}
      <Image src="/brand/folioforge-icon.svg" alt="" width={32} height={32} priority={priority}
        className="h-full w-auto sm:hidden dark:hidden" />
      <Image src="/brand/folioforge-icon-light.svg" alt="" width={32} height={32} priority={priority}
        className="hidden h-full w-auto dark:block dark:sm:hidden" />
      {/* Full logo from sm up */}
      <Image src="/brand/folioforge-primary.svg" alt="FolioForge" width={160} height={40} priority={priority}
        className="hidden h-full w-auto sm:block dark:sm:hidden" />
      <Image src="/brand/folioforge-primary-light.svg" alt="FolioForge" width={160} height={40} priority={priority}
        className="hidden h-full w-auto dark:sm:block" />
    </span>
  );
}
