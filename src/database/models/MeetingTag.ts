import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export default class MeetingTag extends Model {
  static table = 'meeting_tags';
  static associations = {
    meetings: { type: 'belongs_to' as const, key: 'meeting_id' },
  };

  @text('meeting_id') meetingId!: string;
  @text('tag_name') tagName!: string;
  @field('is_auto') isAuto!: boolean;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('meetings', 'meeting_id') meeting: any;
}
