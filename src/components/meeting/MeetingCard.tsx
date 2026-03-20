import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../common/Card';
import { TagChip } from '../common/TagChip';
import { MeetingData } from '../../types/meeting';
import { formatDateShort } from '../../utils/dateUtils';

interface MeetingCardProps {
  meeting: MeetingData;
  onPress?: () => void;
}

/** 회의 요약 정보를 표시하는 카드 (제목, 날짜, 참석자 수, 태그) */
export function MeetingCard({ meeting, onPress }: MeetingCardProps) {
  return (
    <Card onPress={onPress}>
      {/* 상단: 제목과 날짜 */}
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>
          {meeting.title}
        </Text>
        <Text style={styles.date}>
          {formatDateShort(meeting.meetingDate)}
        </Text>
      </View>

      {/* 요약 내용 (있을 경우) */}
      {meeting.summary ? (
        <Text style={styles.summary} numberOfLines={2}>
          {meeting.summary}
        </Text>
      ) : null}

      {/* 하단: 참석자 수, 태그 */}
      <View style={styles.footer}>
        {/* 참석자 수 */}
        <View style={styles.participantInfo}>
          <Text style={styles.participantIcon}>👥</Text>
          <Text style={styles.participantCount}>
            {meeting.participants.length}명
          </Text>
        </View>

        {/* 태그 목록 */}
        {meeting.tags.length > 0 && (
          <View style={styles.tags}>
            {meeting.tags.slice(0, 3).map((tag, index) => (
              <TagChip key={index} label={tag} size="small" />
            ))}
            {meeting.tags.length > 3 && (
              <Text style={styles.moreTag}>+{meeting.tags.length - 3}</Text>
            )}
          </View>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  date: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  summary: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  participantIcon: {
    fontSize: 14,
    marginRight: spacing.xs,
  },
  participantCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  tags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  moreTag: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
