# ANG Digital Agency — Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership**: Every `UserProfile`, `ProjectEnquiry`, `ChatSession`, `ChatMessage`, `ClientProject`, and `BillingRecord` document belongs to a single verified Firebase Auth UID (`ownerId == request.auth.uid` or `uid == userId`).
2. **Master Gate on Subcollections**: `/chatSessions/{sessionId}/messages/{messageId}` must verify via `get()` that the parent `/chatSessions/{sessionId}` exists and is owned by `request.auth.uid`.
3. **Zero Privilege Escalation**: Client-side writes cannot grant admin access (`admins` collection is read-only / non-writable from clients). Admin verification checks `request.auth.token.email_verified == true`. Non-admin clients have strictly read-only access to `/clientProjects` and `/billingRecords` so invoices and project progress cannot be forged.
4. **Immutable Ownership & Creation Timestamps**: `ownerId`, `uid`, `invoiceNumber`, and `createdAt` cannot be modified after creation.
5. **Terminal State Lock**: Once an enquiry reaches `status == 'archived'`, non-admin users cannot mutate it.
6. **Strict Payload Boundaries**: Every create and update runs `isValid[Entity](incoming())`, enforcing `keys().hasAll(...)`, `keys().hasOnly(...)`, enum allowlists, numeric range guards (`0..100`, `amountUsd > 0`), and `.size()` limits.
7. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Enquiry / Dashboard Read**: Anonymous user attempts `create` on `/enquiries/enq-1` or `list` on `/clientProjects` or `/billingRecords` -> `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: User with `email_verified: false` and admin email attempts `list` on `/enquiries`, `/clientProjects`, or `/billingRecords` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: User `alice` tries to create `/enquiries/enq-2` with `ownerId: "bob"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Creating a `clientProjects` / `billingRecords` / `enquiries` doc with extra ghost field `isApproved: true` -> `PERMISSION_DENIED`.
5. **Client Invoice Forgery**: Non-admin user `alice` attempts `create` or `update` on `/billingRecords/inv-1` (e.g. changing `status` to `"paid"` or lowering `amountUsd`) -> `PERMISSION_DENIED`.
6. **Owner / InvoiceNumber Reassignment on Update**: Attempting to change `ownerId` or `invoiceNumber` on update -> `PERMISSION_DENIED`.
7. **Terminal State Mutation**: User `alice` updates an `'archived'` enquiry back to `'submitted'` -> `PERMISSION_DENIED`.
8. **Cross-Tenant PII & Billing Read**: User `bob` attempts `get` on `/users/alice`, `/clientProjects/alice-proj`, or `/billingRecords/alice-inv` -> `PERMISSION_DENIED`.
9. **Blanket Collection List**: User `bob` runs unfiltered `list` on `/enquiries`, `/clientProjects`, or `/billingRecords` without `where('ownerId', '==', 'bob')` -> `PERMISSION_DENIED`.
10. **Oversized Document ID Poisoning**: Attempting `create` at `/clientProjects/` + 200-char ID -> `PERMISSION_DENIED`.
11. **Out-of-Bounds Progress / Negative Billing Amount**: Writing `progressPercent: 150` on `/clientProjects` or `amountUsd: -50` on `/billingRecords` -> `PERMISSION_DENIED`.
12. **Orphaned / Cross-Owner Chat Message**: User `bob` writes `/chatSessions/alice-session/messages/msg-1` -> `PERMISSION_DENIED`.
