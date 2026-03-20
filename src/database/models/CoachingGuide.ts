import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export default class CoachingGuide extends Model {
  static table = 'coaching_guides';
  static associations = {
    team_members: { type: 'belongs_to' as const, key: 'team_member_id' },
  };

  @text('user_id') userId!: string;
  @text('team_member_id') teamMemberId!: string;
  @text('template_id') templateId!: string | null;
  @text('title') title!: string;
  @text('content') content!: string;
  @text('source_data') sourceData!: string;
  @text('generation_mode') generationMode!: string;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('team_members', 'team_member_id') teamMember: any;
}
