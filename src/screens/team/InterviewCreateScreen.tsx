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
import { Card } from '../../components/common/Card';
import { TeamScreenProps } from '../../navigation/types';
import { InputMode } from '../../types/common';
import { formatDate } from '../../utils/dateUtils';

type Props = TeamScreenProps<'InterviewCreate'>;

export default function InterviewCreateScreen({ navigation, route }: Props) {
  const { memberId, interviewId } = route.params;
  const isEditing = !!interviewId;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [interviewDate] = useState<number>(Date.now());
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [newKeyPoint, setNewKeyPoint] = useState('');
  const [actionItems, setActionItems] = useState<string[]>([]);
  const [newActionItem, setNewActionItem] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isEditing && interviewId) {
      loadInterview(interviewId);
    }
  }, [interviewId]);

  const loadInterview = async (id: string) => {
    try {
      // TODO: Load interview from database
    } catch (error) {
      console.error('Failed to load interview:', error);
    }
  };

  const handleAddKeyPoint = () => {
    if (newKeyPoint.trim()) {
      setKeyPoints([...keyPoints, newKeyPoint.trim()]);
      setNewKeyPoint('');
    }
  };

  const handleRemoveKeyPoint = (index: number) => {
    setKeyPoints(keyPoints.filter((_, i) => i !== index));
  };

  const handleAddActionItem = () => {
    if (newActionItem.trim()) {
      setActionItems([...actionItems, newActionItem.trim()]);
      setNewActionItem('');
    }
  };

  const handleRemoveActionItem = (index: number) => {
    setActionItems(actionItems.filter((_, i) => i !== index));
  };

  const handleVoiceInput = () => {
    // TODO: Navigate to voice recording
    Alert.alert('안내', '음성 녹음 기능은 준비 중입니다.');
  };

  const handleSave = async () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) {
      newErrors.title = '면담 제목을 입력해 주세요';
    }
    if (!content.trim()) {
      newErrors.content = '면담 내용을 입력해 주세요';
    }
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const interviewData = {
        teamMemberId: memberId,
        title: title.trim(),
        content: content.trim(),
        rawTranscript: '',
        inputMode,
        interviewDate,
        durationMinutes: null,
        keyPoints,
        actionItems,
      };

      // TODO: Save to database
      console.log('Saving interview:', interviewData);
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {/* Date Display */}
      <View style={styles.dateContainer}>
        <Text style={styles.dateLabel}>면담 일자</Text>
        <Text style={styles.dateValue}>{formatDate(interviewDate)}</Text>
      </View>

      {/* Title */}
      <TextInput
        label="제목 *"
        placeholder="면담 제목을 입력해 주세요"
        value={title}
        onChangeText={(text) => {
          setTitle(text);
          if (errors.title) {
            setErrors((prev) => ({ ...prev, title: '' }));
          }
        }}
        error={errors.title}
      />

      {/* Input Mode Toggle */}
      <Text style={styles.sectionLabel}>입력 방식</Text>
      <View style={styles.inputModeContainer}>
        <TouchableOpacity
          style={[
            styles.inputModeButton,
            inputMode === 'text' && styles.inputModeButtonActive,
          ]}
          onPress={() => setInputMode('text')}>
          <Text style={styles.inputModeIcon}>✏️</Text>
          <Text
            style={[
              styles.inputModeText,
              inputMode === 'text' && styles.inputModeTextActive,
            ]}>
            텍스트
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.inputModeButton,
            inputMode === 'voice_whisper' && styles.inputModeButtonActive,
          ]}
          onPress={() => {
            setInputMode('voice_whisper');
            handleVoiceInput();
          }}>
          <Text style={styles.inputModeIcon}>🎙️</Text>
          <Text
            style={[
              styles.inputModeText,
              inputMode === 'voice_whisper' && styles.inputModeTextActive,
            ]}>
            음성 입력
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <TextInput
        label="면담 내용 *"
        placeholder="면담 내용을 입력해 주세요"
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

      {/* Key Points */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>주요 포인트</Text>
        {keyPoints.map((point, index) => (
          <View key={index} style={styles.listItem}>
            <Text style={styles.listItemBullet}>•</Text>
            <Text style={styles.listItemText}>{point}</Text>
            <TouchableOpacity
              onPress={() => handleRemoveKeyPoint(index)}
              style={styles.removeButton}>
              <Text style={styles.removeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={styles.addItemRow}>
          <View style={styles.addItemInput}>
            <TextInput
              placeholder="주요 포인트 추가"
              value={newKeyPoint}
              onChangeText={setNewKeyPoint}
              onSubmitEditing={handleAddKeyPoint}
              containerStyle={styles.noMargin}
            />
          </View>
          <TouchableOpacity
            onPress={handleAddKeyPoint}
            style={styles.addItemButton}>
            <Text style={styles.addItemButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Action Items */}
      <Card style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>실행 항목</Text>
        {actionItems.map((item, index) => (
          <View key={index} style={styles.listItem}>
            <Text style={styles.listItemBullet}>☐</Text>
            <Text style={styles.listItemText}>{item}</Text>
            <TouchableOpacity
              onPress={() => handleRemoveActionItem(index)}
              style={styles.removeButton}>
              <Text style={styles.removeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
        <View style={styles.addItemRow}>
          <View style={styles.addItemInput}>
            <TextInput
              placeholder="실행 항목 추가"
              value={newActionItem}
              onChangeText={setNewActionItem}
              onSubmitEditing={handleAddActionItem}
              containerStyle={styles.noMargin}
            />
          </View>
          <TouchableOpacity
            onPress={handleAddActionItem}
            style={styles.addItemButton}>
            <Text style={styles.addItemButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </Card>

      {/* Save Button */}
      <Button
        title={isEditing ? '수정 완료' : '면담 기록 저장'}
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
  inputModeContainer: {
    flexDirection: 'row',
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  inputModeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  inputModeButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary + '10',
  },
  inputModeIcon: {
    fontSize: 18,
  },
  inputModeText: {
    ...typography.buttonSmall,
    color: colors.textSecondary,
  },
  inputModeTextActive: {
    color: colors.primary,
  },
  sectionCard: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  listItemBullet: {
    ...typography.body2,
    color: colors.primary,
    marginRight: spacing.sm,
    width: 16,
  },
  listItemText: {
    ...typography.body2,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  removeButton: {
    padding: spacing.xs,
    marginLeft: spacing.sm,
  },
  removeButtonText: {
    ...typography.caption,
    color: colors.textDisabled,
    fontSize: 14,
  },
  addItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  addItemInput: {
    flex: 1,
  },
  noMargin: {
    marginBottom: 0,
  },
  addItemButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  addItemButtonText: {
    fontSize: 20,
    color: colors.textInverse,
    fontWeight: '600',
    lineHeight: 22,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
