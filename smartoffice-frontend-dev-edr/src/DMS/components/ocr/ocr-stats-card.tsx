
"use client";
import { LucideIcon } from "lucide-react";
interface OCRStatsCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  value: string;
  color: string;
  bgColor: string;
}

export function OCRStatsCard({
  icon: Icon,
  title,
  description,
  value,
  color,
  bgColor,
}: OCRStatsCardProps) {
  return (
    <div className="rounded-lg border border-dms-border bg-dms-surface p-4">
      <div className="flex items-center gap-3">
        <div className={`rounded-md ${bgColor} p-2`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-dms-text-strong truncate">
            {title}
          </p>
          <p className="text-xs text-dms-text-secondary truncate">{description}</p>
        </div>
        <div className="text-lg font-bold text-dms-text-strong">{value}</div>
      </div>
    </div>
  );
}