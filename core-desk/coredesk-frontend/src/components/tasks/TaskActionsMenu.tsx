import { useState, useRef, useEffect } from "react";
import { MoreVertical, Edit2, Trash2, Archive } from "lucide-react";
import ConfirmDeleteModal from "./ConfirmDeleteModal";

interface TaskActionsMenuProps {
  taskId: string;
  onEdit: () => void;
  onRefresh: () => void;
  onArchive: () => void;
}

export default function TaskActionsMenu({ taskId, onEdit, onRefresh, onArchive }: TaskActionsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
      >
        <MoreVertical size={16} />
      </button>

      {isOpen && (
        <div 
          onClick={(e) => e.stopPropagation()}
          className="absolute right-0 mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl z-[9999] py-1 animate-in zoom-in-95 fade-in duration-200"
        >
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(false); onEdit(); }}
            className="w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
          >
            <Edit2 size={14} className="text-slate-400" />
            Edit Task
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsOpen(false); onArchive(); }}
            className="w-full px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
          >
            <Archive size={14} className="text-slate-400" />
            Archive Task
          </button>
          <div className="my-1 border-t border-slate-100" />
          <button 
            onClick={(e) => { 
              e.preventDefault();
              e.stopPropagation(); 
              setIsOpen(false); 
              setIsDeleteModalOpen(true); 
            }}
            className="w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
          >
            <Trash2 size={14} />
            Delete Task
          </button>
        </div>
      )}

      <ConfirmDeleteModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={onRefresh}
        taskId={taskId}
      />
    </div>
  );
}
