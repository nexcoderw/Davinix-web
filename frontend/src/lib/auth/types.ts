export interface AuthenticatedUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  coverUrl: string;
  role: string;
  emailVerified: boolean;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface ApiErrorBody {
  code: string;
  detail: string;
  fields?: Record<string, string[]>;
}
