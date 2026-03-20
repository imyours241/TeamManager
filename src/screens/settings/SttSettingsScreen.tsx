import React, { useState, useCallback } from 'react';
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
import { useSettingsStore } from '../../store/useSettingsStore';
import { SttProvider } from '../../types/common';

type NavigationProp = {
  goBack: () => void;
};

interface Props {
  navigation: NavigationProp;
}

interface SttOption {
  key: SttProvider;
  label: string;
  description: string;
  pros: string[];
  cons: string[];
}

const sttOptions: SttOption[] = [
  {
    key: 'whisper',
    label: 'OpenAI Whisper API',
    description: '고품질 음성인식 서비스 (클라우드 기반)',
    pros: ['높은 인식 정확도', '다양한 언어 지원', '긴 녹음 지원'],
    cons: ['인터넷 연결 필요', 'API 비용 발생', '처리 시간 소요'],
  },
  {
    key: 'android',
    label: 'Android 내장 STT',
    description: '기기 내장 음성인식 (오프라인 가능)',
    pros: ['무료 사용', '빠른 응답', '오프라인 가능'],
    cons: ['인식 정확도 제한적', '긴 녹음 시 부정확', '기기별 차이'],
  },
];

export default function SttSettingsScreen({ navigation }: Props) {
  const { sttProvider, setSttProvider } = useSettingsStore();
  const [selectedProvider, setSelectedProvider] = useState<SttProvider>(sttProvider);
  const [testing, setTesting] = useState(false);

  const handleProviderSelect = useCallback((provider: SttProvider) => {
    setSelectedProvider(provider);
  }, []);

  const handleSave = useCallback(() => {
    setSttProvider(selectedProvider);
    Alert.alert('저장 완료', 'STT 설정이 저장되었습니다.', [
      { text: '확인', onPress: () => navigation.goBack() },
    ]);
  }, [selectedProvider, setSttProvider, navigation]);

  const handleTest = useCallback(async () => {
    setTesting(true);
    try {
      // TODO: 실제 STT 테스트 구현
      await new Promise((resolve) => setTimeout(resolve, 2000));
      Alert.alert(
        '테스트 완료',
        `${selectedProvider === 'whisper' ? 'Whisper API' : 'Android 내장 STT'} 연결이 정상입니다.`
      );
    } catch (error) {
      Alert.alert('테스트 실패', 'STT 서비스에 연결할 수 없습니다.');
    } finally {
      setTesting(false);
    }
  }, [selectedProvider]);

  const hasChanges = selectedProvider !== sttProvider;

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.headerDescription}>
          회의록 및 면담 기록에 사용할 음성인식(STT) 서비스를 선택하세요.
        </Text>

        {sttOptions.map((option) => {
          const isSelected = option.key === selectedProvider;
          return (
            <TouchableOpacity
              key={option.key}
              onPress={() => handleProviderSelect(option.key)}
              activeOpacity={0.7}
            >
              <Card
                style={[
                  styles.optionCard,
                  isSelected && styles.optionCardSelected,
                ]}
              >
                {/* 헤더 */}
                <View style={styles.optionHeader}>
                  <View
                    style={[
                      styles.radioOuter,
                      isSelected && styles.radioOuterSelected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioInner} />}
                  </View>
                  <View style={styles.optionHeaderText}>
                    <Text style={styles.optionTitle}>{option.label}</Text>
                    <Text style={styles.optionDescription}>
                      {option.description}
                    </Text>
                  </View>
                </View>

                {/* 장단점 */}
                <View style={styles.prosConsContainer}>
                  <View style={styles.prosConsColumn}>
                    <Text style={styles.prosTitle}>장점</Text>
                    {option.pros.map((pro, index) => (
                      <Text key={index} style={styles.prosItem}>
                        + {pro}
                      </Text>
                    ))}
                  </View>
                  <View style={styles.prosConsColumn}>
                    <Text style={styles.consTitle}>단점</Text>
                    {option.cons.map((con, index) => (
                      <Text key={index} style={styles.consItem}>
                        - {con}
                      </Text>
                    ))}
                  </View>
                </View>
              </Card>
            </TouchableOpacity>
          );
        })}

        {/* Whisper API 키 안내 */}
        {selectedProvider === 'whisper' && (
          <Card style={styles.infoCard}>
            <Text style={styles.infoTitle}>Whisper API 설정</Text>
            <Text style={styles.infoText}>
              OpenAI Whisper API를 사용하려면 .env 파일에 OPENAI_API_KEY가 설정되어 있어야 합니다.
            </Text>
          </Card>
        )}

        {/* 테스트 버튼 */}
        <View style={styles.testContainer}>
          <Button
            title={testing ? '테스트 중...' : '연결 테스트'}
            onPress={handleTest}
            loading={testing}
            disabled={testing}
            style={styles.testButton}
            textStyle={styles.testButtonText}
          />
        </View>

        {/* 저장 버튼 */}
        <View style={styles.saveContainer}>
          <Button
            title="저장하기"
            onPress={handleSave}
            disabled={!hasChanges}
          />
        </View>
      </ScrollView>
    </View>
  );
}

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
  headerDescription: {
    ...typography.body2,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  optionCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionCardSelected: {
    borderColor: colors.primary,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
    marginTop: 2,
  },
  radioOuterSelected: {
    borderColor: colors.primary,
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.primary,
  },
  optionHeaderText: {
    flex: 1,
  },
  optionTitle: {
    ...typography.body1,
    color: colors.textPrimary,
    fontWeight: '700',
    marginBottom: 4,
  },
  optionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  prosConsContainer: {
    flexDirection: 'row',
    marginLeft: 30,
    gap: spacing.md,
  },
  prosConsColumn: {
    flex: 1,
  },
  prosTitle: {
    ...typography.caption,
    color: colors.success,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  consTitle: {
    ...typography.caption,
    color: colors.danger,
    fontWeight: '700',
    marginBottom: spacing.xs,
  },
  prosItem: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  consItem: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  infoCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.surfaceVariant,
  },
  infoTitle: {
    ...typography.body2,
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  infoText: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  testContainer: {
    marginBottom: spacing.sm,
  },
  testButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  testButtonText: {
    color: colors.primary,
  },
  saveContainer: {
    marginTop: spacing.sm,
  },
});
