// The one place that talks HTTP to the Spring Boot backend. Every other file
// in lib/api calls apiFetch, so if you change how auth works you change it here.

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = "ApiError";
    }
}

function readCookie(name: string): string | null {
    if (typeof document === "undefined") return null;
    const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
    return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Pulls a readable message out of an error response. Handles Spring's
 * ProblemDetail ({ detail }), the default error body ({ message }), and plain text.
 */
async function errorMessage(res: Response): Promise<string> {
    const text = await res.text();
    try {
        const body = JSON.parse(text);
        return body.detail ?? body.message ?? body.error ?? `Request failed (${res.status})`;
    } catch {
        return text || `Request failed (${res.status})`;
    }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);

    if (init.body && !(init.body instanceof FormData) && !(init.body instanceof URLSearchParams)) {
        headers.set("Content-Type", "application/json");
    }

    // If you keep Spring Security's CSRF protection on and use
    // CookieCsrfTokenRepository, it sets an XSRF-TOKEN cookie and expects it
    // echoed back in this header. If CSRF is disabled this does nothing.
    const csrf = readCookie("XSRF-TOKEN");
    if (csrf) headers.set("X-XSRF-TOKEN", csrf);

    const res = await fetch(path, {
        ...init,
        headers,
        // Send the session cookie (JSESSIONID by default) with every request.
        credentials: "include",
    });

    if (!res.ok) {
        throw new ApiError(res.status, await errorMessage(res));
    }

    if (res.status === 204 || res.headers.get("Content-Length") === "0") {
        return undefined as T;
    }

    const type = res.headers.get("Content-Type") ?? "";
    return (type.includes("application/json") ? res.json() : res.text()) as Promise<T>;
}
