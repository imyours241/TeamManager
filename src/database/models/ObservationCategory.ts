import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date } from '@nozbe/watermelondb/decorators';

export default class ObservationCategory extends Model {
  static table = 'observation_categories';

  @text('user_id') userId!: string;
  @text('name') name!: string;
  @text('description') description!: string;
  @field('sort_order') sortOrder!: number;
  @field('is_default') isDefault!: boolean;
  @field('is_active') isActive!: boolean;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;
}
