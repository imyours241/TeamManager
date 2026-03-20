import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date } from '@nozbe/watermelondb/decorators';

export default class CoachingTemplate extends Model {
  static table = 'coaching_templates';

  @text('user_id') userId!: string | null;
  @text('title') title!: string;
  @text('category') category!: string;
  @text('content') content!: string;
  @field('is_system') isSystem!: boolean;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
