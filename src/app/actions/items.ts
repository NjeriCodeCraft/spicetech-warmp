"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import type { ActionResult } from "@/lib/types";
import { isUuid, parseItemText } from "@/lib/validation";

type Session = Awaited<ReturnType<typeof requireUser>>;

type OwnedItem =
  | { error: string }
  | { supabase: Session["supabase"]; item: { id: string; list_id: string } };

function refreshItemPaths(listId: string) {
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/lists/${listId}`);
}

async function ownedItem(itemId: string): Promise<OwnedItem> {
  if (!isUuid(itemId)) {
    return { error: "Item not found." };
  }

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("items")
    .select("id, list_id")
    .eq("id", itemId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !data) {
    return { error: "Item not found." };
  }

  return { supabase, item: data as { id: string; list_id: string } };
}

export async function addItem(listId: string, text: string): Promise<ActionResult> {
  if (!isUuid(listId)) {
    return { error: "List not found." };
  }

  const parsed = parseItemText(text);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const { supabase, user } = await requireUser();
  const { data: list, error: listError } = await supabase
    .from("lists")
    .select("id")
    .eq("id", listId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (listError || !list) {
    return { error: "List not found." };
  }

  const { error } = await supabase.from("items").insert({
    list_id: listId,
    user_id: user.id,
    text: parsed.text,
  });

  if (error) {
    return { error: "Could not add that item. Please try again." };
  }

  refreshItemPaths(listId);
  return { error: null };
}

export async function updateItemText(
  itemId: string,
  text: string,
): Promise<ActionResult> {
  const parsed = parseItemText(text);
  if ("error" in parsed) {
    return { error: parsed.error };
  }

  const owned = await ownedItem(itemId);
  if ("error" in owned) {
    return { error: owned.error };
  }

  const { data, error } = await owned.supabase
    .from("items")
    .update({ text: parsed.text })
    .eq("id", itemId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not update that item." };
  }

  refreshItemPaths(owned.item.list_id);
  return { error: null };
}

export async function toggleItem(
  itemId: string,
  done: boolean,
): Promise<ActionResult> {
  const owned = await ownedItem(itemId);
  if ("error" in owned) {
    return { error: owned.error };
  }

  const { data, error } = await owned.supabase
    .from("items")
    .update({ done })
    .eq("id", itemId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not update that item." };
  }

  refreshItemPaths(owned.item.list_id);
  return { error: null };
}

export async function deleteItem(itemId: string): Promise<ActionResult> {
  const owned = await ownedItem(itemId);
  if ("error" in owned) {
    return { error: owned.error };
  }

  const { data, error } = await owned.supabase
    .from("items")
    .delete()
    .eq("id", itemId)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { error: "Could not delete that item." };
  }

  refreshItemPaths(owned.item.list_id);
  return { error: null };
}
