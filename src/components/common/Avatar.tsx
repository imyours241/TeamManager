import React from 'react';
import { View, Text, Image, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, typography } from '../../theme';
import { getInitials } from '../../utils/stringUtils';

type AvatarSize = 'sm' | 'md' | 'lg';

interface AvatarProps {
  name: string;
  imageUrl?: string;
  size?: AvatarSize;
}

/** 사용자 이름 이니셜 또는 프로필 이미지를 표시하는 원형 아바타 */
export function Avatar({ name, imageUrl, size = 'md' }: AvatarProps) {
  const sizeConfig = AVATAR_SIZES[size];
  const initials = getInitials(name);

  const containerStyle: ViewStyle = {
    width: sizeConfig.dimension,
    height: sizeConfig.dimension,
    borderRadius: sizeConfig.dimension / 2,
    backgroundColor: getAvatarColor(name),
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  };

  // 이미지가 있는 경우 이미지 표시
  if (imageUrl) {
    return (
      <View style={containerStyle}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          resizeMode="cover"
        />
      </View>
    );
  }

  // 이미지가 없는 경우 이니셜 표시
  const textStyle: TextStyle = {
    fontSize: sizeConfig.fontSize,
    fontWeight: '600',
    color: colors.textInverse,
  };

  return (
    <View style={containerStyle}>
      <Text style={textStyle}>{initials}</Text>
    </View>
  );
}

/** 아바타 크기별 설정 */
const AVATAR_SIZES = {
  sm: { dimension: 32, fontSize: 12 },
  md: { dimension: 40, fontSize: 16 },
  lg: { dimension: 56, fontSize: 22 },
} as const;

/** 이름 기반 아바타 배경색 결정 (일관된 색상 할당) */
function getAvatarColor(name: string): string {
  const avatarColors = [
    colors.primary,
    colors.success,
    colors.info,
    colors.warning,
    colors.danger,
    colors.primaryDark,
    colors.secondaryDark,
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % avatarColors.length;
  return avatarColors[index];
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: '100%',
  },
});
