/** The website login, as GET /api/extension/session reports it. */
export interface SessionUser {
  email: string;
  name: string | null;
}

export type Session = { signedIn: false } | { signedIn: true; user: SessionUser };
