import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ListRenderItem,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamScreenProps } from '../../navigation/types';
import { ObservationData, ObservationCategoryData } from '../../types/team';
import { formatDateShort } from '../../utils/dateUtils';

type Props = TeamScreenProps<'ObservationList'>;

export default function ObservationListScreen({ navigation, route }: Props) {
  const { memberId } = route.params;
  const [observations, setObservations] = useState<ObservationData[]>([]);
  const [categories, setCategories] = useState<ObservationCategoryData[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [memberId]),
  );

  const loadData = async () => {
    setIsLoading(true);
    try {
      // TODO: Load observations and categories from database
      setObservations([]);
      setCategories([]);
    } catch (error) {
      console.error('Failed to load observations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryName = (categoryId: string): string => {
    const category = categories.find((c) => c.id === categoryId);
    return category?.name || '기타';
  };

  const getCategoryColor = (categoryId: string): string => {
    const categoryColors: Record<number, string> = {
      0: colors.primary,
      1: colors.success,
      2: colors.warning,
      3: colors.info,
      4: colors.secondary,
    };
    const index = categories.findIndex((c) => c.id === categoryId);
    return categoryColors[index % 5] || colors.secondary;
  };

  const filteredObservations = selectedCategoryId
    ? observations.filter((o) => o.categoryId === selectedCategoryId)
    : observations;

  const renderStars = (rating: number | null) => {
    if (!rating) return null;
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Text
            key={star}
            style={[
              styles.star,
              star <= rating ? styles.starFilled : styles.starEmpty,
            ]}>
            ★
          </Text>
        ))}
      </View>
    );
  };

  const renderObservationCard: ListRenderItem<ObservationData> = ({ item }) => (
    <Card
      onPress={() =>
        navigation.navigate('ObservationCreate', {
          memberId,
          observationId: item.id,
        })
      }
      style={styles.observationCard}>
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: getCategoryColor(item.categoryId) + '20' },
          ]}>
          <Text
            style={[
              styles.categoryBadgeText,
              { color: getCategoryColor(item.categoryId) },
            ]}>
            {getCategoryName(item.categoryId)}
          </Text>
        </View>
        <Text style={styles.dateText}>
          {formatDateShort(item.observationDate)}
        </Text>
      </View>
      <Text style={styles.contentPreview} numberOfLines={2}>
        {item.content}
      </Text>
      {renderStars(item.rating)}
    </Card>
  );

  const keyExtractor = (item: ObservationData) => item.id;

  return (
    <View style={styles.container}>
      {/* Category Filter */}
      {categories.length > 0 && (
        <View style={styles.filterContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContent}>
            <TouchableOpacity
              style={[
                styles.filterChip,
                !selectedCategoryId && styles.filterChipActive,
              ]}
              onPress={() => setSelectedCategoryId(null)}>
              <Text
                style={[
                  styles.filterChipText,
                  !selectedCategoryId && styles.filterChipTextActive,
                ]}>
                전체
              </Text>
            </TouchableOpacity>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.filterChip,
                  selectedCategoryId === category.id &&
                    styles.filterChipActive,
                ]}
                onPress={() =>
                  setSelectedCategoryId(
                    selectedCategoryId === category.id
                      ? null
                      : category.id,
                  )
                }>
                <Text
                  style={[
                    styles.filterChipText,
                    selectedCategoryId === category.id &&
                      styles.filterChipTextActive,
                  ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {!isLoading && filteredObservations.length === 0 ? (
        <EmptyState
          title="관찰 기록이 없습니다"
          description="팀원에 대한 관찰 기록을 추가해 보세요"
          actionLabel="관찰 기록 추가"
          onAction={() =>
            navigation.navigate('ObservationCreate', { memberId })
          }
        />
      ) : (
        <FlatList
          data={filteredObservations}
          renderItem={renderObservationCard}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() =>
          navigation.navigate('ObservationCreate', { memberId })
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
  filterContainer: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  filterContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceVariant,
    marginRight: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
  },
  filterChipText: {
    ...typography.buttonSmall,
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  observationCard: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  categoryBadgeText: {
    ...typography.caption,
    fontWeight: '600',
  },
  dateText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  contentPreview: {
    ...typography.body2,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  starsContainer: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  star: {
    fontSize: 16,
    marginRight: 2,
  },
  starFilled: {
    color: '#FFB800',
  },
  starEmpty: {
    color: colors.borderLight,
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
