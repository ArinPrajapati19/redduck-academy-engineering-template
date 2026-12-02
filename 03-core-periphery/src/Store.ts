// 03-core-periphery/src/Store.ts  —  TYPESCRIPT version.

import { SEED_USERS, type UserRecord, hash } from "./store-data.ts";

export interface PublicProfile {
  username: string;
  role: string;
}

// CORE: holds private UserRecord entries (including passwordHash) and exposes
// only a narrow, hash-free interface.
export class UserStore {
  private users: Record<string, UserRecord> = SEED_USERS;

  verify(username: string, password: string): boolean {
    const user = this.users[username];
    if (!user) return false;
    return user.passwordHash === hash(password);
  }

  getPublicProfile(username: string): PublicProfile | undefined {
    const user = this.users[username];
    if (!user) return undefined;
    return { username: user.username, role: user.role };
  }

  listUsernames(): string[] {
    return Object.keys(this.users);
  }
}

// PERIPHERY: built exclusively on top of UserStore's narrow public interface.
// Has no access to `users` or `passwordHash`.
export function buildUserReport(store: UserStore): PublicProfile[] {
  const report: PublicProfile[] = [];
  for (const username of store.listUsernames()) {
    const profile = store.getPublicProfile(username);
    if (profile) {
      report.push(profile);
    }
  }
  return report;
}
