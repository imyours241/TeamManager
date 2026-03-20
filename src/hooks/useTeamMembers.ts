import { useState, useCallback } from 'react';
import { TeamMemberData } from '../types/team';
import { useAuthStore } from '../store/useAuthStore';
import { database } from '../database';
import {
  getTeamMembers,
  createTeamMember,
  getTeamMemberById,
  updateTeamMember,
  deactivateTeamMember,
} from '../database/helpers/teamQueries';
import TeamMember from '../database/models/TeamMember';

export interface CreateTeamMemberInput {
  name: string;
  position: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  joinDate: Date | null;
  profileNote: string;
}

function mapMemberToData(member: TeamMember): TeamMemberData {
  return {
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
  };
}

export function useTeamMembers() {
  const user = useAuthStore((s) => s.user);
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMembers = useCallback(async () => {
    if (!user) return;
    try {
      setIsLoading(true);
      setError(null);
      const dbMembers = await getTeamMembers(database, user.uid);
      setMembers(dbMembers.map(mapMemberToData));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load members');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  const addMember = useCallback(
    async (input: CreateTeamMemberInput) => {
      if (!user) throw new Error('User not authenticated');
      try {
        setIsLoading(true);
        setError(null);
        const newMember = await createTeamMember(database, user.uid, {
          name: input.name,
          position: input.position,
          role: input.role,
          department: input.department,
          email: input.email,
          phone: input.phone,
          joinDate: input.joinDate ? input.joinDate.getTime() : null,
          profileNote: input.profileNote,
        });
        const memberData = mapMemberToData(newMember);
        setMembers((prev) => [...prev, memberData]);
        return memberData;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create member');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [user],
  );

  const editMember = useCallback(
    async (id: string, updates: Partial<CreateTeamMemberInput>) => {
      try {
        setIsLoading(true);
        setError(null);
        const dbMember = await getTeamMemberById(database, id);
        const updateData: Record<string, unknown> = {};
        if (updates.name !== undefined) updateData.name = updates.name;
        if (updates.position !== undefined) updateData.position = updates.position;
        if (updates.role !== undefined) updateData.role = updates.role;
        if (updates.department !== undefined) updateData.department = updates.department;
        if (updates.email !== undefined) updateData.email = updates.email;
        if (updates.phone !== undefined) updateData.phone = updates.phone;
        if (updates.joinDate !== undefined) {
          updateData.joinDate = updates.joinDate ? updates.joinDate.getTime() : null;
        }
        if (updates.profileNote !== undefined) updateData.profileNote = updates.profileNote;
        const updated = await updateTeamMember(dbMember, updateData);
        setMembers((prev) =>
          prev.map((m) => (m.id === id ? mapMemberToData(updated) : m)),
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update member');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const removeMember = useCallback(async (id: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const dbMember = await getTeamMemberById(database, id);
      await deactivateTeamMember(dbMember);
      setMembers((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, isActive: false, updatedAt: Date.now() }
            : m,
        ),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to deactivate member');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    members,
    isLoading,
    error,
    loadMembers,
    createMember: addMember,
    updateMember: editMember,
    deactivateMember: removeMember,
  };
}
