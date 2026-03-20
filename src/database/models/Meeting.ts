import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, children } from '@nozbe/watermelondb/decorators';

export default class Meeting extends Model {
  static table = 'meetings';
  static associations = {
    meeting_tags: { type: 'has_many' as const, foreignKey: 'meeting_id' },
  };

  @text('user_id') userId!: string;
  @text('title') title!: string;
  @text('content') content!: string;
  @text('raw_transcript') rawTranscript!: string;
  @text('input_mode') inputMode!: string;
  @field('meeting_date') meetingDate!: number;
  @text('participants') participants!: string;
  @text('summary') summary!: string;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @children('meeting_tags') tags: any;

  get participantsList(): string[] {
    try { return JSON.parse(this.participants || '[]'); } catch { return []; }
  }
}
