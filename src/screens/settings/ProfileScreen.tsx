import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { useAuthStore } from '../../store/useAuthStore';

type NavigationProp = {
  goBack: () => void;
};

interface Props {
  navigation: NavigationProp;
}

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);

  // Firebase 현재 사용자에서 로그인 방식 확인
  const loginMethod = useMemo(() => {
    const firebaseUser = auth().currentUser;
    if (firebaseUser) {
      const providers = firebaseUser.providerData;
      if (providers.some((p) => p.providerId === 'google.com')) {
        return 'google';
      }
      if (providers.some((p) => p.providerId === 'password')) {
        return 'email';
      }
      if (providers.some((p) => p.providerId === 'apple.com')) {
        return 'apple';
      }
    }
    return 'email';
  }, []);

  const [displayName, setDisplayName] = useState<string>(
    user?.displayName || '',
  );
  const email = user?.email || '';
  const [saving, setSaving] = useState<boolean>(false);
  const [nameError, setNameError] = useState<string>('');

  const isEmailUser = loginMethod === 'email';

  const handleSave = useCallback(async () => {
    if (!displayName.trim()) {
      setNameError('이름을 입력해 주세요');
      return;
    }
    setNameError('');

    setSaving(true);
    try {
      const firebaseUser = auth().currentUser;
      if (firebaseUser) {
        await firebaseUser.updateProfile({
          displayName: displayName.trim(),
        });
        // Zustand 스토어도 업데이트
        useAuthStore.getState().setUser({
          ...user!,
          displayName: displayName.trim(),
        });
      }
      Alert.alert('저장 완료', '프로필이 업데이트되었습니다.');
    } catch (error) {
      console.error('[Profile] 프로필 저장 오류:', error);
      Alert.alert('오류', '프로필 저장 중 문제가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  }, [displayName, user]);

  const handleChangePassword = () => {
    Alert.alert(
      '비밀번호 변경',
      `${email}로 비밀번호 변경 이메일을 발송하시겠습니까?`,
      [
        { text: '취소', style: 'cancel' },
        {
          text: '발송',
          onPress: async () => {
            try {
              await auth().sendPasswordResetEmail(email);
              Alert.alert(
                '발송 완료',
                '비밀번호 변경 이메일이 발송되었습니다. 이메일을 확인해주세요.',
              );
            } catch (error) {
              console.error('[Profile] 비밀번호 재설정 오류:', error);
              Alert.alert(
                '오류',
                '비밀번호 변경 이메일 발송 중 문제가 발생했습니다.',
              );
            }
          },
        },
      ],
    );
  };

  const getLoginMethodLabel = (): string => {
    switch (loginMethod) {
      case 'email':
        return '이메일 로그인';
      case 'google':
        return 'Google 로그인';
      case 'apple':
        return 'Apple 로그인';
      default:
        return loginMethod;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* 프로필 정보 카드 */}
        <Card style={styles.profileCard}>
          {/* 이름 (수정 가능) */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>이름</Text>
            <TextInput
              value={displayName}
              onChangeText={(text: string) => {
                setDisplayName(text);
                if (text.trim()) setNameError('');
              }}
              placeholder="이름을 입력하세요"
              style={[styles.input, nameError ? styles.inputError : null]}
            />
            {nameError ? (
              <Text style={styles.errorText}>{nameError}</Text>
            ) : null}
          </View>

          {/* 이메일 (읽기 전용) */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>이메일</Text>
            <View style={styles.readOnlyField}>
              <Text style={styles.readOnlyText}>
                {email || '이메일 없음'}
              </Text>
            </View>
          </View>

          {/* 로그인 방식 */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>로그인 방식</Text>
            <View style={styles.loginMethodContainer}>
              <View style={styles.loginMethodBadge}>
                <Text style={styles.loginMethodText}>
                  {getLoginMethodLabel()}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        {/* 저장 버튼 */}
        <View style={styles.saveContainer}>
          <Button
            title="저장하기"
            onPress={handleSave}
            loading={saving}
            disabled={saving}
          />
        </View>

        {/* 비밀번호 변경 (이메일 사용자만) */}
        {isEmailUser && (
          <View style={styles.passwordSection}>
            <Button
              title="비밀번호 변경"
              onPress={handleChangePassword}
              style={styles.passwordButton}
              textStyle={styles.passwordButtonText}
            />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  profileCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  fieldContainer: {
    marginBottom: spacing.lg,
  },
  fieldLabel: {
    ...typography.body2,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    ...typography.body1,
    color: colors.text,
  },
  inputError: {
    borderColor: colors.error,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
  readOnlyField: {
    backgroundColor: colors.background,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  readOnlyText: {
    ...typography.body1,
    color: colors.textSecondary,
  },
  loginMethodContainer: {
    flexDirection: 'row',
  },
  loginMethodBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: 16,
  },
  loginMethodText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '600',
  },
  saveContainer: {
    marginBottom: spacing.md,
  },
  passwordSection: {
    marginTop: spacing.sm,
  },
  passwordButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  passwordButtonText: {
    color: colors.primary,
    fontWeight: '600',
  },
});

export default ProfileScreen;
