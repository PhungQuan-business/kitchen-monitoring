import type { StaffMember } from "../domain/staff-member";

const storageKey = "kitchen-monitoring.staff-members.v1";

function isStaffMember(value: unknown): value is StaffMember {
  if (!value || typeof value !== "object") return false;
  const staffMember = value as Partial<StaffMember>;
  return typeof staffMember.id === "string" && typeof staffMember.name === "string" &&
    (staffMember.staffId === undefined || typeof staffMember.staffId === "string");
}

export function loadStaffMembers(): StaffMember[] {
  try {
    const saved = window.localStorage.getItem(storageKey);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) && parsed.every(isStaffMember) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStaffMembers(staffMembers: StaffMember[]): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(staffMembers));
    return true;
  } catch {
    return false;
  }
}
