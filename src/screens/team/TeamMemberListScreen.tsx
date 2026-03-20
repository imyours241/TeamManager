import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ListRenderItem,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { Card } from '../../components/common/Card';
import { EmptyState } from '../../components/common/EmptyState';
import { TeamScreenProps } from '../../navigation/types';
import { TeamMemberData } from '../../types/team';
import { database } from '../../database';
import { getTeamMembers } from '../../database/helpers/teamQueries';
import { useAuthStore } from '../../store/useAuthStore';
import TeamMember from '../../database/models/TeamMember';

type Props = TeamScreenProps<'TeamMemberList'>;

export default function TeamMemberListScreen({ navigation }: Props) {
  const user = useAuthStore((s) => s.user);
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadMembers();
    }, [user]),
  );

  const mapMemberToData = (member: TeamMember): TeamMemberData => ({
    id: member.id,
    userId: member.userId,
    name: member.name,
    position: member.position,
    role: member.role,
    department: member.department,
    email: member.email,
    phone: member.phone,
    joinDate: member.joinDate,
    profileNote: member.profileNote,
    isActive: member.isActive,
    isSynced: member.isSynced,
    syncedAt: member.syncedAt,
    createdAt: member.createdAt ? new Date(member.createdAt).getTime() : Date.now(),
    updatedAt: member.updatedAt ? new Date(member.updatedAt).getTime() : Date.now(),
  });

  const loadMembers = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const dbMembers = await getTeamMembers(database, user.uid);
      setMembers(dbMembers.map(mapMemberToData));
    } catch (error) {
      console.error('Failed to load team members:', error);
    } finally {
      setIsLoading(false);
    }
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('ObservationCategory')}
          style={styles.headerButton}>
          <Text style={styles.headerIcon}>⚙️</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation]);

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

  const renderMemberCard: ListRenderItem<TeamMemberData> = ({ item }) => (
    <Card
      onPress={() => navigation.navigate('TeamMemberDetail', { memberId: item.id })}
      style={styles.memberCard}>
      <View style={styles.cardContent}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: getAvatarColor(item.name) },
          ]}>
          <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
        </View>
        <View style={styles.memberInfo}>
          <Text style={styles.memberName}>{item.name}</Text>
          <Text style={styles.memberPosition}>{item.position}</Text>
          <Text style={styles.memberRole}>{item.role}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Card>
  );

  const keyExtractor = (item: TeamMemberData) => item.id;

  if (!isLoading && members.length === 0) {
    return (
      <View style={styles.container}>
        <EmptyState
          title="등록된 팀원이 없습니다"
          description="팀원을 등록하고 관리를 시작하세요"
          actionLabel="팀원 등록"
          onAction={() => navigation.navigate('TeamMemberCreate', {})}
        />
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('TeamMemberCreate', {})}
          activeOpacity={0.8}>
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={members}
        renderItem={renderMemberCard}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('TeamMemberCreate', {})}
        activeOpacity={0.8}>
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerButton: {
    padding: spacing.sm,
  },
  headerIcon: {
    fontSize: 22,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  memberCard: {
    marginBottom: spacing.md,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    ...typography.subtitle2,
    color: colors.textInverse,
    fontWeight: '700',
  },
  memberInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  memberName: {
    ...typography.subtitle2,
    color: colors.textPrimary,
  },
  memberPosition: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: 2,
  },
  memberRole: {
    ...typography.caption,
    color: colors.primary,
    marginTop: 2,
  },
  chevron: {
    fontSize: 24,
    color: colors.textDisabled,
    marginLeft: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabIcon: {
    fontSize: 28,
    color: colors.textInverse,
    fontWeight: '300',
    lineHeight: 30,
  },
});
