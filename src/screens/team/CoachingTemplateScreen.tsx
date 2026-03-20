import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ListRenderItem,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamScreenProps } from '../../navigation/types';
import { CoachingTemplateData } from '../../types/coaching';
import { COACHING_CATEGORIES } from '../../utils/constants';

type Props = TeamScreenProps<'CoachingTemplate'>;

export default function CoachingTemplateScreen({ navigation }: Props) {
  const [templates, setTemplates] = useState<CoachingTemplateData[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    COACHING_CATEGORIES[0],
  );
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadTemplates();
    }, []),
  );

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      // TODO: Load templates from database
      setTemplates([]);
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredTemplates = templates.filter(
    (t) => t.category === selectedCategory,
  );

  const handleSelectTemplate = (template: CoachingTemplateData) => {
    // TODO: Navigate back with selected template
    console.log('Selected template:', template.id);
    navigation.goBack();
  };

  const handleDeleteTemplate = (template: CoachingTemplateData) => {
    if (template.isSystem) {
      Alert.alert('알림', '시스템 템플릿은 삭제할 수 없습니다.');
      return;
    }

    Alert.alert(
      '템플릿 삭제',
      `"${template.title}" 템플릿을 삭제하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Delete from database
              console.log('Deleting template:', template.id);
              loadTemplates();
            } catch (error) {
              Alert.alert('오류', '템플릿 삭제 중 오류가 발생했습니다.');
            }
          },
        },
      ],
    );
  };

  const handleAddTemplate = () => {
    // TODO: Navigate to template creation
    Alert.alert('안내', '템플릿 추가 기능은 준비 중입니다.');
  };

  const renderTemplateCard: ListRenderItem<CoachingTemplateData> = ({
    item,
  }) => (
    <Card
      onPress={() => handleSelectTemplate(item)}
      style={styles.templateCard}>
      <View style={styles.templateHeader}>
        <View style={styles.templateTitleRow}>
          <Text style={styles.templateTitle}>{item.title}</Text>
          {item.isSystem && (
            <View style={styles.systemBadge}>
              <Text style={styles.systemBadgeText}>(시스템)</Text>
            </View>
          )}
        </View>
        {!item.isSystem && (
          <TouchableOpacity
            onPress={() => handleDeleteTemplate(item)}
            style={styles.deleteButton}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.templatePreview} numberOfLines={3}>
        {item.content}
      </Text>
    </Card>
  );

  const keyExtractor = (item: CoachingTemplateData) => item.id;

  return (
    <View style={styles.container}>
      {/* Category Tabs */}
      <View style={styles.tabContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabContent}>
          {COACHING_CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.tab,
                selectedCategory === category && styles.tabActive,
              ]}
              onPress={() => setSelectedCategory(category)}>
              <Text
                style={[
                  styles.tabText,
                  selectedCategory === category && styles.tabTextActive,
                ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Template List */}
      {!isLoading && filteredTemplates.length === 0 ? (
        <EmptyState
          title="템플릿이 없습니다"
          description={`"${selectedCategory}" 카테고리에 사용 가능한 템플릿이 없습니다`}
          actionLabel="템플릿 추가"
          onAction={handleAddTemplate}
        />
      ) : (
        <FlatList
          data={filteredTemplates}
          renderItem={renderTemplateCard}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Template Button */}
      <View style={styles.bottomButtonContainer}>
        <Button
          title="템플릿 추가"
          onPress={handleAddTemplate}
          fullWidth
          size="large"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabContainer: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  tabContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  tab: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceVariant,
    marginRight: spacing.sm,
  },
  tabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    ...typography.buttonSmall,
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.textInverse,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  templateCard: {
    marginBottom: spacing.md,
  },
  templateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  templateTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  templateTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
  },
  systemBadge: {
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.sm,
  },
  systemBadgeText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 10,
    fontStyle: 'italic',
  },
  deleteButton: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  deleteIcon: {
    fontSize: 16,
  },
  templatePreview: {
    ...typography.body2,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  bottomButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
});
