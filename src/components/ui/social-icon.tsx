import Link from "next/link";

function SocialIcon({
  label,
  href,
  d,
}: {
  label: string;
  href: string;
  d: string;
}) {
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-fg/25 text-brand-fg/75 transition-colors hover:border-gold hover:text-gold"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden>
        <path d={d} />
      </svg>
    </Link>
  );
}

export { SocialIcon };