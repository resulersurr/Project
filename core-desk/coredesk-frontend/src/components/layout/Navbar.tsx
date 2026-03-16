import { useState } from "react";
import { Search, Bell, Plus, LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { tokenStorage } from "../../services/auth/tokenStorage";
import CreateProjectModal from "../projects/CreateProjectModal";

export default function Navbar() {
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLogout = () => {
    tokenStorage.clearToken();
    navigate("/login");
  };

  return (
    <>
      <div className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-8 sticky top-0 z-10">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search projects or tasks..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-xl text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-lg shadow-blue-500/20 active:scale-95 cursor-pointer"
          >
            <Plus size={18} />
            <span>New Project</span>
          </button>

          <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>

          <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-xl transition-all relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
          </button>

          <button 
            onClick={handleLogout}
            className="p-2 text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all group"
            title="Logout"
          >
            <LogOut size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      <CreateProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={() => {
          // Success is handled by custom event in ProjectsPage
          // but we could navigate to /projects if we are not there
          if (window.location.pathname !== "/projects") {
            navigate("/projects");
          }
        }} 
      />
    </>
  );
}