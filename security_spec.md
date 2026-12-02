# Security Specification — American Pie Barber

## 1. Data Invariants
1. **Atomic Slot Exclusivity**: An `appointments/{appointmentId}` creation MUST co-occur in the same atomic transaction/batch with `occupiedSlots/{slotId}`, and `occupiedSlots/{slotId}` MUST NOT already exist or be in `blockedSlots/{slotId}`.
2. **PII Isolation**: `appointments` contains `customerName` and `customerPhone` and MUST NEVER be readable (`get` or `list`) by unauthenticated clients or non-admin users. Public real-time availability uses `occupiedSlots` and `blockedSlots` which contain zero PII.
3. **Promo Uniqueness Without PII Exposure**: First-cut discount tracking uses `customerPromoUsage/{phoneHash}` (SHA-256 digest). Listing `customerPromoUsage` is forbidden (`allow list: if false;`), and creating a promo-discounted appointment requires atomically reserving `customerPromoUsage/{phoneHash}`.
4. **Admin RBAC**: Only authenticated users with verified email matching the bootstrapped admin (`moisesmoab1@gmail.com`) or listed in `/admins/{uid}` can read appointments, change booking status, cancel/free slots, block slots, or modify barbershop settings.
5. **Server Timestamps & Strict Keys**: Every write enforces `hasOnly(...)` field allowlists, string length boundaries, regex format checks, and `request.time` for `createdAt`/`updatedAt`.

## 2. "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated PII Read**: Unauthenticated client calls `getDocs(collection(db, 'appointments'))` -> `PERMISSION_DENIED`.
2. **Double Booking Overwrite**: Client attempts to create `appointments/A2` targeting an already-occupied `slotId` (`occupiedSlots/2026-12-03_09-00` exists) -> `PERMISSION_DENIED`.
3. **Orphan Appointment (Skipping Slot Lock)**: Client creates `appointments/A3` without creating `occupiedSlots/{slotId}` in the same transaction -> `PERMISSION_DENIED`.
4. **Booking a Blocked Slot**: Client attempts to book a `slotId` that exists in `blockedSlots` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection**: Client creates `appointments/A4` with extra key `isAdmin: true` or `discountOverride: 100` -> `PERMISSION_DENIED`.
6. **Status Tampering on Create**: Client creates `appointments/A5` with `status: 'completed'` instead of `'pending'` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Client creates `appointments/A6` with client-forged `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
8. **ID Poisoning / Resource Exhaustion**: Client attempts to write a 2KB document ID or 5KB `customerName` -> `PERMISSION_DENIED`.
9. **Promo Double-Dip**: Client creates a second promo-applied appointment with the same `phoneHash` when `customerPromoUsage/{phoneHash}` already exists -> `PERMISSION_DENIED`.
10. **Promo Enumeration Scraping**: Client calls `list` on `customerPromoUsage` -> `PERMISSION_DENIED`.
11. **Unverified Admin Email Spoof**: User signs in with unverified token (`email_verified == false`) and tries to read `appointments` or edit `settings/barbershop` -> `PERMISSION_DENIED`.
12. **Customer Self-Escalation**: Non-admin user tries to write to `/admins/{uid}` or `/settings/barbershop` -> `PERMISSION_DENIED`.
