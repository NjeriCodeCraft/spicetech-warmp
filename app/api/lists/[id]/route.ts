// app/api/lists/[id]/route.ts
import { NextResponse } from "next/server";
import { z } from "zod";
import {
    createRequestSupabaseClient,
    getActiveUserId,
} from "@/lib/lists-auth";

const renameListSchema = z.object({
    name: z.string().trim().min(1, "List name is required").max(100),
});

type RouteContext = { params: Promise<{ id: string }> };

/**
 * PATCH /api/lists/:id
 * Renames a list only if it belongs to the active user.
 */
export async function PATCH(request: Request, context: RouteContext) {
    const userId = await getActiveUserId();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = renameListSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json(
            { error: parsed.error.issues[0]?.message ?? "Invalid input" },
            { status: 400 }
        );
    }

    const supabase = await createRequestSupabaseClient();

    const { data, error } = await supabase
        .from("lists")
        .update({ name: parsed.data.name })
        .eq("id", id)
        .eq("user_id", userId)
        .select("id, name, created_at")
        .maybeSingle();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
        return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    return NextResponse.json(data, { status: 200 });
}

/**
 * DELETE /api/lists/:id
 * Deletes a list (and its items via DB cascade) only if owned by the active user.
 */
export async function DELETE(_request: Request, context: RouteContext) {
    const userId = await getActiveUserId();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const supabase = await createRequestSupabaseClient();

    const { data, error } = await supabase
        .from("lists")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id")
        .maybeSingle();

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
    if (!data) {
        return NextResponse.json({ error: "List not found" }, { status: 404 });
    }

    return NextResponse.json({ deleted: true }, { status: 200 });
}