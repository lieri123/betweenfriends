"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { useRouter } from "next/navigation";
import { getMe, logout } from "@/lib/api/auth";
import type { CurrentUser } from "@/lib/types/user";

interface AuthContextType {
    user: CurrentUser | null;
    loading: boolean;
    /** Re-asks the backend who's logged in. Call after login/register. */
    refresh: () => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<CurrentUser | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const router = useRouter();

    // Supabase pushed auth changes to us. With a Spring session there's no
    // push, so we ask GET /api/auth/me on load and after login/logout.
    const refresh = useCallback(async () => {
        try {
            setUser(await getMe());
        } catch (error) {
            console.error("Failed to read session:", error);
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        let active = true;

        getMe()
            .then((me) => {
                if (active) setUser(me);
            })
            .catch((error) => {
                console.error("Failed to read session:", error);
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const signOut = useCallback(async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Error signing out:", error);
        }
        setUser(null);
        router.replace("/auth");
    }, [router]);

    const value = useMemo(
        () => ({ user, loading, refresh, signOut }),
        [user, loading, refresh, signOut]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}

/**
 * Sends logged-out visitors to /auth. Gamblr did this in proxy.ts on the
 * server; the backend still has to reject unauthenticated API calls itself.
 */
export function useRequireAuth() {
    const auth = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!auth.loading && !auth.user) {
            const next = window.location.pathname;
            router.replace(`/auth?next=${encodeURIComponent(next)}`);
        }
    }, [auth.loading, auth.user, router]);

    return auth;
}
