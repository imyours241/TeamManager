import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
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
import { TextInput } from '../../components/common/TextInput';
import { TeamScreenProps } from '../../navigation/types';
import { ObservationCategoryData } from '../../types/team';

type Props = TeamScreenProps<'ObservationCategory'>;

export default function ObservationCategoryScreen({ navigation }: Props) {
  const [categories, setCategories] = useState<ObservationCategoryData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, []),
  );

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      // TODO: Load categories from database
      setCategories([]);
    } catch (error) {
      console.error('Failed to load categories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      Alert.alert('입력 오류', '항목 이름을 입력해 주세요.');
      return;
    }

    try {
      const newCategory: Partial<ObservationCategoryData> = {
        name: newCategoryName.trim(),
        description: newCategoryDescription.trim(),
        sortOrder: categories.length + 1,
        isDefault: false,
        isActive: true,
      };

      // TODO: Save to database
      console.log('Adding category:', newCategory);
      setNewCategoryName('');
      setNewCategoryDescription('');
      setShowAddForm(false);
      loadCategories();
    } catch (error) {
      Alert.alert('오류', '항목 추가 중 오류가 발생했습니다.');
    }
  };

  const handleEditCategory = async (id: string) => {
    if (!editName.trim()) {
      Alert.alert('입력 오류', '항목 이름을 입력해 주세요.');
      return;
    }

    try {
      // TODO: Update in database
      console.log('Updating category:', id, editName, editDescription);
      setEditingId(null);
      loadCategories();
    } catch (error) {
      Alert.alert('오류', '항목 수정 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteCategory = (category: ObservationCategoryData) => {
    if (category.isDefault) {
      Alert.alert('알림', '기본 항목은 삭제할 수 없습니다.');
      return;
    }

    Alert.alert(
      '항목 삭제',
      `"${category.name}" 항목을 삭제하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: async () => {
            try {
              // TODO: Delete from database
              console.log('Deleting category:', category.id);
              loadCategories();
            } catch (error) {
              Alert.alert('오류', '항목 삭제 중 오류가 발생했습니다.');
            }
          },
        },
      ],
    );
  };

  const startEditing = (category: ObservationCategoryData) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description);
  };

  const renderCategoryItem: ListRenderItem<ObservationCategoryData> = ({
    item,
  }) => {
    const isCurrentlyEditing = editingId === item.id;

    if (isCurrentlyEditing) {
      return (
        <Card style={styles.categoryCard}>
          <TextInput
            placeholder="항목 이름"
            value={editName}
            onChangeText={setEditName}
          />
          <TextInput
            placeholder="설명 (선택)"
            value={editDescription}
            onChangeText={setEditDescription}
          />
          <View style={styles.editActions}>
            <Button
              title="취소"
              onPress={() => setEditingId(null)}
              variant="secondary"
              size="small"
              style={styles.editActionButton}
            />
            <Button
              title="저장"
              onPress={() => handleEditCategory(item.id)}
              size="small"
              style={styles.editActionButton}
            />
          </View>
        </Card>
      );
    }

    return (
      <Card style={styles.categoryCard}>
        <View style={styles.categoryContent}>
          <View style={styles.dragHandle}>
            <Text style={styles.dragHandleIcon}>☰</Text>
          </View>
          <View style={styles.categoryInfo}>
            <View style={styles.categoryNameRow}>
              <Text style={styles.categoryName}>{item.name}</Text>
              {item.isDefault && (
                <View style={styles.defaultBadge}>
                  <Text style={styles.defaultBadgeText}>(기본)</Text>
                </View>
              )}
            </View>
            {item.description ? (
              <Text style={styles.categoryDescription}>
                {item.description}
              </Text>
            ) : null}
          </View>
          <View style={styles.categoryActions}>
            <TouchableOpacity
              onPress={() => startEditing(item)}
              style={styles.actionButton}>
              <Text style={styles.editIcon}>✏️</Text>
            </TouchableOpacity>
            {!item.isDefault && (
              <TouchableOpacity
                onPress={() => handleDeleteCategory(item)}
                style={styles.actionButton}>
                <Text style={styles.deleteIcon}>🗑️</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Card>
    );
  };

  const keyExtractor = (item: ObservationCategoryData) => item.id;

  return (
    <View style={styles.container}>
      <FlatList
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>
                관찰 항목이 없습니다. 항목을 추가해 주세요.
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          <>
            {showAddForm && (
              <Card style={styles.addFormCard}>
                <Text style={styles.addFormTitle}>새 항목 추가</Text>
                <TextInput
                  placeholder="항목 이름 *"
                  value={newCategoryName}
                  onChangeText={setNewCategoryName}
                />
                <TextInput
                  placeholder="설명 (선택)"
                  value={newCategoryDescription}
                  onChangeText={setNewCategoryDescription}
                />
                <View style={styles.addFormActions}>
                  <Button
                    title="취소"
                    onPress={() => {
                      setShowAddForm(false);
                      setNewCategoryName('');
                      setNewCategoryDescription('');
                    }}
                    variant="secondary"
                    size="small"
                    style={styles.editActionButton}
                  />
                  <Button
                    title="추가"
                    onPress={handleAddCategory}
                    size="small"
                    style={styles.editActionButton}
                  />
                </View>
              </Card>
            )}
          </>
        }
      />
      {!showAddForm && (
        <View style={styles.bottomButtonContainer}>
          <Button
            title="항목 추가"
            onPress={() => setShowAddForm(true)}
            fullWidth
            size="large"
          />
        </View>
      )}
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
  categoryCard: {
    marginBottom: spacing.md,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dragHandle: {
    paddingRight: spacing.md,
  },
  dragHandleIcon: {
    fontSize: 20,
    color: colors.textDisabled,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryName: {
    ...typography.subtitle2,
    color: colors.textPrimary,
  },
  defaultBadge: {
    marginLeft: spacing.sm,
  },
  defaultBadgeText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  categoryDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  categoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: spacing.sm,
  },
  editIcon: {
    fontSize: 16,
  },
  deleteIcon: {
    fontSize: 16,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  editActionButton: {
    minWidth: 80,
  },
  emptyContainer: {
    padding: spacing.xxxl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body2,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  addFormCard: {
    marginTop: spacing.md,
  },
  addFormTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  addFormActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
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
