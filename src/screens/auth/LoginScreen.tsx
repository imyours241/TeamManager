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
import { signInWithGoogle, signInWithEmail } from '../../services/firebase/auth';
import { useAuthStore } from '../../store/useAuthStore';

type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

const LoginScreen: React.FC = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { setUser, setLoading, isLoading } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      const user = await signInWithGoogle();
      setUser(user);
    } catch (error: any) {
      Alert.alert('로그인 실패', error.message || 'Google 로그인 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSignIn = async () => {
    if (!email.trim()) {
      Alert.alert('입력 오류', '이메일을 입력해주세요.');
      return;
    }
    if (!password.trim()) {
      Alert.alert('입력 오류', '비밀번호를 입력해주세요.');
      return;
    }

    try {
      setLoading(true);
      const user = await signInWithEmail(email, password);
      setUser(user);
    } catch (error: any) {
      const code = error.code || '';
      let msg = '이메일 로그인 중 오류가 발생했습니다.';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
        msg = '이메일 또는 비밀번호가 올바르지 않습니다. Google로 가입한 계정은 Google 로그인을 이용해주세요.';
      } else if (code === 'auth/user-not-found') {
        msg = '등록되지 않은 이메일입니다. 회원가입을 먼저 진행해주세요.';
      } else if (code === 'auth/too-many-requests') {
        msg = '로그인 시도가 너무 많습니다. 잠시 후 다시 시도해주세요.';
      } else if (code === 'auth/network-request-failed') {
        msg = '네트워크 연결을 확인해주세요.';
      } else if (error.message) {
        msg = error.message;
      }
      Alert.alert('로그인 실패', msg);
    } finally {
      setLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register');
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
        {/* Logo Area */}
        <View style={styles.logoContainer}>
          <Text style={styles.logoEmoji}>📊</Text>
          <Text style={styles.title}>팀매니저</Text>
          <Text style={styles.subtitle}>팀장의 스마트한 업무 파트너</Text>
        </View>

        {/* Google Sign In */}
        <TouchableOpacity
          style={styles.googleButton}
          onPress={handleGoogleSignIn}
          disabled={isLoading}
          activeOpacity={0.7}
        >
          <Text style={styles.googleButtonText}>Google로 로그인</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerContainer}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>또는</Text>
          <View style={styles.dividerLine} />
        </View>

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

        {/* Login Button */}
        <Button
          title="로그인"
          onPress={handleEmailSignIn}
          loading={isLoading}
          disabled={isLoading}
          style={styles.loginButton}
        />

        {/* Register Link */}
        <TouchableOpacity
          style={styles.registerLink}
          onPress={navigateToRegister}
          activeOpacity={0.7}
        >
          <Text style={styles.registerLinkText}>
            계정이 없으신가요? <Text style={styles.registerLinkBold}>회원가입</Text>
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
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoEmoji: {
    fontSize: 64,
    marginBottom: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
  },
  googleButton: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  googleButtonText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textSecondary,
    marginHorizontal: spacing.md,
  },
  loginButton: {
    marginTop: spacing.md,
  },
  registerLink: {
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.sm,
  },
  registerLinkText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  registerLinkBold: {
    color: colors.primary,
    fontWeight: '600',
  },
});

export default LoginScreen;
