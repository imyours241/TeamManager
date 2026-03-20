import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../../theme';
import { Card } from '../common/Card';
import { Avatar } from '../common/Avatar';
import { TeamMemberData } from '../../types/team';

interface TeamMemberCardProps {
  member: TeamMemberData;
  onPress?: () => void;
}

/** 팀원 정보를 표시하는 카드 (이름, 직책, 역할, 부서) */
export function TeamMemberCard({ member, onPress }: TeamMemberCardProps) {
  return (
    <Card onPress={onPress}>
      <View style={styles.container}>
        {/* 이니셜 아바타 */}
        <Avatar name={member.name} size="md" />

        {/* 팀원 정보 */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {member.name}
          </Text>
          <Text style={styles.position} numberOfLines={1}>
            {member.position}
            {member.role ? ` · ${member.role}` : ''}
          </Text>
          {member.department ? (
            <Text style={styles.department} numberOfLines={1}>
              {member.department}
            </Text>
          ) : null}
        </View>

        {/* 활성 상태 표시 */}
        <View
          style={[
            styles.statusDot,
            { backgroundColor: member.isActive ? colors.success : colors.gray },
          ]}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
  },
  name: {
    ...typography.subtitle2,
    color: colors.textPrimary,
  },
  position: {
    ...typography.body2,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  department: {
    ...typography.caption,
    color: colors.textDisabled,
    marginTop: spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: spacing.sm,
  },
});
