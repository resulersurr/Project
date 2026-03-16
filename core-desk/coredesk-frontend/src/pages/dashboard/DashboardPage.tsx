import { useState, useEffect } from "react";
import {
  Briefcase,
  CheckSquare,
  CheckCircle,
  Calendar,
  ArrowRight,
  PlusCircle,
  AlertCircle
} from "lucide-react";
import StatsCard from "../../components/dashboard/StatsCard";
import ActivityList from "../../components/dashboard/ActivityList";
import { apiClient } from "../../services/api/client";

interface DashboardStats {
  activeProjects: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  overdueTasks: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await apiClient.get<DashboardStats>("/api/Dashboard/stats");
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statsConfig = [
    { title: "Active Projects", value: stats?.activeProjects ?? 0, icon: Briefcase, color: "bg-blue-500" },
    { title: "Total Tasks", value: stats?.totalTasks ?? 0, icon: CheckSquare, color: "bg-indigo-500" },
    { title: "In Progress", value: stats?.inProgressTasks ?? 0, icon: CheckCircle, color: "bg-amber-500" },
    { title: "Overdue", value: stats?.overdueTasks ?? 0, icon: AlertCircle, color: "bg-red-500" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
            Welcome back, Resul 👋
          </h1>
          <p className="text-slate-500 mt-1 flex items-center gap-2">
            <Calendar size={16} />
            Today is Saturday, March 14, 2026. You have {stats?.totalTasks ?? 0} total tasks.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-all flex items-center gap-2 cursor-pointer">
            View Schedule
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsConfig.map((stat) => (
          <StatsCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Section (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          <ActivityList />

          {/* Projects Quick View Placeholder */}
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-400">
              <PlusCircle size={32} />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Start a new project</h4>
            <p className="text-slate-500 max-w-sm mt-2">
              Organize your tasks, files and team members in one place for better productivity.
            </p>
            <button className="mt-6 text-blue-600 font-semibold hover:underline cursor-pointer">
              Browse templates
            </button>
          </div>
        </div>

        {/* Sidebar Section (1/3) */}
        <div className="space-y-6">
          <div className="bg-slate-900 text-white p-6 rounded-2xl relative overflow-hidden shadow-xl shadow-slate-900/10">
            <div className="relative z-10">
              <h4 className="font-bold text-xl mb-2">Upgrade to Pro</h4>
              <p className="text-slate-400 text-sm mb-6">
                Get unlimited projects, advanced analytics and custom permissions.
              </p>
              <button className="w-full bg-blue-600 hover:bg-blue-700 py-3 rounded-xl font-bold transition-all cursor-pointer">
                Try Pro for Free
              </button>
            </div>
            {/* Visual Decoration */}
            <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-4">Team Availability</h4>
            <div className="space-y-4">
              {['Resul', 'Ayşe', 'Mehmet', 'Elif'].map((name, i) => (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] ${['bg-blue-100 text-blue-600', 'bg-purple-100 text-purple-600', 'bg-orange-100 text-orange-600', 'bg-emerald-100 text-emerald-600'][i]}`}>
                      {name[0]}
                    </div>
                    <span className="text-sm font-medium text-slate-700">{name}</span>
                  </div>
                  <div className={`w-2 h-2 rounded-full ${i === 2 ? 'bg-amber-400' : 'bg-emerald-400'}`}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}