import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Logo({ href = "/", label = "Kandid" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="brand" aria-label={label}>
      <span className="brand-mark">
        <Sparkles size={17} strokeWidth={2.2} />
      </span>
      {label}
    </Link>
  );
}
