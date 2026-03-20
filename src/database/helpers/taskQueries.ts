import { Database, Q } from '@nozbe/watermelondb';
import Task from '../models/Task';
import Subtask from '../models/Subtask';

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

/**
 * Get all tasks for a user, sorted by created_at descending.
 */
export async function getTasks(
  database: Database,
  userId: string,
): Promise<Task[]> {
  const collection = database.get<Task>('tasks');
  return collection
    .query(
      Q.where('user_id', userId),
      Q.sortBy('created_at', Q.desc),
    )
    .fetch();
}

/**
 * Get a single task by its ID.
 */
export async function getTaskById(
  database: Database,
  id: string,
): Promise<Task> {
  const collection = database.get<Task>('tasks');
  return collection.find(id);
}

/**
 * Get tasks filtered by status for a user.
 */
export async function getTasksByStatus(
  database: Database,
  userId: string,
  status: string,
): Promise<Task[]> {
  const collection = database.get<Task>('tasks');
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.where('status', status),
      ),
      Q.sortBy('created_at', Q.desc),
    )
    .fetch();
}

/**
 * Get tasks filtered by priority for a user.
 */
export async function getTasksByPriority(
  database: Database,
  userId: string,
  priority: string,
): Promise<Task[]> {
  const collection = database.get<Task>('tasks');
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.where('priority', priority),
      ),
      Q.sortBy('created_at', Q.desc),
    )
    .fetch();
}

/**
 * Get overdue tasks: tasks that have a due_date in the past and are not completed.
 */
export async function getOverdueTasks(
  database: Database,
  userId: string,
): Promise<Task[]> {
  const now = Date.now();
  const collection = database.get<Task>('tasks');
  return collection
    .query(
      Q.and(
        Q.where('user_id', userId),
        Q.where('due_date', Q.notEq(null)),
        Q.where('due_date', Q.lt(now)),
        Q.where('status', Q.notEq('completed')),
      ),
      Q.sortBy('due_date', Q.asc),
    )
    .fetch();
}

/**
 * Create a new task.
 */
export async function createTask(
  database: Database,
  userId: string,
  data: {
    title: string;
    description?: string;
    status?: string;
    priority: string;
    startDate?: number | null;
    dueDate?: number | null;
    progress?: number;
  },
): Promise<Task> {
  const collection = database.get<Task>('tasks');
  return database.write(async () => {
    return collection.create((task) => {
      task.userId = userId;
      task.title = data.title;
      task.description = data.description ?? '';
      task.status = data.status ?? 'not_started';
      task.priority = data.priority;
      task.startDate = data.startDate ?? null;
      task.dueDate = data.dueDate ?? null;
      task.completedDate = null;
      task.progress = data.progress ?? 0;
      task.isSynced = false;
    });
  });
}

/**
 * Update an existing task with partial data.
 */
export async function updateTask(
  task: Task,
  data: Partial<{
    title: string;
    description: string;
    status: string;
    priority: string;
    startDate: number | null;
    dueDate: number | null;
    completedDate: number | null;
    progress: number;
    isSynced: boolean;
    syncedAt: number | null;
  }>,
): Promise<Task> {
  return task.database.write(async () => {
    return task.update((t) => {
      if (data.title !== undefined) t.title = data.title;
      if (data.description !== undefined) t.description = data.description;
      if (data.status !== undefined) t.status = data.status;
      if (data.priority !== undefined) t.priority = data.priority;
      if (data.startDate !== undefined) t.startDate = data.startDate;
      if (data.dueDate !== undefined) t.dueDate = data.dueDate;
      if (data.completedDate !== undefined) t.completedDate = data.completedDate;
      if (data.progress !== undefined) t.progress = data.progress;
      if (data.isSynced !== undefined) t.isSynced = data.isSynced;
      if (data.syncedAt !== undefined) t.syncedAt = data.syncedAt;
    });
  });
}

/**
 * Mark a task as deleted (WatermelonDB soft-delete).
 */
export async function deleteTask(task: Task): Promise<void> {
  return task.database.write(async () => {
    await task.markAsDeleted();
  });
}

// ---------------------------------------------------------------------------
// Subtasks
// ---------------------------------------------------------------------------

/**
 * Get all subtasks for a task, sorted by sort_order ascending.
 */
export async function getSubtasks(
  database: Database,
  taskId: string,
): Promise<Subtask[]> {
  const collection = database.get<Subtask>('subtasks');
  return collection
    .query(
      Q.where('task_id', taskId),
      Q.sortBy('sort_order', Q.asc),
    )
    .fetch();
}

/**
 * Create a new subtask.
 */
export async function createSubtask(
  database: Database,
  userId: string,
  data: {
    taskId: string;
    teamMemberId?: string | null;
    title: string;
    description?: string;
    status?: string;
    startDate?: number | null;
    dueDate?: number | null;
    sortOrder: number;
  },
): Promise<Subtask> {
  const collection = database.get<Subtask>('subtasks');
  return database.write(async () => {
    return collection.create((subtask) => {
      subtask.userId = userId;
      subtask.taskId = data.taskId;
      subtask.teamMemberId = data.teamMemberId ?? null;
      subtask.title = data.title;
      subtask.description = data.description ?? '';
      subtask.status = data.status ?? 'not_started';
      subtask.startDate = data.startDate ?? null;
      subtask.dueDate = data.dueDate ?? null;
      subtask.completedDate = null;
      subtask.sortOrder = data.sortOrder;
      subtask.isSynced = false;
    });
  });
}

/**
 * Update an existing subtask with partial data.
 */
export async function updateSubtask(
  subtask: Subtask,
  data: Partial<{
    teamMemberId: string | null;
    title: string;
    description: string;
    status: string;
    startDate: number | null;
    dueDate: number | null;
    completedDate: number | null;
    sortOrder: number;
    isSynced: boolean;
    syncedAt: number | null;
  }>,
): Promise<Subtask> {
  return subtask.database.write(async () => {
    return subtask.update((s) => {
      if (data.teamMemberId !== undefined) s.teamMemberId = data.teamMemberId;
      if (data.title !== undefined) s.title = data.title;
      if (data.description !== undefined) s.description = data.description;
      if (data.status !== undefined) s.status = data.status;
      if (data.startDate !== undefined) s.startDate = data.startDate;
      if (data.dueDate !== undefined) s.dueDate = data.dueDate;
      if (data.completedDate !== undefined) s.completedDate = data.completedDate;
      if (data.sortOrder !== undefined) s.sortOrder = data.sortOrder;
      if (data.isSynced !== undefined) s.isSynced = data.isSynced;
      if (data.syncedAt !== undefined) s.syncedAt = data.syncedAt;
    });
  });
}

/**
 * Mark a subtask as deleted (WatermelonDB soft-delete).
 */
export async function deleteSubtask(subtask: Subtask): Promise<void> {
  return subtask.database.write(async () => {
    await subtask.markAsDeleted();
  });
}

// ---------------------------------------------------------------------------
// Dashboard Stats
// ---------------------------------------------------------------------------

export interface TaskDashboardStats {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  issue: number;
  overdue: number;
}

/**
 * Get aggregated task statistics for the dashboard.
 * Returns counts of total, completed, in-progress, not-started, issue, and overdue tasks.
 */
export async function getTaskDashboardStats(
  database: Database,
  userId: string,
): Promise<TaskDashboardStats> {
  const collection = database.get<Task>('tasks');
  const now = Date.now();

  const [total, completed, inProgress, notStarted, issue, overdue] =
    await Promise.all([
      collection
        .query(Q.where('user_id', userId))
        .fetchCount(),
      collection
        .query(
          Q.and(
            Q.where('user_id', userId),
            Q.where('status', 'completed'),
          ),
        )
        .fetchCount(),
      collection
        .query(
          Q.and(
            Q.where('user_id', userId),
            Q.where('status', 'in_progress'),
          ),
        )
        .fetchCount(),
      collection
        .query(
          Q.and(
            Q.where('user_id', userId),
            Q.where('status', 'not_started'),
          ),
        )
        .fetchCount(),
      collection
        .query(
          Q.and(
            Q.where('user_id', userId),
            Q.where('status', 'issue'),
          ),
        )
        .fetchCount(),
      collection
        .query(
          Q.and(
            Q.where('user_id', userId),
            Q.where('due_date', Q.notEq(null)),
            Q.where('due_date', Q.lt(now)),
            Q.where('status', Q.notEq('completed')),
          ),
        )
        .fetchCount(),
    ]);

  return { total, completed, inProgress, notStarted, issue, overdue };
}
