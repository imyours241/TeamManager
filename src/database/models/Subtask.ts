import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export default class Subtask extends Model {
  static table = 'subtasks';
  static associations = {
    tasks: { type: 'belongs_to' as const, key: 'task_id' },
    team_members: { type: 'belongs_to' as const, key: 'team_member_id' },
  };

  @text('user_id') userId!: string;
  @text('task_id') taskId!: string;
  @text('team_member_id') teamMemberId!: string | null;
  @text('title') title!: string;
  @text('description') description!: string;
  @text('status') status!: string;
  @field('start_date') startDate!: number | null;
  @field('due_date') dueDate!: number | null;
  @field('completed_date') completedDate!: number | null;
  @field('sort_order') sortOrder!: number;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('tasks', 'task_id') task: any;
  @relation('team_members', 'team_member_id') assignee: any;
}
