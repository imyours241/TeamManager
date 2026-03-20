import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { TeamScreenProps } from '../../navigation/types';
import { InterviewData } from '../../types/team';
import { formatDate } from '../../utils/dateUtils';

type Props = TeamScreenProps<'InterviewDetail'>;

export default function InterviewDetailScreen({ navigation, route }: Props) {
  const { interviewId } = route.params;
  const [interview, setInterview] = useState<InterviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadInterviewDetail();
    }, [interviewId]),
  );

  React.useLayoutEffect(() => {
    if (interview) {
      navigation.setOptions({
        headerRight: () => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('InterviewCreate', {
                memberId: interview.teamMemberId,
                interviewId,
              })
            }
            style={styles.headerButton}>
            <Text style={styles.editButtonText}>수정</Text>
          </TouchableOpacity>
        ),
      });
    }
  }, [navigation, interview, interviewId]);

  const loadInterviewDetail = async () => {
    setIsLoading(true);
    try {
      // TODO: Load interview from database
      setInterview(null);
    } catch (error) {
      console.error('Failed to load interview detail:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (minutes: number | null): string => {
    if (!minutes) return '-';
    if (minutes < 60) return `${minutes}분`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0
      ? `${hours}시간 ${remainingMinutes}분`
      : `${hours}시간`;
  };

  if (isLoading || !interview) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>불러오는 중...</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.headerSection}>
        <Text style={styles.title}>{interview.title}</Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>일자</Text>
            <Text style={styles.metaValue}>
              {formatDate(interview.interviewDate)}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>소요시간</Text>
            <Text style={styles.metaValue}>
              {formatDuration(interview.durationMinutes)}
            </Text>
          </View>
        </View>
        {interview.inputMode !== 'text' && (
          <View style={styles.inputModeBadge}>
            <Text style={styles.inputModeBadgeText}>🎙️ 음성 입력</Text>
          </View>
        )}
      </View>

      {/* Content Section */}
      <Card style={styles.contentCard}>
        <Text style={styles.sectionTitle}>면담 내용</Text>
        <Text style={styles.contentText}>{interview.content}</Text>
      </Card>

      {/* Key Points Section */}
      {interview.keyPoints.length > 0 && (
        <Card style={styles.contentCard}>
          <Text style={styles.sectionTitle}>주요 포인트</Text>
          {interview.keyPoints.map((point, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.bulletContainer}>
                <Text style={styles.bullet}>•</Text>
              </View>
              <Text style={styles.listItemText}>{point}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Action Items Section */}
      {interview.actionItems.length > 0 && (
        <Card style={styles.contentCard}>
          <Text style={styles.sectionTitle}>실행 항목</Text>
          {interview.actionItems.map((item, index) => (
            <View key={index} style={styles.listItem}>
              <View style={styles.checkboxContainer}>
                <Text style={styles.checkbox}>☐</Text>
              </View>
              <Text style={styles.listItemText}>{item}</Text>
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingBottom: spacing.xxxxl,
  },
  headerButton: {
    padding: spacing.sm,
  },
  editButtonText: {
    ...typography.buttonSmall,
    color: colors.primary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  headerSection: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  title: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.xxl,
  },
  metaItem: {},
  metaLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  metaValue: {
    ...typography.body2,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  inputModeBadge: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.sm,
  },
  inputModeBadgeText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  contentCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  contentText: {
    ...typography.body2,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  bulletContainer: {
    width: 20,
    alignItems: 'center',
    marginTop: 2,
  },
  bullet: {
    ...typography.body1,
    color: colors.primary,
    fontWeight: '700',
  },
  checkboxContainer: {
    width: 20,
    alignItems: 'center',
    marginTop: 2,
  },
  checkbox: {
    fontSize: 16,
    color: colors.primary,
  },
  listItemText: {
    ...typography.body2,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
});
