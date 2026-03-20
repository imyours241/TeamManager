import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';

type InputModeValue = 'text' | 'voice';

interface InputModeSelectorProps {
  mode: InputModeValue;
  onModeChange: (mode: InputModeValue) => void;
}

/** 텍스트/음성 입력 모드 전환 토글 버튼 */
export function InputModeSelector({
  mode,
  onModeChange,
}: InputModeSelectorProps) {
  return (
    <View style={styles.container}>
      {/* 텍스트 입력 버튼 */}
      <TouchableOpacity
        style={[styles.button, mode === 'text' && styles.activeButton]}
        onPress={() => onModeChange('text')}
        activeOpacity={0.7}>
        <Text style={[styles.icon, mode === 'text' && styles.activeIcon]}>
          ✏️
        </Text>
        <Text
          style={[
            styles.buttonText,
            mode === 'text' && styles.activeText,
          ]}>
          텍스트 입력
        </Text>
      </TouchableOpacity>

      {/* 음성 입력 버튼 */}
      <TouchableOpacity
        style={[styles.button, mode === 'voice' && styles.activeButton]}
        onPress={() => onModeChange('voice')}
        activeOpacity={0.7}>
        <Text style={[styles.icon, mode === 'voice' && styles.activeIcon]}>
          🎤
        </Text>
        <Text
          style={[
            styles.buttonText,
            mode === 'voice' && styles.activeText,
          ]}>
          음성 입력
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceVariant,
    borderRadius: borderRadius.md,
    padding: spacing.xs,
  },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    borderRadius: borderRadius.md - 2,
  },
  activeButton: {
    backgroundColor: colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  icon: {
    fontSize: 16,
    marginRight: spacing.xs,
    opacity: 0.5,
  },
  activeIcon: {
    opacity: 1,
  },
  buttonText: {
    ...typography.buttonSmall,
    color: colors.textSecondary,
  },
  activeText: {
    color: colors.primary,
  },
});
