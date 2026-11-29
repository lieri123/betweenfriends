import { ApiError, apiFetch } from "@/lib/api/client";
import type { ProfileUpdate, UserProfile } from "@/lib/types/user";

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
    try {
        return await apiFetch<UserProfile>("/api/profile");
    } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
            return null;
        }
        throw error;
    }
}

export async function updateUserProfile(
    profile: ProfileUpdate
): Promise<{ success: boolean; error?: string }> {
    try {
        await apiFetch<UserProfile>("/api/profile", {
            method: "PUT",
            body: JSON.stringify(profile),
        });
        return { success: true };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to update profile.",
        };
    }
}

/** Multipart upload with a single part named `file`. Backend responds { url }. */
export async function uploadProfilePhoto(
    file: File
): Promise<{ success: boolean; url?: string; error?: string }> {
    const body = new FormData();
    body.append("file", file);

    try {
        const { url } = await apiFetch<{ url: string }>("/api/profile/photo", {
            method: "POST",
            body,
        });
        return { success: true, url };
    } catch (error) {
        return {
            success: false,
            error: error instanceof Error ? error.message : "Failed to upload photo.",
        };
    }
}
