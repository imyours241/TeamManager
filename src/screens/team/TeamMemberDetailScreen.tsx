import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { TeamScreenProps } from '../../navigation/types';
import { TeamMemberData } from '../../types/team';
import { formatDate } from '../../utils/dateUtils';
import { database } from '../../database';
import { getTeamMemberById } from '../../database/helpers/teamQueries';

type Props = TeamScreenProps<'TeamMemberDetail'>;

export default function TeamMemberDetailScreen({ navigation, route }: Props) {
  const { memberId } = route.params;
  const [member, setMember] = useState<TeamMemberData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadMemberDetail();
    }, [memberId]),
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('TeamMemberCreate', { memberId })
          }
          style={styles.headerButton}>
          <Text style={styles.editButtonText}>수정</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, memberId]);

  const loadMemberDetail = async () => {
    setIsLoading(true);
    try {
      const dbMember = await getTeamMemberById(database, memberId);
      setMember({
        id: dbMember.id,
        userId: dbMember.userId,
        name: dbMember.name,
        position: dbMember.position,
        role: dbMember.role,
        department: dbMember.department,
        email: dbMember.email,
        phone: dbMember.phone,
        joinDate: dbMember.joinDate,
        profileNote: dbMember.profileNote,
        isActive: dbMember.isActive,
        isSynced: dbMember.isSynced,
        syncedAt: dbMember.syncedAt,
        createdAt: dbMember.createdAt ? new Date(dbMember.createdAt).getTime() : Date.now(),
        updatedAt: dbMember.updatedAt ? new Date(dbMember.updatedAt).getTime() : Date.now(),
      });
    } catch (error) {
      console.error('Failed to load member detail:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (name: string): string => {
    if (!name) return '?';
    return name.length >= 2 ? name.substring(0, 2) : name;
  };

  const getAvatarColor = (name: string): string => {
    const avatarColors = [
      '#4A90D9', '#E8735A', '#50B86C', '#9B59B6',
      '#F39C12', '#1ABC9C', '#E74C3C', '#3498DB',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return avatarColors[Math.abs(hash) % avatarColors.length];
  };

  if (isLoading || !member) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>불러오는 중...</Text>
        </View>
      </View>
    );
  }

  const infoItems = [
    { label: '부서', value: member.department },
    { label: '이메일', value: member.email },
    { label: '연락처', value: member.phone },
    {
      label: '입사일',
      value: member.joinDate ? formatDate(member.joinDate) : '',
    },
  ].filter((item) => item.value);

  const sectionCards = [
    {
      title: '관찰 기록',
      icon: '👁️',
      onPress: () =>
        navigation.navigate('ObservationList', { memberId }),
    },
    {
      title: '면담 기록',
      icon: '💬',
      onPress: () =>
        navigation.navigate('InterviewList', { memberId }),
    },
    {
      title: '코칭 가이드',
      icon: '📘',
      onPress: () =>
        navigation.navigate('CoachingGuide', { memberId }),
    },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: getAvatarColor(member.name) },
          ]}>
          <Text style={styles.avatarText}>{getInitials(member.name)}</Text>
        </View>
        <Text style={styles.memberName}>{member.name}</Text>
        <Text style={styles.memberPosition}>{member.position}</Text>
        <Text style={styles.memberRole}>{member.role}</Text>
      </View>

      {/* Info Section */}
      {infoItems.length > 0 && (
        <Card style={styles.infoCard}>
          {infoItems.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.infoRow,
                index < infoItems.length - 1 && styles.infoRowBorder,
              ]}>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          ))}
        </Card>
      )}

      {/* Memo Section */}
      {member.profileNote ? (
        <Card style={styles.memoCard}>
          <Text style={styles.memoLabel}>메모</Text>
          <Text style={styles.memoText}>{member.profileNote}</Text>
        </Card>
      ) : null}

      {/* Section Cards */}
      <View style={styles.sectionContainer}>
        {sectionCards.map((section) => (
          <Card
            key={section.title}
            onPress={section.onPress}
            style={styles.sectionCard}>
            <View style={styles.sectionCardContent}>
              <Text style={styles.sectionIcon}>{section.icon}</Text>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionChevron}>›</Text>
            </View>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  contentContainer: {
    paddingBottom: spacing.xxxxl,
  },
  headerButton: {
    padding: spacing.sm,
  },
  editButtonText: {
    ...typography.buttonSmall,
    color: colors.primary,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    ...typography.body2,
    color: colors.textSecondary,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  avatarText: {
    ...typography.h2,
    color: colors.textInverse,
    fontWeight: '700',
  },
  memberName: {
    ...typography.h3,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  memberPosition: {
    ...typography.body1,
    color: colors.textSecondary,
  },
  memberRole: {
    ...typography.body2,
    color: colors.primary,
    marginTop: spacing.xs,
  },
  infoCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  infoLabel: {
    ...typography.body2,
    color: colors.textSecondary,
    flex: 1,
  },
  infoValue: {
    ...typography.body2,
    color: colors.textPrimary,
    flex: 2,
    textAlign: 'right',
  },
  memoCard: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  memoLabel: {
    ...typography.label,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  memoText: {
    ...typography.body2,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  sectionContainer: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xl,
  },
  sectionCard: {
    marginBottom: spacing.md,
  },
  sectionCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionIcon: {
    fontSize: 24,
    marginRight: spacing.md,
  },
  sectionTitle: {
    ...typography.subtitle2,
    color: colors.textPrimary,
    flex: 1,
  },
  sectionChevron: {
    fontSize: 24,
    color: colors.textDisabled,
  },
});
