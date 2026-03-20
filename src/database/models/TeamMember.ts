import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, children } from '@nozbe/watermelondb/decorators';

export default class TeamMember extends Model {
  static table = 'team_members';
  static associations = {
    observations: { type: 'has_many' as const, foreignKey: 'team_member_id' },
    interviews: { type: 'has_many' as const, foreignKey: 'team_member_id' },
    coaching_guides: { type: 'has_many' as const, foreignKey: 'team_member_id' },
    subtasks: { type: 'has_many' as const, foreignKey: 'team_member_id' },
  };

  @text('user_id') userId!: string;
  @text('name') name!: string;
  @text('position') position!: string;
  @text('role') role!: string;
  @text('department') department!: string;
  @text('email') email!: string;
  @text('phone') phone!: string;
  @field('join_date') joinDate!: number | null;
  @text('profile_note') profileNote!: string;
  @field('is_active') isActive!: boolean;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('observations') observations: any;
  @children('interviews') interviews: any;
  @children('coaching_guides') coachingGuides: any;
  @children('subtasks') assignedSubtasks: any;
}
