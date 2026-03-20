import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, typography, spacing } from '../../theme';
import { useVoiceRecording } from '../../hooks/useVoiceRecording';
import { useSettingsStore } from '../../store/useSettingsStore';
import { useRecordingStore } from '../../store/useRecordingStore';

type MeetingStackParamList = {
  MeetingCreate: { transcription?: string } | undefined;
  VoiceRecording: undefined;
};

type VoiceRecordingNavigationProp = NativeStackNavigationProp<
  MeetingStackParamList,
  'VoiceRecording'
>;

type STTProvider = 'whisper' | 'android';

async function requestAudioPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;
  try {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: '마이크 권한',
        message: '음성 녹음을 위해 마이크 접근 권한이 필요합니다.',
        buttonPositive: '허용',
        buttonNegative: '거부',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.warn('Permission request error:', err);
    return false;
  }
}

const VoiceRecordingScreen: React.FC = () => {
  const navigation = useNavigation<VoiceRecordingNavigationProp>();
  const setSttProvider = useSettingsStore((s) => s.setSttProvider);
  const currentProvider = useSettingsStore((s) => s.sttProvider);

  const {
    isRecording,
    partialText,
    finalText,
    startRecording,
    stopRecording,
    cancelRecording,
    error,
  } = useVoiceRecording();

  const [sttProvider, setLocalProvider] = useState<STTProvider>(
    currentProvider === 'whisper' ? 'whisper' : 'android',
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer logic
  useEffect(() => {
    if (isRecording) {
      setElapsedSeconds(0);
      timerRef.current = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRecording]);

  // Show error if any
  useEffect(() => {
    if (error) {
      Alert.alert('STT 오류', error);
    }
  }, [error]);

  const formatTime = (totalSeconds: number): string => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}`;
  };

  const handleProviderChange = (provider: STTProvider) => {
    if (isRecording) {
      Alert.alert('알림', '녹음 중에는 STT 제공자를 변경할 수 없습니다.');
      return;
    }
    setLocalProvider(provider);
    setSttProvider(provider);
  };

  const handleMicPress = useCallback(async () => {
    try {
      if (isRecording) {
        setIsProcessing(true);
        await stopRecording();
        setIsProcessing(false);
      } else {
        // Request audio permission first
        const hasPermission = await requestAudioPermission();
        if (!hasPermission) {
          Alert.alert('권한 필요', '음성 녹음을 위해 마이크 권한을 허용해주세요.');
          return;
        }
        await startRecording();
      }
    } catch (err: any) {
      setIsProcessing(false);
      Alert.alert('오류', err.message || '녹음 중 오류가 발생했습니다.');
    }
  }, [isRecording, startRecording, stopRecording]);

  const handleCancel = async () => {
    if (isRecording) {
      await cancelRecording();
    }
    navigation.goBack();
  };

  const handleComplete = async () => {
    if (isRecording) {
      setIsProcessing(true);
      await stopRecording();
      setIsProcessing(false);
    }

    // Read directly from Zustand store to get latest value (state might not be re-rendered yet)
    const storeState = useRecordingStore.getState();
    const finalTranscription =
      storeState.finalText || storeState.partialText || finalText || partialText;

    if (!finalTranscription?.trim()) {
      Alert.alert('알림', '변환된 텍스트가 없습니다. 녹음을 먼저 진행해주세요.');
      return;
    }

    navigation.navigate('MeetingCreate', {
      transcription: finalTranscription,
    });
  };

  const displayText = finalText || partialText;

  return (
    <View style={styles.container}>
      {/* STT Provider Selector */}
      <View style={styles.providerSection}>
        <Text style={styles.providerLabel}>STT 제공자 선택</Text>
        <View style={styles.providerToggle}>
          <TouchableOpacity
            style={[
              styles.providerButton,
              sttProvider === 'whisper' && styles.providerButtonActive,
            ]}
            onPress={() => handleProviderChange('whisper')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.providerButtonText,
                sttProvider === 'whisper' && styles.providerButtonTextActive,
              ]}
            >
              Whisper API
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.providerButton,
              sttProvider === 'android' && styles.providerButtonActive,
            ]}
            onPress={() => handleProviderChange('android')}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.providerButtonText,
                sttProvider === 'android' && styles.providerButtonTextActive,
              ]}
            >
              기기 내장 STT
            </Text>
          </TouchableOpacity>
        </View>
        {sttProvider === 'whisper' && (
          <Text style={styles.providerWarning}>
            ⚠️ Whisper API는 녹음 완료 후 텍스트를 변환합니다 (실시간 X)
          </Text>
        )}
        {sttProvider === 'android' && (
          <Text style={styles.providerInfo}>
            ✅ 기기 내장 STT: 실시간 텍스트 변환 지원
          </Text>
        )}
      </View>

      {/* Timer Display */}
      <Text style={styles.timer}>{formatTime(elapsedSeconds)}</Text>

      {/* Recording Indicator */}
      {isRecording && (
        <View style={styles.recordingIndicator}>
          <View style={styles.recordingDot} />
          <Text style={styles.recordingText}>녹음 중...</Text>
        </View>
      )}

      {isProcessing && (
        <View style={styles.processingIndicator}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.processingText}>텍스트 변환 중...</Text>
        </View>
      )}

      {/* Mic Button */}
      <View style={styles.micSection}>
        <TouchableOpacity
          style={[
            styles.micButton,
            isRecording && styles.micButtonRecording,
          ]}
          onPress={handleMicPress}
          activeOpacity={0.8}
          disabled={isProcessing}
        >
          <Text style={styles.micEmoji}>
            {isProcessing ? '⏳' : isRecording ? '⏹' : '🎤'}
          </Text>
        </TouchableOpacity>
        <Text style={styles.micHint}>
          {isProcessing
            ? '처리 중...'
            : isRecording
            ? '탭하여 녹음 중지'
            : '탭하여 녹음 시작'}
        </Text>
      </View>

      {/* Transcription Area */}
      <View style={styles.transcriptionSection}>
        <Text style={styles.transcriptionLabel}>변환된 텍스트</Text>
        <ScrollView
          style={styles.transcriptionScroll}
          contentContainerStyle={styles.transcriptionContent}
        >
          {finalText ? (
            <Text style={styles.transcriptionText}>{finalText}</Text>
          ) : null}
          {partialText && !finalText ? (
            <Text style={styles.partialText}>{partialText}</Text>
          ) : null}
          {isRecording && partialText && finalText ? (
            <Text style={styles.partialText}>{partialText}</Text>
          ) : null}
          {!displayText && !isRecording && (
            <Text style={styles.transcriptionPlaceholder}>
              녹음을 시작하면 실시간으로 텍스트가 표시됩니다
            </Text>
          )}
          {!displayText && isRecording && (
            <Text style={styles.transcriptionPlaceholder}>
              🎙️ 말씀해 주세요...
            </Text>
          )}
        </ScrollView>
      </View>

      {/* Control Buttons */}
      <View style={styles.controlBar}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={handleCancel}
          activeOpacity={0.7}
        >
          <Text style={styles.cancelButtonText}>취소</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.completeButton,
            !displayText && styles.completeButtonDisabled,
          ]}
          onPress={handleComplete}
          activeOpacity={0.7}
          disabled={!displayText || isProcessing}
        >
          <Text
            style={[
              styles.completeButtonText,
              !displayText && styles.completeButtonTextDisabled,
            ]}
          >
            완료
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  providerSection: {
    marginBottom: spacing.lg,
  },
  providerLabel: {
    ...typography.subtitle,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  providerToggle: {
    flexDirection: 'row',
    backgroundColor: colors.border,
    borderRadius: 8,
    padding: 2,
  },
  providerButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: 6,
  },
  providerButtonActive: {
    backgroundColor: colors.primary,
  },
  providerButtonText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '500',
    fontSize: 14,
  },
  providerButtonTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  providerWarning: {
    ...typography.caption,
    color: '#FF9800',
    marginTop: spacing.xs,
  },
  providerInfo: {
    ...typography.caption,
    color: '#4CAF50',
    marginTop: spacing.xs,
  },
  timer: {
    fontSize: 48,
    fontWeight: '200',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
    fontVariant: ['tabular-nums'],
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  recordingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#F44336',
    marginRight: spacing.xs,
  },
  recordingText: {
    ...typography.caption,
    color: '#F44336',
    fontWeight: '600',
  },
  processingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  processingText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  micSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  micButton: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: spacing.sm,
  },
  micButtonRecording: {
    backgroundColor: colors.error || '#F44336',
  },
  micEmoji: {
    fontSize: 40,
  },
  micHint: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  transcriptionSection: {
    flex: 1,
    marginBottom: spacing.md,
  },
  transcriptionLabel: {
    ...typography.subtitle,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  transcriptionScroll: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  transcriptionContent: {
    padding: spacing.md,
    minHeight: 120,
  },
  transcriptionText: {
    ...typography.body,
    color: colors.text,
    lineHeight: 24,
  },
  transcriptionPlaceholder: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  partialText: {
    ...typography.body,
    color: colors.textSecondary,
    fontStyle: 'italic',
    marginTop: spacing.xs,
    lineHeight: 22,
  },
  controlBar: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  cancelButtonText: {
    ...typography.body,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  completeButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  completeButtonDisabled: {
    backgroundColor: colors.border,
  },
  completeButtonText: {
    ...typography.body,
    color: colors.white,
    fontWeight: '600',
  },
  completeButtonTextDisabled: {
    color: colors.textSecondary,
  },
});

export default VoiceRecordingScreen;
