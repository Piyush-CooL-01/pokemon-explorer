interface InfoChipProps {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}

export function InfoChip({
  icon: Icon,
  label,
  value,
}: InfoChipProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        {Icon && <Icon className="h-3 w-3" />}
        {label}
      </div>

      <p className="mt-0.5 text-sm font-medium">{value}</p>
    </div>
  );
}