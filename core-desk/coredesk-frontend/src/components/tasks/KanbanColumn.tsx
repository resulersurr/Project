import { useDroppable } from "@dnd-kit/core";
import { 
  SortableContext, 
  verticalListSortingStrategy 
} from "@dnd-kit/sortable";
import { MoreHorizontal, Plus } from "lucide-react";
import TaskCard from "./TaskCard";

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

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onRefresh: () => void;
}

export default function KanbanColumn({ id, title, tasks, onTaskClick, onRefresh }: KanbanColumnProps) {
  const { setNodeRef } = useDroppable({
    id: id,
  });

  const getStatusColor = (statusId: string) => {
    switch (statusId) {
      case "Todo": return "bg-slate-400";
      case "InProgress": return "bg-amber-400";
      case "Done": return "bg-emerald-400";
      default: return "bg-blue-400";
    }
  };

  return (
    <div className="flex flex-col w-full min-w-[300px] h-full bg-slate-50/50 rounded-2xl border border-slate-100/50 p-3">
      <div className="flex items-center justify-between mb-4 px-2 pt-1">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${getStatusColor(id)}`} />
          <h3 className="font-bold text-slate-700 text-sm uppercase tracking-wider">
            {title}
          </h3>
          <span className="ml-2 px-2 py-0.5 bg-slate-200/50 text-slate-500 rounded-full text-[10px] font-bold">
            {tasks.length}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
            <Plus size={16} />
          </button>
          <button className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors">
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className="kanban-tasks flex-1 flex flex-col gap-3 min-h-[150px] overflow-y-auto pr-1"
      >
        <SortableContext
          id={id}
          items={tasks.map(t => t.id)}
          strategy={verticalListSortingStrategy}
        >
          {tasks.map((task) => (
            <TaskCard 
              key={task.id} 
              task={task} 
              onClick={onTaskClick}
              onRefresh={onRefresh}
            />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
