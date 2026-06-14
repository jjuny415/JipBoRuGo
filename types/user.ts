export type AppMode = "guest" | "host" | "owner";

export type UserRole = "participant" | "host" | "owner";

export interface UserProfile {
  displayName: string;
  role: UserRole;
}
