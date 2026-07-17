import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { STAT_NAMES } from "@/lib/constants";

interface StatBarProps {
  statName: string;
  value: number;
  max?: number;
  color?: string;
}

export function StatBar({
  statName,
  value,
  max = 255,
  color = "bg-primary",
}: StatBarProps) {
  const percentage = Math.min((value / max) * 100, 100);
  const label = STAT_NAMES[statName] ?? statName;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-muted-foreground">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <motion.div
          className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
        />
      </div>
    </div>
  );
}

interface StatsPanelProps {
  stats: { stat: { name: string }; base_stat: number }[];
}

const STAT_COLORS: Record<string, string> = {
  hp: "bg-red-500",
  attack: "bg-orange-500",
  defense: "bg-yellow-500",
  "special-attack": "bg-blue-500",
  "special-defense": "bg-green-500",
  speed: "bg-pink-500",
};

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <div className="space-y-3">
      {stats.map((s) => (
        <StatBar
          key={s.stat.name}
          statName={s.stat.name}
          value={s.base_stat}
          color={STAT_COLORS[s.stat.name] ?? "bg-primary"}
        />
      ))}
    </div>
  );
}
