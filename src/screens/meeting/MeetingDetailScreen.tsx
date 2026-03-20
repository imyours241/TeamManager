import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../../components/common/Button';
import { colors, typography, spacing } from '../../theme';
import { database } from '../../database';
import { MeetingData } from '../../types/meeting';
import {
  getMeetingById,
  deleteMeeting,
  getMeetingTags,
} from '../../database/helpers/meetingQueries';
import Meeting from '../../database/models/Meeting';

type MeetingStackParamList = {
  MeetingList: undefined;
  MeetingCreate: { meetingId?: string } | undefined;
  MeetingDetail: { meetingId: string };
};

type MeetingDetailNavigationProp = NativeStackNavigationProp<
  MeetingStackParamList,
  'MeetingDetail'
>;

type MeetingDetailRouteProp = RouteProp<MeetingStackParamList, 'MeetingDetail'>;

const MeetingDetailScreen: React.FC = () => {
  const navigation = useNavigation<MeetingDetailNavigationProp>();
  const route = useRoute<MeetingDetailRouteProp>();
  const { meetingId } = route.params;

  const [meeting, setMeeting] = useState<MeetingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadMeeting = useCallback(async () => {
    try {
      setIsLoading(true);
      const dbMeeting = await getMeetingById(database, meetingId);
      const meetingTags = await getMeetingTags(database, meetingId);
      const tagNames = meetingTags.map((t) => t.tagName);

      setMeeting({
        id: dbMeeting.id,
        userId: dbMeeting.userId,
        title: dbMeeting.title,
        content: dbMeeting.content,
        rawTranscript: dbMeeting.rawTranscript,
        inputMode: dbMeeting.inputMode as any,
        meetingDate: dbMeeting.meetingDate,
        participants: dbMeeting.participantsList,
        summary: dbMeeting.summary,
        tags: tagNames,
        isSynced: dbMeeting.isSynced,
        syncedAt: dbMeeting.syncedAt,
        createdAt: dbMeeting.createdAt ? new Date(dbMeeting.createdAt).getTime() : Date.now(),
        updatedAt: dbMeeting.updatedAt ? new Date(dbMeeting.updatedAt).getTime() : Date.now(),
      });
    } catch (err) {
      console.error('Failed to load meeting:', err);
      setMeeting(null);
    } finally {
      setIsLoading(false);
    }
  }, [meetingId]);

  useFocusEffect(
    useCallback(() => {
      loadMeeting();
    }, [loadMeeting]),
  );

  useEffect(() => {
    if (meeting) {
      navigation.setOptions({
        title: meeting.title,
      });
    }
  }, [navigation, meeting]);

  const formattedDate = meeting
    ? new Date(meeting.meetingDate).toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      })
    : '';

  const handleEdit = () => {
    navigation.navigate('MeetingCreate', { meetingId });
  };

  const handleDelete = () => {
    Alert.alert(
      '회의록 삭제',
      '이 회의록을 삭제하시겠습니까?\n삭제된 회의록은 복구할 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              const dbMeeting = await getMeetingById(database, meetingId);
              await deleteMeeting(dbMeeting);
              navigation.goBack();
            } catch (error: any) {
              Alert.alert(
                '삭제 실패',
                error.message || '회의록 삭제 중 오류가 발생했습니다.',
              );
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!meeting) {
    return (
      <View style={styles.notFoundContainer}>
        <Text style={styles.notFoundText}>회의록을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Title */}
        <Text style={styles.title}>{meeting.title}</Text>

        {/* Date */}
        <View style={styles.metaRow}>
          <Text style={styles.metaLabel}>날짜</Text>
          <Text style={styles.metaValue}>{formattedDate}</Text>
        </View>

        {/* Participants */}
        {meeting.participants && meeting.participants.length > 0 && (
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>참석자</Text>
            <Text style={styles.metaValue}>
              {meeting.participants.join(', ')}
            </Text>
          </View>
        )}

        {/* Tags */}
        {meeting.tags && meeting.tags.length > 0 && (
          <View style={styles.tagsSection}>
            <Text style={styles.metaLabel}>태그</Text>
            <View style={styles.tagsRow}>
              {meeting.tags.map((tag: string, index: number) => (
                <View key={index} style={styles.tagChip}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Divider */}
        <View style={styles.divider} />

        {/* Summary (if exists) */}
        {meeting.summary ? (
          <View style={styles.summarySection}>
            <Text style={styles.summaryLabel}>📋 AI 요약</Text>
            <Text style={styles.summaryContent}>{meeting.summary}</Text>
            <View style={styles.divider} />
          </View>
        ) : null}

        {/* Content */}
        <View style={styles.contentSection}>
          <Text style={styles.contentLabel}>회의 내용</Text>
          {meeting.content ? (
            <Text style={styles.content}>{meeting.content}</Text>
          ) : (
            <Text style={styles.noContent}>기록된 내용이 없습니다.</Text>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.bottomBar}>
        <Button
          title="수정"
          onPress={handleEdit}
          style={styles.editButton}
        />
        <Button
          title="삭제"
          onPress={handleDelete}
          loading={isDeleting}
          style={styles.deleteButton}
          variant="danger"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  metaLabel: {
    ...typography.subtitle,
    color: colors.textSecondary,
    fontWeight: '600',
    width: 60,
    marginRight: spacing.sm,
  },
  metaValue: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  tagsSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    flex: 1,
    gap: spacing.xs,
  },
  tagChip: {
    backgroundColor: colors.primaryLight || '#E3F2FD',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.lg,
  },
  summarySection: {
    marginBottom: 0,
  },
  summaryLabel: {
    ...typography.subtitle,
    color: '#6C63FF',
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  summaryContent: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
    backgroundColor: '#F3F0FF',
    borderRadius: 8,
    padding: spacing.md,
  },
  contentSection: {
    flex: 1,
  },
  contentLabel: {
    ...typography.subtitle,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  content: {
    ...typography.body,
    color: colors.text,
    lineHeight: 24,
  },
  noContent: {
    ...typography.body,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  notFoundText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  bottomBar: {
    flexDirection: 'row',
    padding: spacing.md,
    paddingBottom: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  editButton: {
    flex: 2,
  },
  deleteButton: {
    flex: 1,
  },
});

export default MeetingDetailScreen;
