import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Modal } from './Modal';
import { Button } from './Button';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean;
}

/** 확인/취소 버튼이 포함된 확인 대화상자 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmText = '확인',
  cancelText = '취소',
  onConfirm,
  onCancel,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      onClose={onCancel}
      title={title}
      showCloseButton={false}>
      <View style={styles.content}>
        <Text style={styles.message}>{message}</Text>

        {/* 버튼 영역 */}
        <View style={styles.buttons}>
          <Button
            title={cancelText}
            onPress={onCancel}
            variant="secondary"
            style={styles.button}
          />
          <Button
            title={confirmText}
            onPress={onConfirm}
            variant={destructive ? 'danger' : 'primary'}
            style={styles.button}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
  },
  message: {
    ...typography.body1,
    color: colors.textSecondary,
    marginBottom: spacing.xxl,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  button: {
    flex: 1,
  },
});
