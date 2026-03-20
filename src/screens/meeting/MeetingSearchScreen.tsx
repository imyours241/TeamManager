import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput as RNTextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, typography, spacing } from '../../theme';
import { MeetingData } from '../../types/meeting';

type Meeting = MeetingData;
// Mock store (TODO: 실제 DB 연동 시 교체)
const useMeetingStore = () => ({
  meetings: [] as Meeting[],
  searchMeetings: async (_query: string) => [] as Meeting[],
});

type MeetingStackParamList = {
  MeetingList: undefined;
  MeetingDetail: { meetingId: string };
  MeetingSearch: undefined;
};

type MeetingSearchNavigationProp = NativeStackNavigationProp<
  MeetingStackParamList,
  'MeetingSearch'
>;

type DateFilter = 'all' | 'week' | 'month' | '3months';

const DATE_FILTERS: { key: DateFilter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'week', label: '최근 1주' },
  { key: 'month', label: '최근 1개월' },
  { key: '3months', label: '최근 3개월' },
];

const MeetingSearchScreen: React.FC = () => {
  const navigation = useNavigation<MeetingSearchNavigationProp>();
  const { meetings } = useMeetingStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState<DateFilter>('all');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Collect all unique tags from meetings
  const allTags = React.useMemo(() => {
    const tagSet = new Set<string>();
    meetings.forEach((meeting) => {
      meeting.tags?.forEach((tag) => tagSet.add(tag));
    });
    return Array.from(tagSet);
  }, [meetings]);

  const getDateFilterCutoff = useCallback((filter: DateFilter): Date | null => {
    const now = new Date();
    switch (filter) {
      case 'week':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      case 'month':
        return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      case '3months':
        return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
      default:
        return null;
    }
  }, []);

  const filteredMeetings = React.useMemo(() => {
    let results = [...meetings];

    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      results = results.filter(
        (meeting) =>
          meeting.title.toLowerCase().includes(query) ||
          meeting.content?.toLowerCase().includes(query) ||
          meeting.participants?.some((p) =>
            p.toLowerCase().includes(query)
          ) ||
          meeting.tags?.some((t) => t.toLowerCase().includes(query))
      );
    }

    // Date filter
    const cutoffDate = getDateFilterCutoff(selectedDateFilter);
    if (cutoffDate) {
      results = results.filter(
        (meeting) => new Date(meeting.meetingDate) >= cutoffDate
      );
    }

    // Tag filter
    if (selectedTags.length > 0) {
      results = results.filter((meeting) =>
        selectedTags.some((tag) => meeting.tags?.includes(tag))
      );
    }

    // Sort by date descending
    results.sort(
      (a, b) => new Date(b.meetingDate).getTime() - new Date(a.meetingDate).getTime()
    );

    return results;
  }, [meetings, searchQuery, selectedDateFilter, selectedTags, getDateFilterCutoff]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleMeetingPress = (meetingId: string) => {
    navigation.navigate('MeetingDetail', { meetingId });
  };

  const renderMeetingItem = ({ item }: { item: Meeting }) => {
    const formattedDate = new Date(item.meetingDate).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

    return (
      <TouchableOpacity
        style={styles.resultCard}
        onPress={() => handleMeetingPress(item.id)}
        activeOpacity={0.7}
      >
        <Text style={styles.resultTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.resultDate}>{formattedDate}</Text>
        {item.tags && item.tags.length > 0 && (
          <View style={styles.resultTags}>
            {item.tags.map((tag, index) => (
              <View key={index} style={styles.miniTag}>
                <Text style={styles.miniTagText}>{tag}</Text>
              </View>
            ))}
          </View>
        )}
        {item.content ? (
          <Text style={styles.resultContent} numberOfLines={2}>
            {item.content}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>🔍</Text>
      <Text style={styles.emptyText}>
        {searchQuery.trim()
          ? '검색 결과가 없습니다'
          : '검색어를 입력하세요'}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <RNTextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="회의록 검색..."
          placeholderTextColor={colors.textSecondary}
          autoFocus
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Date Filter Chips */}
      <View style={styles.filterSection}>
        <Text style={styles.filterLabel}>기간</Text>
        <View style={styles.filterChipsRow}>
          {DATE_FILTERS.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterChip,
                selectedDateFilter === filter.key && styles.filterChipActive,
              ]}
              onPress={() => setSelectedDateFilter(filter.key)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.filterChipText,
                  selectedDateFilter === filter.key &&
                    styles.filterChipTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tag Filter Chips */}
      {allTags.length > 0 && (
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>태그</Text>
          <View style={styles.filterChipsRow}>
            {allTags.map((tag) => (
              <TouchableOpacity
                key={tag}
                style={[
                  styles.filterChip,
                  selectedTags.includes(tag) && styles.filterChipActive,
                ]}
                onPress={() => toggleTag(tag)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedTags.includes(tag) && styles.filterChipTextActive,
                  ]}
                >
                  {tag}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Results */}
      <FlatList
        data={filteredMeetings}
        keyExtractor={(item) => item.id}
        renderItem={renderMeetingItem}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          filteredMeetings.length === 0
            ? styles.emptyListContent
            : styles.listContent
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBarContainer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchInput: {
    ...typography.body,
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: colors.text,
  },
  filterSection: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  filterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  filterChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  resultCard: {
    backgroundColor: colors.white,
    padding: spacing.md,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  resultTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  resultDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  resultTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  miniTag: {
    backgroundColor: colors.primaryLight || '#E3F2FD',
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 8,
  },
  miniTagText: {
    fontSize: 11,
    color: colors.primary,
    fontWeight: '500',
  },
  resultContent: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.xl * 2,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
});

export default MeetingSearchScreen;
