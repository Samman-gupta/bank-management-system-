import { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  variant?: "default" | "primary" | "accent" | "warning";
}

const variantStyles = {
  default: "bg-card border border-border",
  primary: "bg-primary/10 border border-primary/20",
  accent: "bg-accent/10 border border-accent/20",
  warning: "bg-warning/10 border border-warning/20",
};

const iconStyles = {
  default: "text-muted-foreground",
  primary: "text-primary",
  accent: "text-accent",
  warning: "text-warning",
};

export default function StatCard({ label, value, icon: Icon, trend, variant = "default" }: StatCardProps) {
  return (
    <div className={`rounded-xl p-5 animate-fade-in ${variantStyles[variant]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <Icon className={`h-5 w-5 ${iconStyles[variant]}`} />
      </div>
      <p className="text-2xl font-bold font-display text-card-foreground">{value}</p>
      {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
    </div>
  );
}
