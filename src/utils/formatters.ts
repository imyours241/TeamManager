import { formatDate } from './dateUtils';

interface MeetingMinutesOptions {
  title: string;
  date: Date;
  participants: string[];
}

export function formatMeetingMinutes(
  rawText: string,
  options: MeetingMinutesOptions,
): string {
  const { title, date, participants } = options;

  const lines: string[] = [
    `회의 제목: ${title}`,
    `일시: ${formatDate(date.getTime())}`,
    `참석자: ${participants.join(', ') || '(미입력)'}`,
    '',
    '─────────────────────────',
    '',
    '▶ 논의 내용',
    '',
    rawText,
    '',
    '─────────────────────────',
    '',
    '▶ 결정 사항',
    '',
    '(회의 중 결정된 사항을 입력해 주세요)',
    '',
    '▶ 후속 조치',
    '',
    '(후속 조치가 필요한 항목을 입력해 주세요)',
  ];

  return lines.join('\n');
}

export function formatInterviewRecord(
  rawText: string,
  memberName: string,
  date: Date,
): string {
  const lines: string[] = [
    `면담 대상: ${memberName}`,
    `면담 일시: ${formatDate(date.getTime())}`,
    '',
    '─────────────────────────',
    '',
    '▶ 면담 내용',
    '',
    rawText,
    '',
    '─────────────────────────',
    '',
    '▶ 주요 내용',
    '',
    '(핵심 사항을 정리해 주세요)',
    '',
    '▶ 후속 조치',
    '',
    '(후속 조치가 필요한 항목을 입력해 주세요)',
  ];

  return lines.join('\n');
}

export function formatProgressPercent(progress: number): string {
  return `${Math.round(progress)}%`;
}

export function calculateProgress(
  completedCount: number,
  totalCount: number,
): number {
  if (totalCount === 0) {
    return 0;
  }
  return Math.round((completedCount / totalCount) * 100);
}
