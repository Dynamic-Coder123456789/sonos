# Helios Habits — Security Specification & Threat Model

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every `UserProfile` (`/users/{userId}`), `Habit` (`/habits/{habitId}`), `DailyGoal` (`/goals/{goalId}`), and `ConsistencySnapshot` (`/checkins/{checkinId}`) belongs to a single verified `request.auth.uid`. No user may read, list, create, update, or delete another user's records.
2. **PII Isolation**: `/users/{userId}` contains `email` and `photoURL`. Blanket `isSignedIn()` reads or `allow list` queries are strictly forbidden on `/users`. Only `isOwner(userId)` may `get`, `create`, or `update` their own profile.
3. **Immutable Identity & Creation Timestamps**: `ownerId` / `uid` and `createdAt` can never be reassigned after document creation, and `createdAt`/`updatedAt` must strictly equal `request.time`.
4. **Terminal State Locking**: Once a `DailyGoal` reaches `status == 'archived'`, subsequent mutations are permanently rejected (`existing().status != 'archived'`).
5. **Bounded Payloads & Anti-Shadow Fields**: Every `create` validates exact required and allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, numeric bounds, and enum values. Every `update` invokes `isValidEntity(incoming())` plus action-scoped `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Creating a `/habits/h1` document with `request.auth == null`. -> **Expected: `PERMISSION_DENIED`**
2. **Unverified Email Write**: Creating a `/habits/h1` document where `request.auth.token.email_verified == false`. -> **Expected: `PERMISSION_DENIED`**
3. **Identity Spoofing on Create**: User `alice` tries to create `/habits/h2` with `ownerId: "bob"`. -> **Expected: `PERMISSION_DENIED`**
4. **Shadow / Ghost Field Injection**: User `alice` creates `/habits/h3` including an unexpected field `isAdmin: true`. -> **Expected: `PERMISSION_DENIED`**
5. **Path ID Poisoning**: User `alice` writes `/habits/bad$id..with*invalidChars` or >128-char ID. -> **Expected: `PERMISSION_DENIED`**
6. **Denial-of-Wallet String Exhaustion**: User `alice` submits `/habits/h4` with a 5,000-character `name` (>64). -> **Expected: `PERMISSION_DENIED`**
7. **Timestamp Forgery**: User `alice` submits `/habits/h5` with `createdAt` set to a client timestamp instead of `request.time`. -> **Expected: `PERMISSION_DENIED`**
8. **Cross-Tenant List Scraping**: User `alice` queries `collection(db, 'habits')` without `where('ownerId', '==', 'alice')`. -> **Expected: `PERMISSION_DENIED`**
9. **PII Blanket Read / List on Users**: User `alice` tries `get(/users/bob)` or `list(/users)`. -> **Expected: `PERMISSION_DENIED`**
10. **Immutable Field Reassignment on Update**: User `alice` updates `/habits/h1` trying to change `ownerId` or `createdAt`. -> **Expected: `PERMISSION_DENIED`**
11. **Value Poisoning on Update**: User `alice` updates `/goals/g1` with `currentValue: -50` or `targetValue: 0` or `status: "hacked"`. -> **Expected: `PERMISSION_DENIED`**
12. **Terminal State Violation**: User `alice` tries to update `currentValue` on `/goals/g_archived` after `status == 'archived'`. -> **Expected: `PERMISSION_DENIED`**
