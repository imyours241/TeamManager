import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export default class Observation extends Model {
  static table = 'observations';
  static associations = {
    team_members: { type: 'belongs_to' as const, key: 'team_member_id' },
    observation_categories: { type: 'belongs_to' as const, key: 'category_id' },
  };

  @text('user_id') userId!: string;
  @text('team_member_id') teamMemberId!: string;
  @text('category_id') categoryId!: string;
  @text('content') content!: string;
  @field('rating') rating!: number | null;
  @field('observation_date') observationDate!: number;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('team_members', 'team_member_id') teamMember: any;
  @relation('observation_categories', 'category_id') category: any;
}
