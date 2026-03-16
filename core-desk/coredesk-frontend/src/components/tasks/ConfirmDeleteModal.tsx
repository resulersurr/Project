import { AlertTriangle, X } from "lucide-react";
import { useState } from "react";
import { apiClient } from "../../services/api/client";
import toast from "react-hot-toast";

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  taskId: string;
}

export default function ConfirmDeleteModal({ isOpen, onClose, onConfirm, taskId }: ConfirmDeleteModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleDelete = async () => {
    try {
      setLoading(true);
      await apiClient.delete(`/api/Tasks/${taskId}`);
      toast.success("Task deleted successfully");
      onConfirm();
      onClose();
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to delete task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      />
      
      <div 
        onClick={(e) => e.stopPropagation()}
        className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 fade-in duration-300"
      >
        <div className="p-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600 flex-shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Delete Task</h3>
              <p className="text-sm text-slate-500">Are you sure you want to delete this task?</p>
            </div>
            <button 
              onClick={onClose}
              className="ml-auto p-2 hover:bg-slate-100 text-slate-400 rounded-lg transition-all"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 mt-8">
            <button
              onClick={onClose}
              className="px-5 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-500/20 transition-all flex items-center gap-2 active:scale-[0.98] disabled:opacity-70 disabled:pointer-events-none cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span>Delete Task</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
