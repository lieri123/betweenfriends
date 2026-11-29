// Field names are camelCase because that's what Jackson (Spring Boot's JSON
// library) produces from Java fields by default.

/** The minimal "who is this" shape returned by GET /api/auth/me. */
export interface CurrentUser {
    id: number;
    username: string;
    fullName: string;
}

export interface UserProfile {
    id: number;
    username: string;
    fullName: string;
    bio: string | null;
    avatarUrl: string | null;
    createdAt: string;
}

export type ProfileUpdate = Pick<UserProfile, "username" | "fullName" | "bio" | "avatarUrl">;
