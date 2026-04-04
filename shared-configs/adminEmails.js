/**
 * Hardcoded list of admin email addresses.
 * Users who sign in with these emails are automatically granted admin role.
 * No database entry needed — the check is done client-side before any DB query.
 *
 * To add a new admin: just add their email to this array.
 */
export const ADMIN_EMAILS = [
  'admin@chhitomitho.com',
  // Add more admin emails below:
  // 'owner@yourcompany.com',
];
