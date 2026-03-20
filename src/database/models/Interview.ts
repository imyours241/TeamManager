import { Model } from '@nozbe/watermelondb';
import { field, text, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export default class Interview extends Model {
  static table = 'interviews';
  static associations = {
    team_members: { type: 'belongs_to' as const, key: 'team_member_id' },
  };

  @text('user_id') userId!: string;
  @text('team_member_id') teamMemberId!: string;
  @text('title') title!: string;
  @text('content') content!: string;
  @text('raw_transcript') rawTranscript!: string;
  @text('input_mode') inputMode!: string;
  @field('interview_date') interviewDate!: number;
  @field('duration_minutes') durationMinutes!: number | null;
  @text('key_points') keyPoints!: string;
  @text('action_items') actionItems!: string;
  @field('is_synced') isSynced!: boolean;
  @field('synced_at') syncedAt!: number | null;
  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  @relation('team_members', 'team_member_id') teamMember: any;

  get keyPointsList(): string[] {
    try { return JSON.parse(this.keyPoints || '[]'); } catch { return []; }
  }
  get actionItemsList(): string[] {
    try { return JSON.parse(this.actionItems || '[]'); } catch { return []; }
  }
}
