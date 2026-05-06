# Security Specification - Bodwé Expense Tracker

## 1. Data Invariants
- A transaction must have a valid `userId` matching the authenticated user.
- Amounts must be positive numbers.
- Types must be either 'income' or 'expense'.
- Users can only read/write their own profiles and transactions.
- Categories can be global (null userId) or user-specific.

## 2. The Dirty Dozen Payloads (Rejection Targets)
1. **Identity Spoofing**: Attempt to create a transaction with `userId: "attacker_uid"`.
2. **Amount Poisoning**: Set `amount: -500` (Negative values).
3. **Type Injection**: Set `type: "refund"` (Invalid enum).
4. **Giant Payload**: Note field exceeding 5000 characters.
5. **Foreign Category**: Using a `categoryId` that belongs to another user (Requires logic check).
6. **Immutable Tampering**: Change `createdAt` on update.
7. **Cross-User Query**: List transactions without filter `where('userId', '==', uid)`.
8. **Profile Leak**: Read another user's profile document.
9. **Admin Escalation**: Attempt to set `role: "admin"` in user profile.
10. **ID Poisoning**: Document ID with 2KB junk characters.
11. **Shadow Field**: Include `isVerified: true` in transaction.
12. **Future Date**: Set `date` to 100 years in the future (Optional, but good practice).

## 3. Test Cases (Summary)
- `create` on `/transactions` fails if `incoming().userId != request.auth.uid`.
- `update` on `/users/{userId}` fails if user attempts to change `email`.
- `delete` on `/transactions` fails if user is not the owner.
- `list` on `/transactions` fails unless `resource.data.userId == request.auth.uid`.
