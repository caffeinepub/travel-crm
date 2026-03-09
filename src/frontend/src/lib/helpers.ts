import { Category, Status } from "../backend.d";

export function formatDate(ts: bigint): string {
  const ms = Number(ts);
  if (!ms) return "—";
  return new Date(ms).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(ts: bigint): string {
  const ms = Number(ts);
  if (!ms) return "—";
  return new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function dateToTimestamp(dateStr: string): bigint {
  if (!dateStr) return BigInt(0);
  return BigInt(new Date(dateStr).getTime());
}

export function timestampToDateInput(ts: bigint): string {
  const ms = Number(ts);
  if (!ms) return "";
  const d = new Date(ms);
  return d.toISOString().split("T")[0];
}

export function timestampToDateTimeInput(ts: bigint): string {
  const ms = Number(ts);
  if (!ms) return "";
  const d = new Date(ms);
  // Format: YYYY-MM-DDTHH:mm
  return d.toISOString().slice(0, 16);
}

export function statusLabel(s: Status): string {
  const map: Record<Status, string> = {
    [Status.cold]: "Cold",
    [Status.interested]: "Interested",
    [Status.travelLater]: "Travel Later",
    [Status.itineraryShared]: "Itinerary Shared",
    [Status.confirmed]: "Confirmed",
  };
  return map[s] ?? s;
}

export function statusClass(s: Status): string {
  const map: Record<Status, string> = {
    [Status.cold]: "status-cold",
    [Status.interested]: "status-interested",
    [Status.travelLater]: "status-travel-later",
    [Status.itineraryShared]: "status-itinerary",
    [Status.confirmed]: "status-confirmed",
  };
  return map[s] ?? "";
}

export function categoryLabel(c: Category): string {
  const map: Record<Category, string> = {
    [Category.package_]: "Package",
    [Category.flight]: "Flight",
    [Category.visa]: "Visa",
    [Category.hotel]: "Hotel",
  };
  return map[c] ?? c;
}

export function categoryClass(c: Category): string {
  const map: Record<Category, string> = {
    [Category.package_]: "cat-package",
    [Category.flight]: "cat-flight",
    [Category.visa]: "cat-visa",
    [Category.hotel]: "cat-hotel",
  };
  return map[c] ?? "";
}

export const AGENTS = ["Muskan", "Nusrat"];
