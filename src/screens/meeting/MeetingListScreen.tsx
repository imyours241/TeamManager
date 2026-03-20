import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, typography, spacing } from '../../theme';
import { MeetingData } from '../../types/meeting';
import { database } from '../../database';
import { useAuthStore } from '../../store/useAuthStore';
import { getMeetings, getMeetingTags } from '../../database/helpers/meetingQueries';
import Meeting from '../../database/models/Meeting';

// 로컬 헬퍼
const formatMonthYear = (d: Date) => `${d.getFullYear()}년 ${d.getMonth() + 1}월`;

function mapMeetingToData(meeting: Meeting, tags: string[]): MeetingData {
  return {
    id: meeting.id,
    userId: meeting.userId,
    title: meeting.title,
    content: meeting.content,
    rawTranscript: meeting.rawTranscript,
    inputMode: meeting.inputMode as any,
    meetingDate: meeting.meetingDate,
    participants: meeting.participantsList,
    summary: meeting.summary,
    tags,
    isSynced: meeting.isSynced,
    syncedAt: meeting.syncedAt,
    createdAt: meeting.createdAt ? new Date(meeting.createdAt).getTime() : Date.now(),
    updatedAt: meeting.updatedAt ? new Date(meeting.updatedAt).getTime() : Date.now(),
  };
}

type MeetingStackParamList = {
  MeetingList: undefined;
  MeetingCreate: undefined;
  MeetingDetail: { meetingId: string };
  MeetingSearch: undefined;
};

type MeetingListNavigationProp = NativeStackNavigationProp<
  MeetingStackParamList,
  'MeetingList'
>;

interface MeetingSection {
  title: string;
  data: MeetingData[];
}

const MeetingCard: React.FC<{
  meeting: MeetingData;
  onPress: () => void;
}> = ({ meeting, onPress }) => {
  const formattedDate = new Date(meeting.meetingDate).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.cardTitle} numberOfLines={1}>
        {meeting.title}
      </Text>
      <Text style={styles.cardDate}>{formattedDate}</Text>

      {/* Tag Chips */}
      {meeting.tags && meeting.tags.length > 0 && (
        <View style={styles.tagContainer}>
          {meeting.tags.map((tag, index) => (
            <View key={index} style={styles.tagChip}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Content Preview */}
      {meeting.summary ? (
        <Text style={styles.cardContent} numberOfLines={2}>
          {meeting.summary}
        </Text>
      ) : meeting.content ? (
        <Text style={styles.cardContent} numberOfLines={2}>
          {meeting.content}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
};

const EmptyState: React.FC = () => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyEmoji}>📝</Text>
    <Text style={styles.emptyTitle}>회의록이 없습니다</Text>
    <Text style={styles.emptySubtitle}>
      + 버튼을 눌러 새 회의록을 작성해보세요
    </Text>
  </View>
);

const MeetingListScreen: React.FC = () => {
  const navigation = useNavigation<MeetingListNavigationProp>();
  const user = useAuthStore((s) => s.user);
  const [meetings, setMeetings] = useState<MeetingData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMeetings = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      const dbMeetings = await getMeetings(database, user.uid);

      // Load tags for each meeting
      const meetingDataList: MeetingData[] = [];
      for (const m of dbMeetings) {
        const meetingTags = await getMeetingTags(database, m.id);
        const tagNames = meetingTags.map((t) => t.tagName);
        meetingDataList.push(mapMeetingToData(m, tagNames));
      }

      setMeetings(meetingDataList);
    } catch (err) {
      console.error('Failed to load meetings:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchMeetings();
    }, [fetchMeetings]),
  );

  React.useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('MeetingSearch')}
          style={styles.headerButton}
        >
          <Text style={styles.searchIcon}>🔍</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

  const sections: MeetingSection[] = useMemo(() => {
    if (!meetings || meetings.length === 0) return [];

    const grouped: Record<string, MeetingData[]> = {};

    const sortedMeetings = [...meetings].sort(
      (a, b) => b.meetingDate - a.meetingDate,
    );

    sortedMeetings.forEach((meeting) => {
      const monthKey = formatMonthYear(new Date(meeting.meetingDate));
      if (!grouped[monthKey]) {
        grouped[monthKey] = [];
      }
      grouped[monthKey].push(meeting);
    });

    return Object.entries(grouped).map(([title, data]) => ({
      title,
      data,
    }));
  }, [meetings]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMeetings();
    setRefreshing(false);
  }, [fetchMeetings]);

  const handleMeetingPress = (meetingId: string) => {
    navigation.navigate('MeetingDetail', { meetingId });
  };

  const handleCreatePress = () => {
    navigation.navigate('MeetingCreate');
  };

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section: { title } }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <MeetingCard
            meeting={item}
            onPress={() => handleMeetingPress(item.id)}
          />
        )}
        ListEmptyComponent={!isLoading ? <EmptyState /> : null}
        contentContainerStyle={
          sections.length === 0 ? styles.emptyListContent : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        stickySectionHeadersEnabled={true}
      />

      {/* FAB Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreatePress}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: spacing.xl + 60,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  headerButton: {
    padding: spacing.sm,
  },
  searchIcon: {
    fontSize: 20,
  },
  sectionHeader: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionHeaderText: {
    ...typography.subtitle,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.xs,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  cardDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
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
  cardContent: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
  },
  fabText: {
    fontSize: 28,
    color: colors.white,
    lineHeight: 30,
    fontWeight: '300',
  },
});

export default MeetingListScreen;
