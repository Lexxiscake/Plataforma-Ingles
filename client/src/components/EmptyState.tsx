import { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="bg-surface border border-border rounded-xl py-14 px-6 text-center animate-enter">
      <p className="text-base font-medium text-text-primary mb-1">{title}</p>
      {description && <p className="text-sm text-text-secondary max-w-sm mx-auto">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
