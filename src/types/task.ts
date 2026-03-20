export type TaskStatus = 'not_started' | 'in_progress' | 'completed' | 'issue';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface TaskData {
  id: string;
  userId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  startDate: number | null;
  dueDate: number | null;
  completedDate: number | null;
  progress: number;
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export interface SubtaskData {
  id: string;
  userId: string;
  taskId: string;
  teamMemberId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  startDate: number | null;
  dueDate: number | null;
  completedDate: number | null;
  sortOrder: number;
  isSynced: boolean;
  syncedAt: number | null;
  createdAt: number;
  updatedAt: number;
}

export type TaskFilterStatus = 'all' | TaskStatus;
export type TaskFilterPriority = 'all' | TaskPriority;
export type TaskSortBy = 'due_date' | 'priority' | 'created_at' | 'title';
