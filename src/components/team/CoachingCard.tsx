import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../common/Card';
import { CoachingGuideData } from '../../types/coaching';
import { formatDateShort } from '../../utils/dateUtils';
import { truncateText } from '../../utils/stringUtils';

interface CoachingCardProps {
  guide: CoachingGuideData;
  onPress?: () => void;
}

/** 코칭 가이드 요약 정보를 표시하는 카드 */
export function CoachingCard({ guide, onPress }: CoachingCardProps) {
  // 생성 모드 한국어 라벨
  const modeLabel = getModeLabel(guide.generationMode);

  return (
    <Card onPress={onPress}>
      {/* 상단: 제목 */}
      <Text style={styles.title} numberOfLines={2}>
        {guide.title}
      </Text>

      {/* 콘텐츠 미리보기 */}
      <Text style={styles.preview} numberOfLines={2}>
        {truncateText(guide.content, 100)}
      </Text>

      {/* 하단: 생성 날짜, 출처 */}
      <View style={styles.footer}>
        <View style={styles.meta}>
          <Text style={styles.metaIcon}>📅</Text>
          <Text style={styles.metaText}>
            {formatDateShort(guide.createdAt)}
          </Text>
        </View>

        <View style={styles.meta}>
          <Text style={styles.metaIcon}>🏷️</Text>
          <Text style={styles.metaText}>{modeLabel}</Text>
        </View>
      </View>
    </Card>
  );
}

/** 생성 모드에 따른 한국어 라벨 반환 */
function getModeLabel(mode: string): string {
  switch (mode) {
    case 'ai':
      return 'AI 생성';
    case 'template':
      return '템플릿 기반';
    case 'hybrid':
      return '하이브리드';
    default:
      return mode;
  }
}

const styles = StyleSheet.create({
  title: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  preview: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaIcon: {
    fontSize: 12,
    marginRight: spacing.xs,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
