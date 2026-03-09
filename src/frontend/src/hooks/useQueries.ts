import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Category,
  type Lead,
  type Note,
  type Reminder,
  Status,
  type Task,
  type UserProfile,
} from "../backend.d";
import { useActor } from "./useActor";

export { Category, Status };

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery<UserProfile | null>({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllLeads() {
  const { actor, isFetching } = useActor();
  return useQuery<Lead[]>({
    queryKey: ["allLeads"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllLeads();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyLeads() {
  const { actor, isFetching } = useActor();
  return useQuery<Lead[]>({
    queryKey: ["myLeads"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyLeads();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useLead(id: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Lead>({
    queryKey: ["lead", id?.toString()],
    queryFn: async () => {
      if (!actor || id === null) throw new Error("No actor or id");
      return actor.getLead(id);
    },
    enabled: !!actor && !isFetching && id !== null,
  });
}

export function useNotes(leadId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Note[]>({
    queryKey: ["notes", leadId?.toString()],
    queryFn: async () => {
      if (!actor || leadId === null) return [];
      return actor.getNotes(leadId);
    },
    enabled: !!actor && !isFetching && leadId !== null,
  });
}

export function useReminders(leadId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Reminder[]>({
    queryKey: ["reminders", leadId?.toString()],
    queryFn: async () => {
      if (!actor || leadId === null) return [];
      return actor.getReminders(leadId);
    },
    enabled: !!actor && !isFetching && leadId !== null,
  });
}

export function useTasks(leadId: bigint | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Task[]>({
    queryKey: ["tasks", leadId?.toString()],
    queryFn: async () => {
      if (!actor || leadId === null) return [];
      return actor.getTasks(leadId);
    },
    enabled: !!actor && !isFetching && leadId !== null,
  });
}

export function useSaveProfile() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("No actor");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["userProfile"] }),
  });
}

export interface LeadFormData {
  name: string;
  email: string;
  phone: string;
  travelDate: bigint;
  destination: string;
  budget: bigint;
  pax: bigint;
  childCount: bigint;
  infantCount: bigint;
  category: Category;
  status: Status;
  assignedTo: string;
}

export function useCreateLead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: LeadFormData) => {
      if (!actor) throw new Error("No actor");
      return actor.createLead(
        data.name,
        data.email,
        data.phone,
        data.travelDate,
        data.destination,
        data.budget,
        data.pax,
        data.childCount,
        data.infantCount,
        data.category,
        data.status,
        data.assignedTo,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allLeads"] });
      qc.invalidateQueries({ queryKey: ["myLeads"] });
    },
  });
}

export function useUpdateLead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: bigint; data: LeadFormData }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateLead(
        id,
        data.name,
        data.email,
        data.phone,
        data.travelDate,
        data.destination,
        data.budget,
        data.pax,
        data.childCount,
        data.infantCount,
        data.category,
        data.status,
        data.assignedTo,
      );
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ["allLeads"] });
      qc.invalidateQueries({ queryKey: ["myLeads"] });
      qc.invalidateQueries({ queryKey: ["lead", vars.id.toString()] });
    },
  });
}

export function useDeleteLead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteLead(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allLeads"] });
      qc.invalidateQueries({ queryKey: ["myLeads"] });
    },
  });
}

export function useAssignLead() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      username,
    }: { leadId: bigint; username: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.assignLead(leadId, username);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allLeads"] });
    },
  });
}

export function useAddNote() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      content,
      createdBy,
    }: { leadId: bigint; content: string; createdBy: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addNote(leadId, content, createdBy);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["notes", vars.leadId.toString()] }),
  });
}

export function useDeleteNote() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      leadId: _leadId,
    }: { id: bigint; leadId: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteNote(id);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["notes", vars.leadId.toString()] }),
  });
}

export function useAddReminder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      message,
      reminderDate,
    }: { leadId: bigint; message: string; reminderDate: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.addReminder(leadId, message, reminderDate);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["reminders", vars.leadId.toString()] }),
  });
}

export function useMarkReminderDone() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      leadId: _leadId,
    }: { id: bigint; leadId: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.markReminderDone(id);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["reminders", vars.leadId.toString()] }),
  });
}

export function useDeleteReminder() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      leadId: _leadId,
    }: { id: bigint; leadId: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteReminder(id);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["reminders", vars.leadId.toString()] }),
  });
}

export function useAddTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      leadId,
      title,
    }: { leadId: bigint; title: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addTask(leadId, title);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["tasks", vars.leadId.toString()] }),
  });
}

export function useToggleTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      leadId: _leadId,
    }: { id: bigint; leadId: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.toggleTask(id);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["tasks", vars.leadId.toString()] }),
  });
}

export function useDeleteTask() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      leadId: _leadId,
    }: { id: bigint; leadId: bigint }) => {
      if (!actor) throw new Error("No actor");
      return actor.deleteTask(id);
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["tasks", vars.leadId.toString()] }),
  });
}
