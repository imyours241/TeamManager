import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ListRenderItem,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamScreenProps } from '../../navigation/types';
import { InterviewData } from '../../types/team';
import { formatDateShort } from '../../utils/dateUtils';

type Props = TeamScreenProps<'InterviewList'>;

export default function InterviewListScreen({ navigation, route }: Props) {
  const { memberId } = route.params;
  const [interviews, setInterviews] = useState<InterviewData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadInterviews();
    }, [memberId]),
  );

  const loadInterviews = async () => {
    setIsLoading(true);
    try {
      // TODO: Load interviews from database
      setInterviews([]);
    } catch (error) {
      console.error('Failed to load interviews:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const renderInterviewCard: ListRenderItem<InterviewData> = ({ item }) => (
    <Card
      onPress={() =>
        navigation.navigate('InterviewDetail', { interviewId: item.id })
      }
      style={styles.interviewCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.interviewTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.dateText}>
          {formatDateShort(item.interviewDate)}
        </Text>
      </View>
      <Text style={styles.contentPreview} numberOfLines={2}>
        {item.content}
      </Text>
      {item.keyPoints.length > 0 && (
        <View style={styles.keyPointsPreview}>
          <Text style={styles.keyPointsLabel}>
            주요 포인트 {item.keyPoints.length}건
          </Text>
        </View>
      )}
      {item.actionItems.length > 0 && (
        <View style={styles.actionItemsPreview}>
          <Text style={styles.actionItemsLabel}>
            실행 항목 {item.actionItems.length}건
          </Text>
        </View>
      )}
    </Card>
  );

  const keyExtractor = (item: InterviewData) => item.id;

  if (!isLoading && interviews.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="면담 기록이 없습니다"
          description="팀원과의 면담 기록을 추가해 보세요"
          actionLabel="면담 기록 추가"
          onAction={() =>
            navigation.navigate('InterviewCreate', { memberId })
          }
        />
        <TouchableOpacity
          style={styles.fab}
          onPress={() =>
            navigation.navigate('InterviewCreate', { memberId })
          }
          activeOpacity={0.8}>
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={interviews}
        renderItem={renderInterviewCard}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          navigation.navigate('InterviewCreate', { memberId })
        }
        activeOpacity={0.8}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  interviewCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  interviewTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    flex: 1,
    marginRight: spacing.sm,
  },
  dateText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  contentPreview: {
    ...typography.body2,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.sm,
  },
  keyPointsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  keyPointsLabel: {
    ...typography.caption,
    color: colors.info,
    fontWeight: '600',
  },
  actionItemsPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  actionItemsLabel: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    color: colors.textInverse,
    fontWeight: '300',
    lineHeight: 30,
  },
});
