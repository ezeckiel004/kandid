import { STATUS_LABELS, TYPE_LABELS } from "@/lib/types";
import type { ApplicationStatus, ApplicationType } from "@/lib/types";

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className={`badge status-${status}`}>
      <i />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function TypeBadge({ type }: { type: ApplicationType }) {
  return <span className={`badge type-${type}`}>{TYPE_LABELS[type]}</span>;
}
