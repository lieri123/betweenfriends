import { ApiError, apiFetch } from "@/lib/api/client";
import type { CurrentUser } from "@/lib/types/user";

/** Returns the logged-in user, or null if there's no valid session (401). */
export async function getMe(): Promise<CurrentUser | null> {
    try {
        return await apiFetch<CurrentUser>("/api/auth/me");
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            return null;
        }
        throw error;
    }
}

/**
 * Sent form-encoded with fields named `username` and `password`, which is
 * what Spring Security's formLogin() reads by default.
 */
export async function login(username: string, password: string): Promise<void> {
    await apiFetch<void>("/api/auth/login", {
        method: "POST",
        body: new URLSearchParams({ username, password }),
    });
}

export async function register(input: {
    username: string;
    fullName: string;
    password: string;
}): Promise<CurrentUser> {
    return apiFetch<CurrentUser>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(input),
    });
}

export async function logout(): Promise<void> {
    await apiFetch<void>("/api/auth/logout", { method: "POST" });
}
