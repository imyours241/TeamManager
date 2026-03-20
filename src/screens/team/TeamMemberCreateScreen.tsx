import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { colors, typography, spacing, borderRadius } from '../../theme';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import DatePicker from 'react-native-date-picker';
import { TeamScreenProps } from '../../navigation/types';
import { TeamMemberData } from '../../types/team';
import {
  validateTeamMemberForm,
  isValidEmail,
  isValidPhone,
} from '../../utils/validationUtils';
import { POSITION_OPTIONS } from '../../utils/constants';
import { database } from '../../database';
import { createTeamMember, getTeamMemberById, updateTeamMember } from '../../database/helpers/teamQueries';
import { useAuthStore } from '../../store/useAuthStore';

type Props = TeamScreenProps<'TeamMemberCreate'>;

export default function TeamMemberCreateScreen({ navigation, route }: Props) {
  const memberId = route.params?.memberId;
  const isEditing = !!memberId;
  const user = useAuthStore((s) => s.user);

  const [name, setName] = useState('');
  const [position, setPosition] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [joinDate, setJoinDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [memo, setMemo] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPositionPicker, setShowPositionPicker] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isEditing && memberId) {
      loadMemberData(memberId);
    }
  }, [memberId]);

  const loadMemberData = async (id: string) => {
    try {
      const member = await getTeamMemberById(database, id);
      setName(member.name);
      setPosition(member.position);
      setRole(member.role);
      setDepartment(member.department || '');
      setEmail(member.email || '');
      setPhone(member.phone || '');
      setJoinDate(member.joinDate ? new Date(member.joinDate) : null);
      setMemo(member.profileNote || '');
    } catch (error) {
      console.error('Failed to load member data:', error);
      Alert.alert('오류', '팀원 정보를 불러오는데 실패했습니다.');
    }
  };

  const formatJoinDate = (date: Date | null): string => {
    if (!date) return '입사일을 선택해 주세요';
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}년 ${month}월 ${day}일`;
  };

  const handleSave = async () => {
    const validation = validateTeamMemberForm(name, position, role);

    const additionalErrors: Record<string, string> = {};
    if (email && !isValidEmail(email)) {
      additionalErrors.email = '올바른 이메일 형식이 아닙니다';
    }
    if (phone && !isValidPhone(phone)) {
      additionalErrors.phone = '올바른 연락처 형식이 아닙니다';
    }

    const allErrors = { ...validation.errors, ...additionalErrors };
    setErrors(allErrors);

    if (Object.keys(allErrors).length > 0) {
      return;
    }

    setIsSaving(true);
    try {
      const memberData: Partial<TeamMemberData> = {
        name: name.trim(),
        position,
        role: role.trim(),
        department: department.trim(),
        email: email.trim(),
        phone: phone.trim(),
        joinDate: joinDate ? joinDate.getTime() : null,
        profileNote: memo.trim(),
        isActive: true,
      };

      if (!user) {
        Alert.alert('오류', '로그인이 필요합니다.');
        return;
      }

      if (isEditing && memberId) {
        const existingMember = await getTeamMemberById(database, memberId);
        await updateTeamMember(existingMember, {
          name: memberData.name,
          position: memberData.position,
          role: memberData.role,
          department: memberData.department,
          email: memberData.email,
          phone: memberData.phone,
          joinDate: memberData.joinDate ?? null,
          profileNote: memberData.profileNote,
        });
      } else {
        await createTeamMember(database, user.uid, {
          name: memberData.name!,
          position: memberData.position!,
          role: memberData.role!,
          department: memberData.department,
          email: memberData.email,
          phone: memberData.phone,
          joinDate: memberData.joinDate,
          profileNote: memberData.profileNote,
        });
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('오류', '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      <TextInput
        label="이름 *"
        placeholder="이름을 입력해 주세요"
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (errors.name) {
            setErrors((prev) => ({ ...prev, name: '' }));
          }
        }}
        error={errors.name}
      />

      <Text style={styles.label}>직급 *</Text>
      <TouchableOpacity
        style={[
          styles.pickerButton,
          errors.position && styles.pickerError,
          showPositionPicker && styles.pickerFocused,
        ]}
        onPress={() => setShowPositionPicker(!showPositionPicker)}>
        <Text
          style={[
            styles.pickerButtonText,
            !position && styles.pickerPlaceholder,
          ]}>
          {position || '직급을 선택해 주세요'}
        </Text>
        <Text style={styles.pickerArrow}>
          {showPositionPicker ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>
      {errors.position && (
        <Text style={styles.errorText}>{errors.position}</Text>
      )}

      {showPositionPicker && (
        <Card style={styles.positionList}>
          {POSITION_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.positionItem,
                position === option && styles.positionItemSelected,
              ]}
              onPress={() => {
                setPosition(option);
                setShowPositionPicker(false);
                if (errors.position) {
                  setErrors((prev) => ({ ...prev, position: '' }));
                }
              }}>
              <Text
                style={[
                  styles.positionItemText,
                  position === option && styles.positionItemTextSelected,
                ]}>
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </Card>
      )}

      <TextInput
        label="역할 *"
        placeholder="역할을 입력해 주세요 (예: 프론트엔드 개발)"
        value={role}
        onChangeText={(text) => {
          setRole(text);
          if (errors.role) {
            setErrors((prev) => ({ ...prev, role: '' }));
          }
        }}
        error={errors.role}
      />

      <TextInput
        label="부서"
        placeholder="부서를 입력해 주세요"
        value={department}
        onChangeText={setDepartment}
      />

      <TextInput
        label="이메일"
        placeholder="이메일을 입력해 주세요"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (errors.email) {
            setErrors((prev) => ({ ...prev, email: '' }));
          }
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />

      <TextInput
        label="연락처"
        placeholder="연락처를 입력해 주세요"
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          if (errors.phone) {
            setErrors((prev) => ({ ...prev, phone: '' }));
          }
        }}
        keyboardType="phone-pad"
        error={errors.phone}
      />

      <Text style={styles.label}>입사일</Text>
      <TouchableOpacity
        style={styles.pickerButton}
        onPress={() => setShowDatePicker(true)}>
        <Text
          style={[
            styles.pickerButtonText,
            !joinDate && styles.pickerPlaceholder,
          ]}>
          {formatJoinDate(joinDate)}
        </Text>
        <Text style={styles.pickerArrow}>📅</Text>
      </TouchableOpacity>
      <DatePicker
        modal
        open={showDatePicker}
        date={joinDate || new Date()}
        mode="date"
        locale="ko"
        title="입사일 선택"
        confirmText="확인"
        cancelText="취소"
        onConfirm={(date) => {
          setShowDatePicker(false);
          setJoinDate(date);
        }}
        onCancel={() => setShowDatePicker(false)}
      />

      <TextInput
        label="메모"
        placeholder="팀원에 대한 메모를 입력해 주세요"
        value={memo}
        onChangeText={setMemo}
        multiline
      />

      <Button
        title={isEditing ? '수정 완료' : '팀원 등록'}
        onPress={handleSave}
        loading={isSaving}
        disabled={isSaving}
        fullWidth
        size="large"
        style={styles.saveButton}
      />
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
  label: {
    ...typography.label,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 44,
    marginBottom: spacing.lg,
  },
  pickerFocused: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  pickerError: {
    borderColor: colors.danger,
  },
  pickerButtonText: {
    ...typography.body1,
    color: colors.textPrimary,
    flex: 1,
  },
  pickerPlaceholder: {
    color: colors.textDisabled,
  },
  pickerArrow: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    marginTop: -spacing.md,
    marginBottom: spacing.md,
  },
  positionList: {
    marginTop: -spacing.md,
    marginBottom: spacing.lg,
    padding: spacing.xs,
  },
  positionItem: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.sm,
  },
  positionItemSelected: {
    backgroundColor: colors.primaryLight + '20',
  },
  positionItemText: {
    ...typography.body1,
    color: colors.textPrimary,
  },
  positionItemTextSelected: {
    color: colors.primary,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});
