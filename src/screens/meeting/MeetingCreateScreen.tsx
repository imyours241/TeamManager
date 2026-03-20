import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { colors, typography, spacing } from '../../theme';
import DatePicker from 'react-native-date-picker';
import { database } from '../../database';
import { useAuthStore } from '../../store/useAuthStore';
import {
  createMeeting,
  getMeetingById,
  updateMeeting,
  addMeetingTag,
  getMeetingTags,
  removeMeetingTag,
} from '../../database/helpers/meetingQueries';
import {
  generateMeetingSummary,
  MeetingSummaryOutput,
} from '../../services/openai/gptApi';

type MeetingStackParamList = {
  MeetingList: undefined;
  MeetingCreate: { meetingId?: string; transcription?: string } | undefined;
  MeetingDetail: { meetingId: string };
  VoiceRecording: undefined;
};

type MeetingCreateNavigationProp = NativeStackNavigationProp<
  MeetingStackParamList,
  'MeetingCreate'
>;

type MeetingCreateRouteProp = RouteProp<MeetingStackParamList, 'MeetingCreate'>;

type InputMode = 'text' | 'voice';

const MeetingCreateScreen: React.FC = () => {
  const navigation = useNavigation<MeetingCreateNavigationProp>();
  const route = useRoute<MeetingCreateRouteProp>();
  const meetingId = route.params?.meetingId;
  const isEditing = !!meetingId;
  const user = useAuthStore((s) => s.user);

  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [participants, setParticipants] = useState('');
  const [content, setContent] = useState('');
  const [inputMode, setInputMode] = useState<InputMode>('text');
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState('');

  useEffect(() => {
    if (isEditing && meetingId) {
      loadMeetingData(meetingId);
    }
  }, [isEditing, meetingId]);

  // Receive transcription from VoiceRecordingScreen
  useEffect(() => {
    const transcription = route.params?.transcription;
    if (transcription) {
      setContent((prev) => (prev ? prev + '\n' + transcription : transcription));
      setInputMode('voice');
    }
  }, [route.params?.transcription]);

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? '회의록 수정' : '새 회의록',
    });
  }, [navigation, isEditing]);

  const loadMeetingData = async (id: string) => {
    try {
      const meeting = await getMeetingById(database, id);
      setTitle(meeting.title);
      setMeetingDate(new Date(meeting.meetingDate));
      setParticipants(meeting.participantsList.join(', '));
      setContent(meeting.content || '');
      setSummary(meeting.summary || '');
      if (meeting.inputMode === 'voice' || meeting.inputMode === 'text') {
        setInputMode(meeting.inputMode);
      }
      // Load tags
      const meetingTags = await getMeetingTags(database, id);
      setTags(meetingTags.map((t) => t.tagName));
    } catch (err) {
      console.error('Failed to load meeting:', err);
    }
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
    });
  };

  const handleAddTag = () => {
    const trimmed = newTag.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleVoiceRecording = () => {
    navigation.navigate('VoiceRecording');
  };

  const handleSummarize = async () => {
    if (!content.trim()) {
      Alert.alert('입력 오류', '요약할 회의 내용을 먼저 입력해주세요.');
      return;
    }

    const participantList = participants
      .split(',')
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    try {
      setIsSummarizing(true);
      const result: MeetingSummaryOutput = await generateMeetingSummary({
        title: title.trim() || '회의',
        content: content.trim(),
        participants: participantList,
        meetingDate: formatDate(meetingDate),
      });

      setSummary(result.summary);
      Alert.alert('요약 완료', 'AI가 회의록을 요약했습니다. 내용을 확인해주세요.');
    } catch (error: any) {
      Alert.alert(
        '요약 실패',
        error.message || 'AI 요약 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
      );
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      Alert.alert('오류', '로그인이 필요합니다.');
      return;
    }
    if (!title.trim()) {
      Alert.alert('입력 오류', '제목을 입력해주세요.');
      return;
    }

    const participantList = participants
      .split(',')
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    try {
      setIsLoading(true);

      if (isEditing && meetingId) {
        const existingMeeting = await getMeetingById(database, meetingId);
        await updateMeeting(existingMeeting, {
          title: title.trim(),
          content: content.trim(),
          inputMode,
          meetingDate: meetingDate.getTime(),
          participants: JSON.stringify(participantList),
          summary: summary.trim(),
        });

        // Update tags: remove old, add new
        const oldTags = await getMeetingTags(database, meetingId);
        for (const oldTag of oldTags) {
          await removeMeetingTag(oldTag);
        }
        for (const tagName of tags) {
          await addMeetingTag(database, meetingId, tagName);
        }

        Alert.alert('완료', '회의록이 수정되었습니다.', [
          { text: '확인', onPress: () => navigation.goBack() },
        ]);
      } else {
        const newMeeting = await createMeeting(database, user.uid, {
          title: title.trim(),
          content: content.trim(),
          inputMode,
          meetingDate: meetingDate.getTime(),
          participants: JSON.stringify(participantList),
          summary: summary.trim(),
        });

        // Save tags
        for (const tagName of tags) {
          await addMeetingTag(database, newMeeting.id, tagName);
        }

        Alert.alert('완료', '회의록이 저장되었습니다.', [
          { text: '확인', onPress: () => navigation.goBack() },
        ]);
      }
    } catch (error: any) {
      Alert.alert(
        '저장 실패',
        error.message || '회의록 저장 중 오류가 발생했습니다.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title */}
        <TextInput
          label="제목"
          value={title}
          onChangeText={setTitle}
          placeholder="회의 제목을 입력하세요"
        />

        {/* Date with DatePicker */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>날짜</Text>
          <TouchableOpacity
            style={styles.dateDisplay}
            activeOpacity={0.7}
            onPress={() => setShowDatePicker(true)}
          >
            <Text style={styles.dateText}>{formatDate(meetingDate)}</Text>
            <Text style={styles.dateIcon}>📅</Text>
          </TouchableOpacity>
        </View>

        <DatePicker
          modal
          open={showDatePicker}
          date={meetingDate}
          mode="date"
          locale="ko"
          title="회의 날짜 선택"
          confirmText="확인"
          cancelText="취소"
          onConfirm={(selectedDate) => {
            setShowDatePicker(false);
            setMeetingDate(selectedDate);
          }}
          onCancel={() => setShowDatePicker(false)}
        />

        {/* Participants */}
        <TextInput
          label="참석자"
          value={participants}
          onChangeText={setParticipants}
          placeholder="참석자를 쉼표로 구분하여 입력하세요"
        />

        {/* Input Mode Toggle */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>입력 방식</Text>
          <View style={styles.modeToggleContainer}>
            <TouchableOpacity
              style={[
                styles.modeToggleButton,
                inputMode === 'text' && styles.modeToggleButtonActive,
              ]}
              onPress={() => setInputMode('text')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  inputMode === 'text' && styles.modeToggleTextActive,
                ]}
              >
                텍스트 입력
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeToggleButton,
                inputMode === 'voice' && styles.modeToggleButtonActive,
              ]}
              onPress={() => setInputMode('voice')}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.modeToggleText,
                  inputMode === 'voice' && styles.modeToggleTextActive,
                ]}
              >
                음성 입력
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Content Area */}
        {inputMode === 'text' ? (
          <TextInput
            label="내용"
            value={content}
            onChangeText={setContent}
            placeholder="회의 내용을 입력하세요"
            multiline
            numberOfLines={8}
            style={styles.contentInput}
          />
        ) : (
          <View style={styles.voiceContainer}>
            <Text style={styles.label}>내용</Text>
            <View style={styles.voiceArea}>
              {content ? (
                <Text style={styles.voiceTranscription}>{content}</Text>
              ) : (
                <Text style={styles.voicePlaceholder}>
                  음성 녹음을 시작하여 내용을 기록하세요
                </Text>
              )}
              <Button
                title="🎤 음성 녹음 시작"
                onPress={handleVoiceRecording}
                style={styles.voiceButton}
              />
            </View>
          </View>
        )}

        {/* AI Summary Button */}
        <TouchableOpacity
          style={[
            styles.summarizeButton,
            isSummarizing && styles.summarizeButtonDisabled,
          ]}
          onPress={handleSummarize}
          disabled={isSummarizing}
          activeOpacity={0.7}
        >
          {isSummarizing ? (
            <View style={styles.summarizeLoading}>
              <ActivityIndicator size="small" color={colors.white} />
              <Text style={styles.summarizeButtonText}>  AI 요약 중...</Text>
            </View>
          ) : (
            <Text style={styles.summarizeButtonText}>✨ AI 회의록 요약</Text>
          )}
        </TouchableOpacity>

        {/* Summary Display */}
        {summary ? (
          <View style={styles.summaryContainer}>
            <Text style={styles.summaryLabel}>📋 AI 요약 결과</Text>
            <Text style={styles.summaryContent}>{summary}</Text>
          </View>
        ) : null}

        {/* Tags Section */}
        <View style={styles.fieldContainer}>
          <Text style={styles.label}>태그</Text>

          {/* Existing Tags */}
          {tags.length > 0 && (
            <View style={styles.tagsRow}>
              {tags.map((tag, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.tagChip}
                  onPress={() => handleRemoveTag(tag)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.tagChipText}>{tag}</Text>
                  <Text style={styles.tagRemove}> ✕</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Add Tag Input */}
          <View style={styles.addTagRow}>
            <View style={styles.addTagInputWrapper}>
              <TextInput
                value={newTag}
                onChangeText={setNewTag}
                placeholder="태그를 입력하세요"
                onSubmitEditing={handleAddTag}
                returnKeyType="done"
              />
            </View>
            <TouchableOpacity
              style={styles.addTagButton}
              onPress={handleAddTag}
              activeOpacity={0.7}
            >
              <Text style={styles.addTagButtonText}>추가</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Save Button */}
        <Button
          title={isEditing ? '수정 완료' : '저장'}
          onPress={handleSave}
          loading={isLoading}
          disabled={isLoading}
          style={styles.saveButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  fieldContainer: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.subtitle,
    color: colors.text,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  dateDisplay: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    ...typography.body,
    color: colors.text,
  },
  dateIcon: {
    fontSize: 18,
  },
  modeToggleContainer: {
    flexDirection: 'row',
    backgroundColor: colors.border,
    borderRadius: 8,
    padding: 2,
  },
  modeToggleButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: 6,
  },
  modeToggleButtonActive: {
    backgroundColor: colors.primary,
  },
  modeToggleText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  modeToggleTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  contentInput: {
    minHeight: 160,
    textAlignVertical: 'top',
  },
  voiceContainer: {
    marginBottom: spacing.md,
  },
  voiceArea: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.md,
    minHeight: 160,
    justifyContent: 'center',
  },
  voiceTranscription: {
    ...typography.body,
    color: colors.text,
    marginBottom: spacing.md,
  },
  voicePlaceholder: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  voiceButton: {
    alignSelf: 'center',
  },
  summarizeButton: {
    backgroundColor: '#6C63FF',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  summarizeButtonDisabled: {
    opacity: 0.6,
  },
  summarizeButtonText: {
    ...typography.body,
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  summarizeLoading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryContainer: {
    backgroundColor: '#F3F0FF',
    borderWidth: 1,
    borderColor: '#D4CCFF',
    borderRadius: 8,
    padding: spacing.md,
    marginBottom: spacing.md,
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
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight || '#E3F2FD',
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: 16,
  },
  tagChipText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '500',
  },
  tagRemove: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  addTagRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  addTagInputWrapper: {
    flex: 1,
  },
  addTagButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: 8,
    marginTop: 2,
    justifyContent: 'center',
  },
  addTagButtonText: {
    ...typography.body,
    color: colors.white,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});

export default MeetingCreateScreen;
