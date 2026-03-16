import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  CheckSquare, 
  Plus, 
  ArrowLeft, 
  Search, 
  MoreVertical,
  Circle,
  Clock,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  List as ListIcon
} from "lucide-react";
import { apiClient } from "../../services/api/client";
import toast from "react-hot-toast";
import CreateTaskModal from "../../components/projects/CreateTaskModal";
import KanbanBoard from "../../components/tasks/KanbanBoard";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  dueDate?: string;
  assignedUserId?: string;
  assignedUserFullName?: string;
}

interface Project {
  id: string;
  name: string;
}

export default function ProjectTasksPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [projectRes, tasksRes] = await Promise.all([
        apiClient.get<Project>(`/api/Projects/${projectId}`),
        apiClient.get<Task[]>(`/api/Projects/${projectId}/tasks`)
      ]);
      setProject(projectRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      toast.error("Failed to load project tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Done": return <CheckCircle2 size={18} className="text-emerald-500" />;
      case "InProgress": return <Clock size={18} className="text-amber-500" />;
      default: return <Circle size={18} className="text-slate-300" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Done": return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "InProgress": return "bg-amber-50 text-amber-700 border-amber-100";
      default: return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-slate-500 font-medium animate-pulse">Loading tasks...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 h-full flex flex-col">
      {/* Breadcrumbs & Header */}
      <div className="space-y-4 shrink-0">
        <Link to="/projects" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 font-medium transition-colors group text-sm">
          <ArrowLeft size={14} />
          Back to Projects
        </Link>
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                <CheckSquare size={20} />
              </div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {project?.name}
              </h1>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
             {/* View Mode Switcher */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl mr-2">
              <button 
                onClick={() => setViewMode("list")}
                className={`p-1.5 rounded-lg transition-all ${viewMode === "list" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                title="List View"
              >
                <ListIcon size={18} />
              </button>
              <button 
                onClick={() => setViewMode("kanban")}
                className={`p-1.5 rounded-lg transition-all ${viewMode === "kanban" ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
                title="Kanban View"
              >
                <LayoutDashboard size={18} />
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all outline-none w-56 shadow-sm"
              />
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 active:scale-95 cursor-pointer"
            >
              <Plus size={14} />
              <span>New Task</span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        {tasks.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-400">
              <CheckSquare size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-900">No tasks here yet</h3>
            <p className="text-slate-500 max-w-sm mt-2">
              Break down your project into manageable tasks and start making progress.
            </p>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="mt-8 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all cursor-pointer"
            >
              Create First Task
            </button>
          </div>
        ) : viewMode === "kanban" ? (
          <KanbanBoard tasks={filteredTasks} onTasksChange={setTasks} onRefresh={fetchData} />
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Task</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Priority</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Assignee</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredTasks.map((task) => (
                    <tr key={task.id} className="hover:bg-slate-50/80 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(task.status)}
                          <div>
                            <p className={`font-bold text-slate-900 ${task.status === 'Done' ? 'line-through text-slate-400' : ''}`}>
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-1 max-w-xs">{task.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${getStatusColor(task.status)} uppercase tracking-tight`}>
                          {task.status}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <AlertCircle size={14} className={task.priority === 'High' ? 'text-red-500' : 'text-slate-300'} />
                          <span className="text-sm text-slate-700">{task.priority}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 font-medium text-slate-500 text-sm">
                        {new Date(task.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          {task.assignedUserFullName ? (
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[10px] font-bold text-blue-600">
                                {task.assignedUserFullName.charAt(0)}
                              </div>
                              <span className="text-sm text-slate-600">{task.assignedUserFullName}</span>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400">Unassigned</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreVertical size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <CreateTaskModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => fetchData()}
        projectId={projectId!}
      />
    </div>
  );
}
