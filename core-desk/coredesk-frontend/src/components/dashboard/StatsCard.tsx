import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  color: string;
}

export default function StatsCard({ title, value, icon: Icon, trend, color }: StatsCardProps) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
          {trend && (
            <p className="text-xs mt-2 font-medium text-emerald-600 flex items-center gap-1">
              <span>↑</span>
              <span>{trend}</span>
              <span className="text-slate-400 font-normal ml-1">this month</span>
            </p>
          )}
        </div>
        <div className={`p-3 rounded-xl transition-colors ${color} group-hover:scale-110 duration-200`}>
          <Icon size={24} className="text-white" />
        </div>
      </div>
    </div>
  );
}
