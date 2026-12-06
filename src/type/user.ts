// Shape of a user returned by GET /api/admin/users.
// The backend (better-auth) may use either `id` or `_id`, so both are
// optional here and the UI falls back between them.
export interface IUser {
  id?: string;
  _id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  isBlocked?: boolean;
  emailVerified?: boolean;
  subscriptionPlan?: string;
  createdAt?: string;
  updatedAt?: string;
}
