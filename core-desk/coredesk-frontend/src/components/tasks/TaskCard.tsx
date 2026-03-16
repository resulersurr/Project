import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { 
  Calendar, 
  GripVertical
} from "lucide-react";
import TaskActionsMenu from "./TaskActionsMenu";
import toast from "react-hot-toast";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  assignedUserId?: string;
  assignedUserFullName?: string;
}

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
  onRefresh: () => void;
}

export default function TaskCard({ task, onClick, onRefresh }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task
    }
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const getPriorityColors = (priority: string) => {
    switch (priority) {
      case "High": return { text: "text-red-600 bg-red-50 border-red-100", bar: "bg-red-500" };
      case "Normal": return { text: "text-blue-600 bg-blue-50 border-blue-100", bar: "bg-blue-500" };
      default: return { text: "text-slate-500 bg-slate-50 border-slate-100", bar: "bg-slate-300" };
    }
  };

  const colors = getPriorityColors(task.priority);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest(".task-actions")) {
          return;
        }
        e.stopPropagation();
        onClick(task);
      }}
      className={`group bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all cursor-pointer relative overflow-visible flex ${isDragging ? 'z-50' : ''}`}
    >
      {/* Priority Bar */}
      <div className={`w-1.5 shrink-0 ${colors.bar}`} />

      <div className="flex-1 p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border uppercase tracking-wider ${colors.text}`}>
                {task.priority}
              </span>
            </div>
            <h4 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
              {task.title}
            </h4>
          </div>
          <div className="flex items-center gap-0.5 -mt-1 -mr-1 task-actions">
             <TaskActionsMenu 
               taskId={task.id}
               onEdit={() => onClick(task)}
               onRefresh={onRefresh}
               onArchive={() => toast.success("Task archived (Mock)")}
             />
             <div 
              className="p-1.5 text-slate-300 hover:text-slate-500 transition-colors"
              title="Drag to reorder"
            >
              <GripVertical size={16} />
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed h-8">
          {task.description || "No description provided."}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
          <div className="flex items-center gap-2">
            <Calendar size={12} className="text-slate-400" />
            <span className="text-[10px] font-semibold text-slate-400">
              {new Date(task.createdAt).toLocaleDateString()}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {task.assignedUserFullName ? (
              <div 
                className="w-6 h-6 rounded-full bg-blue-100 border border-blue-200 flex items-center justify-center text-[10px] font-bold text-blue-600 shadow-sm"
                title={`Assigned to ${task.assignedUserFullName}`}
              >
                {task.assignedUserFullName.charAt(0)}
              </div>
            ) : (
              <div 
                className="w-6 h-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-400"
                title="Unassigned"
              >
                ?
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
