import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../../components/common/Button';
import { TextInput } from '../../components/common/TextInput';
import { colors, typography, spacing } from '../../theme';
import { registerWithEmail } from '../../services/firebase/auth';
import { validateRegisterForm } from '../../utils/validationUtils';
import { useAuthStore } from '../../store/useAuthStore';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const { setUser, setLoading, isLoading } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const handleRegister = async () => {
    const validation = validateRegisterForm(name, email, password, passwordConfirm);

    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0] || '입력을 확인해 주세요';
      Alert.alert('입력 오류', firstError);
      return;
    }

    try {
      setLoading(true);
      const user = await registerWithEmail(name, email, password);
      setUser(user);
    } catch (error: any) {
      Alert.alert('회원가입 실패', error.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login');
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
        {/* Header */}
        <Text style={styles.header}>회원가입</Text>
        <Text style={styles.headerSubtitle}>
          팀매니저와 함께 스마트한 업무 관리를 시작하세요
        </Text>

        {/* Name Input */}
        <TextInput
          label="이름"
          value={name}
          onChangeText={setName}
          placeholder="이름을 입력하세요"
          autoCapitalize="words"
        />

        {/* Email Input */}
        <TextInput
          label="이메일"
          value={email}
          onChangeText={setEmail}
          placeholder="이메일을 입력하세요"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Password Input */}
        <TextInput
          label="비밀번호"
          value={password}
          onChangeText={setPassword}
          placeholder="비밀번호를 입력하세요"
          secureTextEntry
        />

        {/* Password Confirm Input */}
        <TextInput
          label="비밀번호 확인"
          value={passwordConfirm}
          onChangeText={setPasswordConfirm}
          placeholder="비밀번호를 다시 입력하세요"
          secureTextEntry
        />

        {/* Register Button */}
        <Button
          title="회원가입"
          onPress={handleRegister}
          loading={isLoading}
          disabled={isLoading}
          style={styles.registerButton}
        />

        {/* Login Link */}
        <TouchableOpacity
          style={styles.loginLink}
          onPress={navigateToLogin}
          activeOpacity={0.7}
        >
          <Text style={styles.loginLinkText}>
            이미 계정이 있으신가요? <Text style={styles.loginLinkBold}>로그인</Text>
          </Text>
        </TouchableOpacity>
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
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  header: {
    ...typography.h1,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  registerButton: {
    marginTop: spacing.lg,
  },
  loginLink: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },
  loginLinkText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  loginLinkBold: {
    color: colors.primary,
    fontWeight: '600',
  },
});

export default RegisterScreen;
