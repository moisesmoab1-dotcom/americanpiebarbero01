/**
 * Security Rules Verification Suite (Dirty Dozen Payloads)
 * Reference test definitions for Firestore Security Rules in firestore.rules.
 */
export const dirtyDozenSecurityCases = [
  { id: 1, name: 'Unauthenticated PII Read on /appointments', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Double Booking Overwrite on occupiedSlots', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Orphan Appointment without occupiedSlots write', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Booking a manually blocked slot', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow field injection in Appointment payload', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Status tampering (creating appointment as completed)', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Client timestamp forgery (createdAt != request.time)', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Document ID poisoning (>128 chars or invalid chars)', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Double claiming first-cut promo with same phoneHash', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Listing /customerPromoUsage collection', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Admin access with email_verified == false', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Non-admin write to /admins or /settings', expected: 'PERMISSION_DENIED' },
] as const;
