// lib/lists-auth.ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export interface TodoListDTO {
    id: string;
    name: string;
    open_count: number;
    created_at: string;
}

/**
 * Returns a Supabase server client bound to the caller's cookies so
 * Postgres Row Level Security (RLS) policies remain active.
 */
export async function createRequestSupabaseClient() {
    const cookieStore = await cookies();

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch {
                        // Safe no-op in read-only contexts (e.g., Server Components).
                    }
                },
            },
        }
    );
}

/**
 * Resolves the authenticated user ID from the active Supabase session cookie.
 * Returns null when unauthenticated so API routes fail closed with 401.
 */
export async function getActiveUserId(): Promise<string | null> {
    const supabase = await createRequestSupabaseClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    return user?.id ?? null;
}