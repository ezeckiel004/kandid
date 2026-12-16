import Link from "next/link";

export function Logo({ href = "/", label = "Kandid" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="brand" aria-label={label}>
      <span className="brand-word">
        Kandid<span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
