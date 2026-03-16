import { useState, useEffect } from "react";
import { 
  Clock,
  Activity as ActivityIcon
} from "lucide-react";
import { apiClient } from "../../services/api/client";

interface Activity {
  message: string;
  createdAt: string;
  userName: string;
}

export default function ActivityList() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const response = await apiClient.get("/api/activities");
      setActivities(response.data);
    } catch (error) {
      console.error("Failed to fetch activities:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-6 border-b border-slate-50 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 flex items-center gap-2">
          <Clock size={18} className="text-slate-400" />
          Recent Activity
        </h3>
        <button 
          onClick={fetchActivities}
          className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          Refresh
        </button>
      </div>

      <div className="divide-y divide-slate-50">
        {activities.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-400">No recent activity found.</p>
          </div>
        ) : (
          activities.map((item, index) => (
            <div key={index} className="p-5 flex items-start gap-4 hover:bg-slate-50/50 transition-colors">
              <div className="p-2 rounded-lg text-blue-500 bg-blue-50">
                <ActivityIcon size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800 font-medium">
                  {item.message}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-slate-500">by {item.userName || "Unknown"}</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-xs text-slate-400">{getTimeAgo(item.createdAt)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
