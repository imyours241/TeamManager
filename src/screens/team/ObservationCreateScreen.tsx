import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { TeamScreenProps } from '../../navigation/types';
import { ObservationCategoryData } from '../../types/team';
import { RATING_LABELS } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';

type Props = TeamScreenProps<'ObservationCreate'>;

export default function ObservationCreateScreen({ navigation, route }: Props) {
  const { memberId, categoryId: initialCategoryId, observationId } = route.params;
  const isEditing = !!observationId;

  const [categories, setCategories] = useState<ObservationCategoryData[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    initialCategoryId || '',
  );
  const [content, setContent] = useState('');
  const [rating, setRating] = useState<number>(3);
  const [observationDate] = useState<number>(Date.now());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadCategories();
    if (isEditing && observationId) {
      loadObservation(observationId);
    }
  }, []);

  const loadCategories = async () => {
    try {
      // TODO: Load categories from database
      setCategories([]);
    } catch (error) {
      console.error('Failed to load categories:', error);
    }
  };

  const loadObservation = async (id: string) => {
    try {
      // TODO: Load observation from database
    } catch (error) {
      console.error('Failed to load observation:', error);
    }
  };

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};
    if (!selectedCategoryId) {
      newErrors.category = '관찰 항목을 선택해 주세요';
    }
    if (!content.trim()) {
      newErrors.content = '관찰 내용을 입력해 주세요';
    }
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const observationData = {
        teamMemberId: memberId,
        categoryId: selectedCategoryId,
        content: content.trim(),
        rating,
        observationDate,
      };

      // TODO: Save to database
      console.log('Saving observation:', observationData);
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const getRatingColor = (value: number): string => {
    if (value <= 1) return colors.danger;
    if (value <= 2) return colors.warning;
    if (value <= 3) return colors.secondary;
    if (value <= 4) return colors.info;
    return colors.success;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {/* Date Display */}
      <View style={styles.dateContainer}>
        <Text style={styles.dateLabel}>관찰 일자</Text>
        <Text style={styles.dateValue}>{formatDate(observationDate)}</Text>
      </View>

      {/* Category Picker */}
      <Text style={styles.sectionLabel}>관찰 항목 *</Text>
      {errors.category && (
        <Text style={styles.errorText}>{errors.category}</Text>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryScrollContent}>
        {categories.map((category) => (
          <TouchableOpacity
            key={category.id}
            style={[
              styles.categoryChip,
              selectedCategoryId === category.id && styles.categoryChipActive,
            ]}
            onPress={() => {
              setSelectedCategoryId(category.id);
              if (errors.category) {
                setErrors((prev) => ({ ...prev, category: '' }));
              }
            }}>
            <Text
              style={[
                styles.categoryChipText,
                selectedCategoryId === category.id &&
                  styles.categoryChipTextActive,
              ]}>
              {category.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {categories.length === 0 && (
        <View style={styles.noCategoriesContainer}>
          <Text style={styles.noCategoriesText}>
            관찰 항목이 없습니다. 설정에서 항목을 추가해 주세요.
          </Text>
        </View>
      )}

      {/* Content */}
      <TextInput
        label="관찰 내용 *"
        placeholder="팀원에 대한 관찰 내용을 작성해 주세요"
        value={content}
        onChangeText={(text) => {
          setContent(text);
          if (errors.content) {
            setErrors((prev) => ({ ...prev, content: '' }));
          }
        }}
        multiline
        error={errors.content}
      />

      {/* Rating Slider */}
      <Text style={styles.sectionLabel}>평가</Text>
      <View style={styles.ratingContainer}>
        <View style={styles.ratingLabelsRow}>
          {RATING_LABELS.map((label, index) => (
            <Text
              key={label}
              style={[
                styles.ratingLabel,
                rating === index + 1 && styles.ratingLabelActive,
                rating === index + 1 && {
                  color: getRatingColor(index + 1),
                },
              ]}>
              {label}
            </Text>
          ))}
        </View>
        <View style={styles.ratingButtonsRow}>
          {[1, 2, 3, 4, 5].map((value) => (
            <TouchableOpacity
              key={value}
              style={[
                styles.ratingButton,
                rating === value && styles.ratingButtonActive,
                rating === value && {
                  backgroundColor: getRatingColor(value),
                },
              ]}
              onPress={() => setRating(value)}>
              <Text
                style={[
                  styles.ratingButtonText,
                  rating === value && styles.ratingButtonTextActive,
                ]}>
                {value}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.ratingBarContainer}>
          <View style={styles.ratingBarBackground}>
            <View
              style={[
                styles.ratingBarFill,
                {
                  width: `${(rating / 5) * 100}%`,
                  backgroundColor: getRatingColor(rating),
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Save Button */}
      <Button
        title={isEditing ? '수정 완료' : '관찰 기록 저장'}
        onPress={handleSave}
        loading={isSaving}
        disabled={isSaving}
        fullWidth
        size="large"
        style={styles.saveButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxxl,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  dateLabel: {
    ...typography.label,
    color: colors.textSecondary,
  },
  dateValue: {
    ...typography.body2,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  sectionLabel: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginBottom: spacing.xs,
  },
  categoryScroll: {
    marginBottom: spacing.lg,
  },
  categoryScrollContent: {
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surfaceVariant,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: spacing.sm,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    ...typography.buttonSmall,
    color: colors.textSecondary,
  },
  categoryChipTextActive: {
    color: colors.textInverse,
  },
  noCategoriesContainer: {
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  noCategoriesText: {
    ...typography.body2,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  ratingContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  ratingLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  ratingLabel: {
    ...typography.caption,
    color: colors.textDisabled,
    textAlign: 'center',
    flex: 1,
  },
  ratingLabelActive: {
    fontWeight: '700',
  },
  ratingButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  ratingButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
  },
  ratingButtonActive: {
    borderColor: 'transparent',
  },
  ratingButtonText: {
    ...typography.subtitle2,
    color: colors.textSecondary,
  },
  ratingButtonTextActive: {
    color: colors.textInverse,
  },
  ratingBarContainer: {
    marginTop: spacing.sm,
  },
  ratingBarBackground: {
    height: 6,
    backgroundColor: colors.surfaceVariant,
    borderRadius: 3,
    overflow: 'hidden',
  },
  ratingBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
