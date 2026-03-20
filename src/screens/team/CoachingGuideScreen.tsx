import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamScreenProps } from '../../navigation/types';
import { CoachingGuideData, CoachingOutput, CoachingGenerationMode } from '../../types/coaching';

type Props = TeamScreenProps<'CoachingGuide'>;

export default function CoachingGuideScreen({ navigation, route }: Props) {
  const { memberId } = route.params;
  const [existingGuides, setExistingGuides] = useState<CoachingGuideData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<CoachingOutput | null>(
    null,
  );
  const [selectedMode, setSelectedMode] =
    useState<CoachingGenerationMode | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadGuides();
    }, [memberId]),
  );

  const loadGuides = async () => {
    setIsLoading(true);
    try {
      // TODO: Load existing coaching guides from database
      setExistingGuides([]);
    } catch (error) {
      console.error('Failed to load coaching guides:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateGuide = async (mode: CoachingGenerationMode) => {
    setSelectedMode(mode);

    if (mode === 'template') {
      navigation.navigate('CoachingTemplate');
      return;
    }

    setIsGenerating(true);
    try {
      // TODO: Generate coaching guide via AI or hybrid
      // Simulate generation delay
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const mockResult: CoachingOutput = {
        title: 'AI 생성 코칭 가이드',
        content: '코칭 가이드 내용이 여기에 표시됩니다.',
        keyStrengths: [
          '업무 완성도가 높음',
          '팀원들과의 협업이 원활함',
          '새로운 기술 습득에 적극적',
        ],
        developmentAreas: [
          '프레젠테이션 스킬 향상 필요',
          '시간 관리 개선',
        ],
        actionItems: [
          '주간 발표 연습 진행',
          '업무 우선순위 설정 훈련',
          '월 1회 리더십 관련 도서 읽기',
        ],
      };

      setGeneratedResult(mockResult);
    } catch (error) {
      console.error('Failed to generate coaching guide:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveGuide = async () => {
    if (!generatedResult) return;

    try {
      // TODO: Save generated guide to database
      console.log('Saving guide:', generatedResult);
      setGeneratedResult(null);
      loadGuides();
    } catch (error) {
      console.error('Failed to save coaching guide:', error);
    }
  };

  const formatGuideDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}.${month}.${day}`;
  };

  // Loading state for AI generation
  if (isGenerating) {
    return (
      <View style={styles.generatingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.generatingText}>
          AI가 코칭 가이드를 작성하고 있습니다...
        </Text>
        <Text style={styles.generatingSubtext}>
          팀원의 관찰 기록과 면담 내용을 분석하고 있습니다
        </Text>
      </View>
    );
  }

  // Generated result view
  if (generatedResult) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}>
        <View style={styles.resultHeader}>
          <Text style={styles.resultTitle}>{generatedResult.title}</Text>
          <View style={styles.resultModeBadge}>
            <Text style={styles.resultModeBadgeText}>
              {selectedMode === 'ai' ? 'AI 생성' : '하이브리드'}
            </Text>
          </View>
        </View>

        {/* Strengths */}
        <Card style={styles.resultSection}>
          <View style={styles.resultSectionHeader}>
            <Text style={styles.resultSectionIcon}>💪</Text>
            <Text style={styles.resultSectionTitle}>핵심 강점</Text>
          </View>
          {generatedResult.keyStrengths.map((strength, index) => (
            <View key={index} style={styles.resultItem}>
              <Text style={styles.resultItemBullet}>•</Text>
              <Text style={styles.resultItemText}>{strength}</Text>
            </View>
          ))}
        </Card>

        {/* Development Areas */}
        <Card style={styles.resultSection}>
          <View style={styles.resultSectionHeader}>
            <Text style={styles.resultSectionIcon}>📈</Text>
            <Text style={styles.resultSectionTitle}>개발 영역</Text>
          </View>
          {generatedResult.developmentAreas.map((area, index) => (
            <View key={index} style={styles.resultItem}>
              <Text style={styles.resultItemBullet}>•</Text>
              <Text style={styles.resultItemText}>{area}</Text>
            </View>
          ))}
        </Card>

        {/* Action Items */}
        <Card style={styles.resultSection}>
          <View style={styles.resultSectionHeader}>
            <Text style={styles.resultSectionIcon}>✅</Text>
            <Text style={styles.resultSectionTitle}>실행 항목</Text>
          </View>
          {generatedResult.actionItems.map((item, index) => (
            <View key={index} style={styles.resultItem}>
              <Text style={styles.resultItemBullet}>{index + 1}.</Text>
              <Text style={styles.resultItemText}>{item}</Text>
            </View>
          ))}
        </Card>

        <View style={styles.resultActions}>
          <Button
            title="다시 생성"
            onPress={() => setGeneratedResult(null)}
            variant="secondary"
            size="large"
            style={styles.resultActionButton}
          />
          <Button
            title="저장"
            onPress={handleSaveGuide}
            size="large"
            style={styles.resultActionButton}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      {/* Existing Guides Section */}
      <Text style={styles.sectionHeader}>기존 가이드</Text>
      {existingGuides.length > 0 ? (
        existingGuides.map((guide) => (
          <Card key={guide.id} style={styles.guideCard}>
            <Text style={styles.guideTitle}>{guide.title}</Text>
            <View style={styles.guideMetaRow}>
              <Text style={styles.guideMeta}>
                {formatGuideDate(guide.createdAt)}
              </Text>
              <View
                style={[
                  styles.guideModeBadge,
                  guide.generationMode === 'ai' && styles.guideModeBadgeAi,
                  guide.generationMode === 'template' &&
                    styles.guideModeBadgeTemplate,
                  guide.generationMode === 'hybrid' &&
                    styles.guideModeBadgeHybrid,
                ]}>
                <Text style={styles.guideModeBadgeText}>
                  {guide.generationMode === 'ai'
                    ? 'AI'
                    : guide.generationMode === 'template'
                    ? '템플릿'
                    : '하이브리드'}
                </Text>
              </View>
            </View>
            <Text style={styles.guidePreview} numberOfLines={2}>
              {guide.content}
            </Text>
          </Card>
        ))
      ) : (
        <Card style={styles.emptyGuideCard}>
          <Text style={styles.emptyGuideText}>
            아직 생성된 코칭 가이드가 없습니다
          </Text>
        </Card>
      )}

      {/* New Guide Generation Section */}
      <Text style={[styles.sectionHeader, styles.sectionHeaderMargin]}>
        새 가이드 생성
      </Text>

      <Card style={styles.generateCard}>
        <Text style={styles.generateDescription}>
          팀원의 관찰 기록과 면담 내용을 기반으로 코칭 가이드를 생성합니다
        </Text>

        <TouchableOpacity
          style={styles.generateOption}
          onPress={() => handleGenerateGuide('template')}
          activeOpacity={0.7}>
          <View style={styles.generateOptionIcon}>
            <Text style={styles.generateOptionEmoji}>📋</Text>
          </View>
          <View style={styles.generateOptionInfo}>
            <Text style={styles.generateOptionTitle}>템플릿 기반</Text>
            <Text style={styles.generateOptionDescription}>
              코칭 템플릿을 선택하여 가이드를 작성합니다
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.generateOption}
          onPress={() => handleGenerateGuide('ai')}
          activeOpacity={0.7}>
          <View style={[styles.generateOptionIcon, styles.generateOptionIconAi]}>
            <Text style={styles.generateOptionEmoji}>🤖</Text>
          </View>
          <View style={styles.generateOptionInfo}>
            <Text style={styles.generateOptionTitle}>AI 자동 생성</Text>
            <Text style={styles.generateOptionDescription}>
              AI가 기록을 분석하여 자동으로 가이드를 생성합니다
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.generateOption, styles.generateOptionLast]}
          onPress={() => handleGenerateGuide('hybrid')}
          activeOpacity={0.7}>
          <View
            style={[
              styles.generateOptionIcon,
              styles.generateOptionIconHybrid,
            ]}>
            <Text style={styles.generateOptionEmoji}>🔄</Text>
          </View>
          <View style={styles.generateOptionInfo}>
            <Text style={styles.generateOptionTitle}>하이브리드</Text>
            <Text style={styles.generateOptionDescription}>
              템플릿과 AI를 결합하여 가이드를 생성합니다
            </Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxxl,
  },
  generatingContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxxl,
  },
  generatingText: {
    ...typography.subtitle1,
    color: colors.textPrimary,
    marginTop: spacing.xxl,
    textAlign: 'center',
  },
  generatingSubtext: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  sectionHeader: {
    ...typography.subtitle1,
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  sectionHeaderMargin: {
    marginTop: spacing.xxl,
  },
  guideCard: {
    marginBottom: spacing.md,
  },
  guideTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  guideMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  guideMeta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  guideModeBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surfaceVariant,
  },
  guideModeBadgeAi: {
    backgroundColor: colors.info + '20',
  },
  guideModeBadgeTemplate: {
    backgroundColor: colors.success + '20',
  },
  guideModeBadgeHybrid: {
    backgroundColor: colors.warning + '20',
  },
  guideModeBadgeText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    fontSize: 10,
  },
  guidePreview: {
    ...typography.body2,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  emptyGuideCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyGuideText: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  generateCard: {
    paddingVertical: spacing.md,
  },
  generateDescription: {
    ...typography.body2,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    lineHeight: 22,
  },
  generateOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  generateOptionLast: {
    borderBottomWidth: 0,
  },
  generateOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  generateOptionIconAi: {
    backgroundColor: colors.info + '15',
  },
  generateOptionIconHybrid: {
    backgroundColor: colors.warning + '15',
  },
  generateOptionEmoji: {
    fontSize: 20,
  },
  generateOptionInfo: {
    flex: 1,
  },
  generateOptionTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    marginBottom: 2,
  },
  generateOptionDescription: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  chevron: {
    fontSize: 24,
    color: colors.textDisabled,
    marginLeft: spacing.sm,
  },
  // Result styles
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  resultTitle: {
    ...typography.h3,
    color: colors.textPrimary,
    flex: 1,
  },
  resultModeBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.info + '20',
    borderRadius: borderRadius.sm,
    marginLeft: spacing.sm,
  },
  resultModeBadgeText: {
    ...typography.caption,
    color: colors.info,
    fontWeight: '600',
  },
  resultSection: {
    marginBottom: spacing.lg,
  },
  resultSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  resultSectionIcon: {
    fontSize: 20,
    marginRight: spacing.sm,
  },
  resultSectionTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  resultItemBullet: {
    ...typography.body2,
    color: colors.primary,
    width: 20,
    fontWeight: '600',
  },
  resultItemText: {
    ...typography.body2,
    color: colors.textPrimary,
    flex: 1,
    lineHeight: 22,
  },
  resultActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  resultActionButton: {
    flex: 1,
  },
});
