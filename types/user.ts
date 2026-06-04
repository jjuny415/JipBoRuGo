export type UserRole = "host" | "participant";

export interface UserProfile {
  displayName: string;
  role: UserRole;
}
