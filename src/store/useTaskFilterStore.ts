import { create } from 'zustand';
import { TaskFilterStatus, TaskFilterPriority, TaskSortBy } from '../types/task';

interface TaskFilterState {
  statusFilter: TaskFilterStatus;
  priorityFilter: TaskFilterPriority;
  assigneeFilter: string | null;
  sortBy: TaskSortBy;
  sortAsc: boolean;
  setStatusFilter: (status: TaskFilterStatus) => void;
  setPriorityFilter: (priority: TaskFilterPriority) => void;
  setAssigneeFilter: (memberId: string | null) => void;
  setSortBy: (sortBy: TaskSortBy) => void;
  toggleSortDirection: () => void;
  resetFilters: () => void;
}

export const useTaskFilterStore = create<TaskFilterState>((set) => ({
  statusFilter: 'all',
  priorityFilter: 'all',
  assigneeFilter: null,
  sortBy: 'due_date',
  sortAsc: true,
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
  setAssigneeFilter: (assigneeFilter) => set({ assigneeFilter }),
  setSortBy: (sortBy) => set({ sortBy }),
  toggleSortDirection: () => set((s) => ({ sortAsc: !s.sortAsc })),
  resetFilters: () =>
    set({
      statusFilter: 'all',
      priorityFilter: 'all',
      assigneeFilter: null,
      sortBy: 'due_date',
      sortAsc: true,
    }),
}));
