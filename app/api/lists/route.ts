// app/api/lists/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import {
    createRequestSupabaseClient,
    getActiveUserId,
} from "@/lib/lists-auth";

const createListSchema = z.object({
    name: z.string().trim().min(1, "List name is required").max(100),
});

/**
 * GET /api/lists
 * Returns all lists owned by the current user along with how many items are still open.
 */
export async function GET() {
    const userId = await getActiveUserId();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createRequestSupabaseClient();

    // Fetch user's lists and nested item completion flags so we can compute open_count.
    const { data, error } = await supabase
        .from("lists")
        .select("id, name, created_at, items(is_done)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const lists = (data ?? []).map((row) => {
        const items = Array.isArray(row.items) ? row.items : [];
        const openCount = items.filter((item) => item.is_done === false).length;
        return {
            id: row.id,
            name: row.name,
            created_at: row.created_at,
            open_count: openCount,
        };
    });

    return NextResponse.json(lists, { status: 200 });
}

/**
 * POST /api/lists
 * Creates a new list owned by the current user.
 */
export async function POST(request: Request) {
    const userId = await getActiveUserId();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const parsed = createListSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid input" },
            { status: 400 }
        );
    }

    const supabase = await createRequestSupabaseClient();

    const { data, error } = await supabase
        .from("lists")
        .insert({ name: parsed.data.name, user_id: userId })
        .select("id, name, created_at")
        .single();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
        { ...data, open_count: 0 },
        { status: 201 }
    );
}