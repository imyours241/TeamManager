import { useState, useCallback, useMemo } from 'react';
import { TaskData, SubtaskData, TaskStatus, TaskPriority } from '../types/task';
import { useAuthStore } from '../store/useAuthStore';
import { useTaskFilterStore } from '../store/useTaskFilterStore';

// TODO: Replace with actual database helpers once DB is connected
// import * as taskQueries from '../database/helpers/taskQueries';

export interface CreateTaskInput {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: Date | null;
  dueDate: Date | null;
}

export interface CreateSubtaskInput {
  taskId: string;
  teamMemberId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  startDate: Date | null;
  dueDate: Date | null;
  sortOrder: number;
}

export interface DashboardStats {
  total: number;
  notStarted: number;
  inProgress: number;
  completed: number;
  issue: number;
  overdue: number;
}

export function useTasks() {
  const user = useAuthStore((s) => s.user);
  const { statusFilter, priorityFilter, assigneeFilter, sortBy, sortAsc } =
    useTaskFilterStore();
  const [tasks, setTasks] = useState<TaskData[]>([]);
  const [subtasks, setSubtasks] = useState<SubtaskData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setError(null);
      // TODO: const data = await taskQueries.getAllTasks(user.uid);
      // setTasks(data);
      setTasks([]);
      setSubtasks([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (statusFilter !== 'all') {
      result = result.filter((t) => t.status === statusFilter);
    }
    if (priorityFilter !== 'all') {
      result = result.filter((t) => t.priority === priorityFilter);
    }
    if (assigneeFilter) {
      const assignedTaskIds = subtasks
        .filter((s) => s.teamMemberId === assigneeFilter)
        .map((s) => s.taskId);
      result = result.filter((t) => assignedTaskIds.includes(t.id));
    }

    result.sort((a, b) => {
      let cmp = 0;
      switch (sortBy) {
        case 'due_date':
          cmp = (a.dueDate ?? Infinity) - (b.dueDate ?? Infinity);
          break;
        case 'priority': {
          const order: Record<TaskPriority, number> = {
            high: 0,
            medium: 1,
            low: 2,
          };
          cmp = order[a.priority] - order[b.priority];
          break;
        }
        case 'created_at':
          cmp = a.createdAt - b.createdAt;
          break;
        case 'title':
          cmp = a.title.localeCompare(b.title);
          break;
      }
      return sortAsc ? cmp : -cmp;
    });

    return result;
  }, [tasks, subtasks, statusFilter, priorityFilter, assigneeFilter, sortBy, sortAsc]);

  const dashboardStats = useMemo<DashboardStats>(() => {
    const now = Date.now();
    return {
      total: tasks.length,
      notStarted: tasks.filter((t) => t.status === 'not_started').length,
      inProgress: tasks.filter((t) => t.status === 'in_progress').length,
      completed: tasks.filter((t) => t.status === 'completed').length,
      issue: tasks.filter((t) => t.status === 'issue').length,
      overdue: tasks.filter(
        (t) =>
          t.dueDate !== null &&
          t.dueDate < now &&
          t.status !== 'completed',
      ).length,
    };
  }, [tasks]);

  const createTask = useCallback(
    async (input: CreateTaskInput) => {
      if (!user) throw new Error('User not authenticated');
      try {
        setIsLoading(true);
        setError(null);
        const now = Date.now();
        const newTask: TaskData = {
          id: `task_${now}`,
          userId: user.uid,
          title: input.title,
          description: input.description,
          status: input.status,
          priority: input.priority,
          startDate: input.startDate ? input.startDate.getTime() : null,
          dueDate: input.dueDate ? input.dueDate.getTime() : null,
          completedDate: null,
          progress: 0,
          isSynced: false,
          syncedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        // TODO: await taskQueries.insertTask(newTask);
        setTasks((prev) => [...prev, newTask]);
        return newTask;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create task');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const updateTask = useCallback(
    async (id: string, updates: Partial<CreateTaskInput>) => {
      try {
        setIsLoading(true);
        setError(null);
        // TODO: await taskQueries.updateTask(id, updates);
        setTasks((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...updates,
                  startDate:
                    updates.startDate !== undefined
                      ? updates.startDate
                        ? updates.startDate.getTime()
                        : null
                      : t.startDate,
                  dueDate:
                    updates.dueDate !== undefined
                      ? updates.dueDate
                        ? updates.dueDate.getTime()
                        : null
                      : t.dueDate,
                  completedDate:
                    updates.status === 'completed' ? Date.now() : t.completedDate,
                  updatedAt: Date.now(),
                }
              : t,
          ),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update task');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const deleteTask = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      // TODO: await taskQueries.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      setSubtasks((prev) => prev.filter((s) => s.taskId !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createSubtask = useCallback(
    async (input: CreateSubtaskInput) => {
      if (!user) throw new Error('User not authenticated');
      try {
        setIsLoading(true);
        setError(null);
        const now = Date.now();
        const newSubtask: SubtaskData = {
          id: `subtask_${now}`,
          userId: user.uid,
          taskId: input.taskId,
          teamMemberId: input.teamMemberId,
          title: input.title,
          description: input.description,
          status: input.status,
          startDate: input.startDate ? input.startDate.getTime() : null,
          dueDate: input.dueDate ? input.dueDate.getTime() : null,
          completedDate: null,
          sortOrder: input.sortOrder,
          isSynced: false,
          syncedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        // TODO: await taskQueries.insertSubtask(newSubtask);
        setSubtasks((prev) => [...prev, newSubtask]);
        return newSubtask;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create subtask');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const updateSubtask = useCallback(
    async (id: string, updates: Partial<CreateSubtaskInput>) => {
      try {
        setIsLoading(true);
        setError(null);
        // TODO: await taskQueries.updateSubtask(id, updates);
        setSubtasks((prev) =>
          prev.map((s) =>
            s.id === id
              ? {
                  ...s,
                  ...updates,
                  startDate:
                    updates.startDate !== undefined
                      ? updates.startDate
                        ? updates.startDate.getTime()
                        : null
                      : s.startDate,
                  dueDate:
                    updates.dueDate !== undefined
                      ? updates.dueDate
                        ? updates.dueDate.getTime()
                        : null
                      : s.dueDate,
                  completedDate:
                    updates.status === 'completed' ? Date.now() : s.completedDate,
                  updatedAt: Date.now(),
                }
              : s,
          ),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update subtask');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  return {
    tasks,
    filteredTasks,
    isLoading,
    error,
    dashboardStats,
    createTask,
    updateTask,
    deleteTask,
    createSubtask,
    updateSubtask,
  };
}
