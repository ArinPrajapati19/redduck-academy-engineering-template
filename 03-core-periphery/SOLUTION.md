# Solution

## Language

language: "typescript"

## What was the problem

In the original design, the `UserStore` held `UserRecord` objects containing `passwordHash` and exposed a lookup method that returned the entire `UserRecord`—including `passwordHash`. The report feature then called that lookup to build its rows, so every row returned by the report leaked `passwordHash` outside the store. Any caller of the lookup or the report obtained password hashes without needing to attack the store.

## The split

- **Core (`UserStore`)**: Holds `private users: Record<string, UserRecord>` (including `passwordHash` and `role`). It exposes only a narrow interface:
  - `verify(username, password): boolean` — checks the password hash internally and returns only a boolean.
  - `getPublicProfile(username): PublicProfile | undefined` — projects only `{ username, role }`, never `passwordHash`.
  - `listUsernames(): string[]` — returns only the keys needed to enumerate users.
- **Periphery (`buildUserReport(store)`)**: Lives outside `UserStore` and builds the user report solely by calling `store.listUsernames()` and `store.getPublicProfile(username)`. It has no access to `users` or `passwordHash`.

## Removal versus guarding

This split **removes** the path to `passwordHash` rather than guarding it. No method on `UserStore` returns a `UserRecord` or a `passwordHash` at all—even if a caller is trusted or an authorization check were forgotten, there is no code path that can hand out a hash. Removing the vector by construction is stronger than guarding it because a guard can be bypassed or forgotten in future refactors, whereas a non-existent path cannot leak.
