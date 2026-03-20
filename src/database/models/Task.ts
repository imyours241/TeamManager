import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, children } from '@nozbe/watermelondb/decorators';

export default class Task extends Model {
  static table = 'tasks';
  static associations = {
    subtasks: { type: 'has_many' as const, foreignKey: 'task_id' },
  };

  @text('user_id') userId!: string;
  @text('title') title!: string;
  @text('description') description!: string;
  @text('status') status!: string;
  @text('priority') priority!: string;
  @field('start_date') startDate!: number | null;
  @field('due_date') dueDate!: number | null;
  @field('completed_date') completedDate!: number | null;
  @field('progress') progress!: number;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('subtasks') subtasks: any;
}
