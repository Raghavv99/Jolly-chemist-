# Jolly Chemist — Security Specification (Phase 0)

## 1. Data Invariants
1. **Public Read Transparency / Restricted Write**: Public visitors (no login required) may read approved pharmacy disclosure records (`pharmacyConfig`, `pharmacistProfile`, `licenceRecord`, `inventoryMeta`, `medicines`, and `branches` where `isPublic == true`). Every mutation requires a verified administrator (`request.auth.token.email_verified == true` and matching bootstrapped admin email or `/admins/{uid}` document).
2. **Audit Log Immutability**: Every `/stockUpdateLogs/{logId}` entry binds `adminUid == request.auth.uid` and `createdAt == request.time`. Once created, stock logs cannot be updated or deleted by anyone via client SDK.
3. **PII Isolation**: Customer submissions in `/contactInquiries/{inquiryId}` allow public `create` with `status == 'new'` and `createdAt == request.time`, while `get`, `list`, `update`, and `delete` are strictly restricted to verified admins.
4. **No Self-Assigned Admin Roles**: Clients cannot create or modify their own `/admins/{uid}` document to gain privileges.
5. **Strict Keys & Size Boundaries**: Every write validates required/allowed keys, exact field types, string lengths, bounded array sizes, and regex-safe document IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars).

## 2. The "Dirty Dozen" Rejected Payloads
1. **Unauthenticated Medicine Creation**: `POST /medicines/med1` with `{ brandName: "Test", ... }` and `auth == null` -> `PERMISSION_DENIED`.
2. **Email Spoofing Attack**: `PUT /pharmacyConfig/primary` with `email: "raghvendrasingh9389@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
3. **Self-Role Escalation**: `SET /admins/{myUid}` with `{ email: "attacker@example.com", role: "owner", createdAt: request.time }` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection on Medicine Create**: `SET /medicines/med1` with valid fields plus `isVerifiedStoreStock: true` -> `PERMISSION_DENIED`.
5. **Invalid Availability Enum**: `SET /medicines/med1` with `availability: "prescribed_online"` -> `PERMISSION_DENIED`.
6. **Client Timestamp Tampering**: `SET /stockUpdateLogs/log1` with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
7. **Audit Log Forgery**: `SET /stockUpdateLogs/log1` with `adminUid: "another_admin_uid"` -> `PERMISSION_DENIED`.
8. **Audit Log Tampering / Deletion**: `UPDATE` or `DELETE /stockUpdateLogs/log1` even by admin -> `PERMISSION_DENIED`.
9. **Public Read of Customer Inquiries (PII Leak)**: `GET /contactInquiries/inq1` or `LIST /contactInquiries` by anonymous or non-admin user -> `PERMISSION_DENIED`.
10. **Pre-Approved Inquiry Injection**: `CREATE /contactInquiries/inq1` with `status: "reviewed"` -> `PERMISSION_DENIED`.
11. **Private Branch Scraping**: `LIST /branches` without `where('isPublic', '==', true)` by anonymous user -> `PERMISSION_DENIED`.
12. **Resource Poisoning via Oversized ID / String**: `SET /medicines/<200-char-id>` or `genericName` > 200 chars -> `PERMISSION_DENIED`.
