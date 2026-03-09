import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Lead {
    id: bigint;
    pax: bigint;
    status: Status;
    destination: string;
    assignedTo: string;
    name: string;
    createdAt: Time;
    infantCount: bigint;
    email: string;
    travelDate: Time;
    category: Category;
    phone: string;
    budget: bigint;
    childCount: bigint;
}
export type Time = bigint;
export interface Reminder {
    id: bigint;
    isDone: boolean;
    reminderDate: Time;
    leadId: bigint;
    message: string;
}
export interface Task {
    id: bigint;
    title: string;
    createdAt: Time;
    isDone: boolean;
    leadId: bigint;
}
export interface UserProfile {
    username: string;
    role: string;
}
export interface Note {
    id: bigint;
    content: string;
    createdAt: Time;
    createdBy: string;
    leadId: bigint;
}
export enum Category {
    hotel = "hotel",
    flight = "flight",
    package_ = "package",
    visa = "visa"
}
export enum Status {
    itineraryShared = "itineraryShared",
    cold = "cold",
    confirmed = "confirmed",
    interested = "interested",
    travelLater = "travelLater"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addNote(leadId: bigint, content: string, createdBy: string): Promise<bigint>;
    addReminder(leadId: bigint, message: string, reminderDate: Time): Promise<bigint>;
    addTask(leadId: bigint, title: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    assignLead(leadId: bigint, username: string): Promise<void>;
    createLead(name: string, email: string, phone: string, travelDate: Time, destination: string, budget: bigint, pax: bigint, childCount: bigint, infantCount: bigint, category: Category, status: Status, assignedTo: string): Promise<bigint>;
    deleteLead(id: bigint): Promise<void>;
    deleteNote(id: bigint): Promise<void>;
    deleteReminder(reminderId: bigint): Promise<void>;
    deleteTask(taskId: bigint): Promise<void>;
    getAllLeads(): Promise<Array<Lead>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getLead(id: bigint): Promise<Lead>;
    getMyLeads(): Promise<Array<Lead>>;
    getNotes(leadId: bigint): Promise<Array<Note>>;
    getReminders(leadId: bigint): Promise<Array<Reminder>>;
    getTasks(leadId: bigint): Promise<Array<Task>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markReminderDone(reminderId: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleTask(taskId: bigint): Promise<void>;
    updateLead(id: bigint, name: string, email: string, phone: string, travelDate: Time, destination: string, budget: bigint, pax: bigint, childCount: bigint, infantCount: bigint, category: Category, status: Status, assignedTo: string): Promise<void>;
}
