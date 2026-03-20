import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useAuthStore } from '../../store/useAuthStore';
import { useSettingsStore } from '../../store/useSettingsStore';
import { signOut } from '../../services/firebase/auth';

type NavigationProp = {
  navigate: (screen: string, params?: Record<string, unknown>) => void;
};

interface Props {
  navigation: NavigationProp;
}

interface SettingsRow {
  key: string;
  label: string;
  value?: string;
  screen?: string;
}

const APP_VERSION = '1.0.0';

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const [loggingOut, setLoggingOut] = useState<boolean>(false);
  const user = useAuthStore((s) => s.user);
  const sttProvider = useSettingsStore((s) => s.sttProvider);

  const sttLabel =
    sttProvider === 'whisper' ? 'OpenAI Whisper API' : '기기 내장 STT';

  const handleRowPress = (screen?: string) => {
    if (screen) {
      navigation.navigate(screen);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      '로그아웃',
      '정말 로그아웃하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '로그아웃',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);
            try {
              await signOut();
              // Firebase onAuthStateChanged will set user to null
              // which triggers RootNavigator to show Auth screen
            } catch (error) {
              Alert.alert('오류', '로그아웃 중 문제가 발생했습니다.');
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const sections: { title: string; rows: SettingsRow[] }[] = [
    {
      title: '계정',
      rows: [
        {
          key: 'profile',
          label: '프로필',
          value: `${user?.displayName || '사용자'} · ${user?.email || ''}`,
          screen: 'Profile',
        },
      ],
    },
    {
      title: '음성인식',
      rows: [
        {
          key: 'stt',
          label: 'STT 제공자',
          value: sttLabel,
          screen: 'SttSettings',
        },
      ],
    },
    {
      title: '앱 정보',
      rows: [
        {
          key: 'version',
          label: '버전',
          value: APP_VERSION,
        },
      ],
    },
  ];

  const renderRow = (row: SettingsRow) => {
    const isTappable = !!row.screen;

    const content = (
      <View style={styles.row}>
        <Text style={styles.rowLabel}>{row.label}</Text>
        <View style={styles.rowRight}>
          {row.value ? (
            <Text style={styles.rowValue} numberOfLines={1}>
              {row.value}
            </Text>
          ) : null}
          {isTappable ? <Text style={styles.chevron}>›</Text> : null}
        </View>
      </View>
    );

    if (isTappable) {
      return (
        <TouchableOpacity
          key={row.key}
          onPress={() => handleRowPress(row.screen)}
          activeOpacity={0.6}
        >
          {content}
        </TouchableOpacity>
      );
    }

    return <View key={row.key}>{content}</View>;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Card style={styles.sectionCard}>
              {section.rows.map((row, index) => (
                <View key={row.key}>
                  {renderRow(row)}
                  {index < section.rows.length - 1 && (
                    <View style={styles.separator} />
                  )}
                </View>
              ))}
            </Card>
          </View>
        ))}

        {/* 로그아웃 버튼 */}
        <View style={styles.logoutSection}>
          <Button
            title="로그아웃"
            onPress={handleLogout}
            loading={loggingOut}
            disabled={loggingOut}
            style={styles.logoutButton}
            textStyle={styles.logoutButtonText}
          />
        </View>
      </ScrollView>
    </View>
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
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  sectionCard: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 48,
  },
  rowLabel: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '500',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    marginLeft: spacing.md,
  },
  rowValue: {
    ...typography.body2,
    color: colors.textSecondary,
    flexShrink: 1,
  },
  chevron: {
    fontSize: 20,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.md,
  },
  logoutSection: {
    marginTop: spacing.lg,
    paddingTop: spacing.md,
  },
  logoutButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.error,
  },
  logoutButtonText: {
    color: colors.error,
    fontWeight: '600',
  },
});

export default SettingsScreen;
