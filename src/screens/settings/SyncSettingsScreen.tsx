import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { useSyncStore } from '../../store/useSyncStore';

type NavigationProp = {
  goBack: () => void;
};

interface Props {
  navigation: NavigationProp;
}

interface SyncInterval {
  key: string;
  label: string;
  minutes: number;
}

const syncIntervals: SyncInterval[] = [
  { key: '5m', label: '5분', minutes: 5 },
  { key: '15m', label: '15분', minutes: 15 },
  { key: '30m', label: '30분', minutes: 30 },
  { key: '1h', label: '1시간', minutes: 60 },
];

const SyncSettingsScreen: React.FC<Props> = ({ navigation }) => {
  // 스토어 연동 (실제 구현 시 사용)
  // const { autoSync, syncInterval, lastSyncAt, pendingChanges, setAutoSync, setSyncInterval, syncNow } = useSyncStore();

  const [autoSyncEnabled, setAutoSyncEnabled] = useState<boolean>(true);
  const [selectedInterval, setSelectedInterval] = useState<string>('15m');
  const [lastSyncAt] = useState<string>('2026-03-18 14:30:25');
  const [pendingChanges] = useState<number>(3);
  const [syncing, setSyncing] = useState<boolean>(false);

  const handleAutoSyncToggle = useCallback((value: boolean) => {
    setAutoSyncEnabled(value);
    // TODO: 스토어 업데이트
    console.log('Auto sync:', value);
  }, []);

  const handleIntervalChange = useCallback((intervalKey: string) => {
    setSelectedInterval(intervalKey);
    // TODO: 스토어 업데이트
    const interval = syncIntervals.find((i) => i.key === intervalKey);
    console.log('Sync interval changed:', interval?.label);
  }, []);

  const handleSyncNow = useCallback(async () => {
    setSyncing(true);
    try {
      // TODO: 동기화 실행
      console.log('Syncing now...');
      await new Promise((resolve) => setTimeout(resolve, 2000));
      Alert.alert('동기화 완료', '모든 데이터가 동기화되었습니다.');
    } catch (error) {
      Alert.alert('동기화 실패', '동기화 중 문제가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setSyncing(false);
    }
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 자동 동기화 토글 */}
        <Card style={styles.settingCard}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleInfo}>
              <Text style={styles.toggleLabel}>자동 동기화</Text>
              <Text style={styles.toggleDescription}>
                설정된 주기에 따라 자동으로 데이터를 동기화합니다
              </Text>
            </View>
            <Switch
              value={autoSyncEnabled}
              onValueChange={handleAutoSyncToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        </Card>

        {/* 동기화 주기 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>동기화 주기</Text>
          <Card style={styles.intervalCard}>
            <View style={styles.intervalRow}>
              {syncIntervals.map((interval) => {
                const isSelected = interval.key === selectedInterval;
                return (
                  <TouchableOpacity
                    key={interval.key}
                    style={[
                      styles.intervalChip,
                      isSelected && styles.intervalChipSelected,
                      !autoSyncEnabled && styles.intervalChipDisabled,
                    ]}
                    onPress={() => handleIntervalChange(interval.key)}
                    disabled={!autoSyncEnabled}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.intervalChipText,
                        isSelected && styles.intervalChipTextSelected,
                        !autoSyncEnabled && styles.intervalChipTextDisabled,
                      ]}
                    >
                      {interval.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        </View>

        {/* 동기화 상태 정보 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>동기화 상태</Text>
          <Card style={styles.statusCard}>
            {/* 마지막 동기화 */}
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>마지막 동기화</Text>
              <Text style={styles.statusValue}>{lastSyncAt}</Text>
            </View>

            <View style={styles.statusSeparator} />

            {/* 대기 중인 변경사항 */}
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>대기 중인 변경사항</Text>
              <View style={styles.pendingBadge}>
                <Text
                  style={[
                    styles.pendingCount,
                    pendingChanges > 0 ? styles.pendingCountActive : null,
                  ]}
                >
                  {pendingChanges}건
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* 지금 동기화 버튼 */}
        <View style={styles.syncButtonContainer}>
          <Button
            title={syncing ? '동기화 중...' : '지금 동기화'}
            onPress={handleSyncNow}
            loading={syncing}
            disabled={syncing}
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
  settingCard: {
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleInfo: {
    flex: 1,
    marginRight: spacing.md,
  },
  toggleLabel: {
    ...typography.body1,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 4,
  },
  toggleDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.body2,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.sm,
    marginLeft: spacing.xs,
  },
  intervalCard: {
    padding: spacing.md,
  },
  intervalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  intervalChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  intervalChipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  intervalChipDisabled: {
    opacity: 0.5,
  },
  intervalChipText: {
    ...typography.body2,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  intervalChipTextSelected: {
    color: colors.white,
    fontWeight: '600',
  },
  intervalChipTextDisabled: {
    color: colors.textSecondary,
  },
  statusCard: {
    padding: 0,
    overflow: 'hidden',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  statusLabel: {
    ...typography.body2,
    color: colors.text,
    fontWeight: '500',
  },
  statusValue: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  statusSeparator: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.md,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pendingCount: {
    ...typography.body2,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  pendingCountActive: {
    color: colors.warning,
  },
  syncButtonContainer: {
    marginTop: spacing.sm,
  },
});

export default SyncSettingsScreen;
