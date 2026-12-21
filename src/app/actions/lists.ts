"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import { isUuid, parseListName } from "@/lib/validation";

function refreshListPaths(listId?: string) {
  revalidatePath("/dashboard");
  if (listId) {
    revalidatePath(`/dashboard/lists/${listId}`);
  }
}

export async function createList(name: string): Promise<ActionResult> {
  const parsed = parseListName(name);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("lists").insert({
    name: parsed.name,
    user_id: user.id,
  });

  if (error) {
    return { error: "Could not create the list. Please try again." };
  }

  refreshListPaths();
  return { error: null };
}

export async function renameList(
  listId: string,
  name: string,
): Promise<ActionResult> {
  if (!isUuid(listId)) {
    return { error: "List not found." };
  }

  const parsed = parseListName(name);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("lists")
    .update({ name: parsed.name })
    .eq("id", listId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not rename that list." };
  }

  refreshListPaths(listId);
  return { error: null };
}

export async function deleteList(listId: string): Promise<ActionResult> {
  if (!isUuid(listId)) {
    return { error: "List not found." };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("lists")
    .delete()
    .eq("id", listId)
    .eq("user_id", user.id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not delete that list." };
  }

  refreshListPaths(listId);
  return { error: null };
}
