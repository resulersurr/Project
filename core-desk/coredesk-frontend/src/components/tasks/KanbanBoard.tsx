import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
  defaultDropAnimationSideEffects,
} from "@dnd-kit/core";
import { 
  arrayMove, 
  sortableKeyboardCoordinates 
} from "@dnd-kit/sortable";
import KanbanColumn from "./KanbanColumn";
import TaskCard from "./TaskCard";
import { apiClient } from "../../services/api/client";
import toast from "react-hot-toast";
import TaskDetailModal from "./TaskDetailModal";

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  assignedUserId?: string;
}

interface KanbanBoardProps {
  tasks: Task[];
  onTasksChange: (newTasks: Task[]) => void;
  onRefresh: () => void;
}

const COLUMNS = [
  { id: "Todo", title: "To Do" },
  { id: "InProgress", title: "In Progress" },
  { id: "Done", title: "Done" },
];

export default function KanbanBoard({ tasks, onTasksChange, onRefresh }: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsDetailModalOpen(true);
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveATask = active.data.current?.type === "Task";
    const isOverATask = over.data.current?.type === "Task";

    if (!isActiveATask) return;

    // Dropping a Task over another Task
    if (isActiveATask && isOverATask) {
      const activeIndex = tasks.findIndex((t) => t.id === activeId);
      const overIndex = tasks.findIndex((t) => t.id === overId);

      if (tasks[activeIndex].status !== tasks[overIndex].status) {
        const newTasks = [...tasks];
        newTasks[activeIndex].status = tasks[overIndex].status;
        onTasksChange(arrayMove(newTasks, activeIndex, overIndex));
      }
    }

    // Dropping a Task over a Column
    const isOverAColumn = COLUMNS.some((col) => col.id === overId);

    if (isActiveATask && isOverAColumn) {
      const activeIndex = tasks.findIndex((t) => t.id === activeId);

      if (tasks[activeIndex].status !== overId) {
        const newTasks = [...tasks];
        newTasks[activeIndex].status = String(overId);
        onTasksChange(arrayMove(newTasks, activeIndex, activeIndex));
      }
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) {
      setActiveTask(null);
      return;
    }

    const activeId = active.id;
    const overId = over.id;

    const activeIndex = tasks.findIndex((t) => t.id === activeId);
    const task = tasks[activeIndex];
    
    // Determine new status
    let newStatus = task.status;
    const isOverAColumn = COLUMNS.some((col) => col.id === overId);
    if (isOverAColumn) {
      newStatus = String(overId);
    } else {
      const overTask = tasks.find(t => t.id === overId);
      if (overTask) newStatus = overTask.status;
    }

    try {
      await apiClient.put(`/api/Tasks/${task.id}`, {
        title: task.title,
        description: task.description,
        status: newStatus,
        priority: task.priority
      });
      console.log(`Task ${task.id} updated to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update task status:", error);
      toast.error("Failed to sync task move");
    }

    setActiveTask(null);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-6 h-[calc(100vh-160px)] min-h-[500px]">
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={tasks.filter((t) => t.status === col.id)}
            onTaskClick={handleTaskClick}
            onRefresh={onRefresh}
          />
        ))}
      </div>

      <DragOverlay
        dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: "0.5",
              },
            },
          }),
        }}
      >
        {activeTask ? (
          <TaskCard 
            task={activeTask} 
            onClick={() => {}} 
            onRefresh={() => {}} 
          />
        ) : null}
      </DragOverlay>

      <TaskDetailModal 
        isOpen={isDetailModalOpen}
        task={selectedTask}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedTask(null);
        }}
        onUpdate={onRefresh}
        onDelete={onRefresh}
      />
    </DndContext>
  );
}
