import Image from "next/image";

type LogoProps = {
  className?: string;
  priority?: boolean;
  surface?: "light" | "dark";
  responsive?: boolean;
};

/**
 * FolioForge brand logo.
 * Uses dark-ink assets on light surfaces and white-ink assets on dark surfaces.
 */
export function Logo({
  className = "h-8",
  priority = true,
  surface = "light",
  responsive = true,
}: LogoProps) {
  const iconSrc =
    surface === "dark"
      ? "/brand/folioforge-icon-light.svg"
      : "/brand/folioforge-icon.svg";
  const primarySrc =
    surface === "dark"
      ? "/brand/folioforge-primary-light.svg"
      : "/brand/folioforge-primary.svg";

  return (
    <span className={`inline-flex items-center ${className}`}>
      {responsive && (
        <Image
          src={iconSrc}
          alt="FolioForge"
          width={32}
          height={32}
          priority={priority}
          className="h-full w-auto sm:hidden"
        />
      )}
      <Image
        src={primarySrc}
        alt="FolioForge"
        width={160}
        height={40}
        priority={priority}
        className={
          responsive
            ? "hidden h-full w-auto sm:block"
            : "h-full w-auto"
        }
      />
    </span>
  );
}

export default Logo;
