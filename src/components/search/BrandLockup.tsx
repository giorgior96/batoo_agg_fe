import Image from "next/image";
import Link from "next/link";

export function BrandLockup({ className }: { className?: string }) {
  return (
    <Link href="/" className={className ? `brand-lockup ${className}` : "brand-lockup"} aria-label="Batoo Search home">
      <Image className="brand-lockup__logo" src="/icons/batoo-logo-dark.svg" alt="Batoo" width={118} height={34} priority />
      <span>SEARCH</span>
    </Link>
  );
}
