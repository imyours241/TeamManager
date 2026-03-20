import { create } from 'zustand';
import { TaskData, SubtaskData, TaskStatus, TaskPriority } from '../types/task';

export interface CreateTaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: Date | null;
  dueDate: Date | null;
}

export interface CreateSubtaskInput {
  title: string;
  description: string;
  assignee: string;
  status: TaskStatus;
  startDate: Date | null;
  dueDate: Date | null;
}

interface TaskStore {
  tasks: TaskData[];
  subtasks: SubtaskData[];
  isLoading: boolean;
  error: string | null;

  // Task Actions
  addTask: (userId: string, input: CreateTaskInput) => TaskData;
  updateTask: (id: string, updates: Partial<CreateTaskInput>) => void;
  deleteTask: (id: string) => void;

  // Subtask Actions
  addSubtask: (userId: string, taskId: string, input: CreateSubtaskInput) => SubtaskData;
  updateSubtask: (id: string, updates: Partial<CreateSubtaskInput>) => void;
  deleteSubtask: (id: string) => void;
  toggleSubtaskComplete: (id: string) => void;
  getSubtasksForTask: (taskId: string) => SubtaskData[];

  clearError: () => void;
}

// 하위업무 완료율로 상위 업무 진행률 자동 계산
function recalcProgress(tasks: TaskData[], subtasks: SubtaskData[], taskId: string): TaskData[] {
  const taskSubtasks = subtasks.filter((s) => s.taskId === taskId);
  if (taskSubtasks.length === 0) return tasks;

  const completedCount = taskSubtasks.filter((s) => s.status === 'completed').length;
  const progress = Math.round((completedCount / taskSubtasks.length) * 100);

  return tasks.map((t) =>
    t.id === taskId
      ? { ...t, progress, updatedAt: Date.now() }
      : t,
  );
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  subtasks: [],
  isLoading: false,
  error: null,

  addTask: (userId: string, input: CreateTaskInput) => {
    const now = Date.now();
    const newTask: TaskData = {
      id: `task_${now}_${Math.random().toString(36).substr(2, 5)}`,
      userId,
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      startDate: input.startDate ? input.startDate.getTime() : null,
      dueDate: input.dueDate ? input.dueDate.getTime() : null,
      completedDate: input.status === 'completed' ? now : null,
      progress: input.status === 'completed' ? 100 : 0,
      isSynced: false,
      syncedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    set((state) => ({
      tasks: [...state.tasks, newTask],
    }));
    return newTask;
  },

  updateTask: (id: string, updates: Partial<CreateTaskInput>) => {
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              ...(updates.title !== undefined ? { title: updates.title } : {}),
              ...(updates.description !== undefined ? { description: updates.description } : {}),
              ...(updates.status !== undefined ? { status: updates.status } : {}),
              ...(updates.priority !== undefined ? { priority: updates.priority } : {}),
              ...(updates.startDate !== undefined
                ? { startDate: updates.startDate ? updates.startDate.getTime() : null }
                : {}),
              ...(updates.dueDate !== undefined
                ? { dueDate: updates.dueDate ? updates.dueDate.getTime() : null }
                : {}),
              ...(updates.status === 'completed'
                ? { completedDate: Date.now(), progress: 100 }
                : {}),
              updatedAt: Date.now(),
            }
          : t,
      ),
    }));
  },

  deleteTask: (id: string) => {
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      subtasks: state.subtasks.filter((s) => s.taskId !== id),
    }));
  },

  addSubtask: (userId: string, taskId: string, input: CreateSubtaskInput) => {
    const now = Date.now();
    const { subtasks } = get();
    const existingCount = subtasks.filter((s) => s.taskId === taskId).length;

    const newSubtask: SubtaskData = {
      id: `sub_${now}_${Math.random().toString(36).substr(2, 5)}`,
      userId,
      taskId,
      teamMemberId: input.assignee || null,
      title: input.title,
      description: input.description,
      status: input.status,
      startDate: input.startDate ? input.startDate.getTime() : null,
      dueDate: input.dueDate ? input.dueDate.getTime() : null,
      completedDate: input.status === 'completed' ? now : null,
      sortOrder: existingCount,
      isSynced: false,
      syncedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    set((state) => {
      const newSubtasks = [...state.subtasks, newSubtask];
      const newTasks = recalcProgress(state.tasks, newSubtasks, taskId);
      return { subtasks: newSubtasks, tasks: newTasks };
    });

    return newSubtask;
  },

  updateSubtask: (id: string, updates: Partial<CreateSubtaskInput>) => {
    set((state) => {
      const target = state.subtasks.find((s) => s.id === id);
      if (!target) return state;

      const newSubtasks = state.subtasks.map((s) =>
        s.id === id
          ? {
              ...s,
              ...(updates.title !== undefined ? { title: updates.title } : {}),
              ...(updates.description !== undefined ? { description: updates.description } : {}),
              ...(updates.assignee !== undefined ? { teamMemberId: updates.assignee || null } : {}),
              ...(updates.status !== undefined ? { status: updates.status } : {}),
              ...(updates.startDate !== undefined
                ? { startDate: updates.startDate ? updates.startDate.getTime() : null }
                : {}),
              ...(updates.dueDate !== undefined
                ? { dueDate: updates.dueDate ? updates.dueDate.getTime() : null }
                : {}),
              ...(updates.status === 'completed'
                ? { completedDate: Date.now() }
                : {}),
              updatedAt: Date.now(),
            }
          : s,
      );
      const newTasks = recalcProgress(state.tasks, newSubtasks, target.taskId);
      return { subtasks: newSubtasks, tasks: newTasks };
    });
  },

  deleteSubtask: (id: string) => {
    set((state) => {
      const target = state.subtasks.find((s) => s.id === id);
      if (!target) return state;

      const newSubtasks = state.subtasks.filter((s) => s.id !== id);
      const newTasks = recalcProgress(state.tasks, newSubtasks, target.taskId);
      return { subtasks: newSubtasks, tasks: newTasks };
    });
  },

  toggleSubtaskComplete: (id: string) => {
    set((state) => {
      const target = state.subtasks.find((s) => s.id === id);
      if (!target) return state;

      const newStatus: TaskStatus = target.status === 'completed' ? 'not_started' : 'completed';
      const newSubtasks = state.subtasks.map((s) =>
        s.id === id
          ? {
              ...s,
              status: newStatus,
              completedDate: newStatus === 'completed' ? Date.now() : null,
              updatedAt: Date.now(),
            }
          : s,
      );
      const newTasks = recalcProgress(state.tasks, newSubtasks, target.taskId);
      return { subtasks: newSubtasks, tasks: newTasks };
    });
  },

  getSubtasksForTask: (taskId: string) => {
    return get().subtasks
      .filter((s) => s.taskId === taskId)
      .sort((a, b) => a.sortOrder - b.sortOrder);
  },

  clearError: () => set({ error: null }),
}));
