import { requireUser } from "@/lib/auth";
import type { TodoItem } from "@/lib/types";
import { isUuid } from "@/lib/validation";

type ItemRow = {
  id: string;
  list_id: string;
  text: string;
  done: boolean;
};

export async function getItemsForList(listId: string): Promise<
  | { items: TodoItem[] }
  | { error: "missing" }
  | { error: "failed"; message: string }
> {
  if (!isUuid(listId)) {
    return { error: "missing" };
  }

  const { supabase, user } = await requireUser();

  const { data: list, error: listError } = await supabase
    .from("lists")
    .select("id")
    .eq("id", listId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (listError) {
    return { error: "failed", message: listError.message };
  }

  if (!list) {
    return { error: "missing" };
  }

  const { data, error } = await supabase
    .from("items")
    .select("id, list_id, text, done")
    .eq("list_id", listId)
    .eq("user_id", user.id)
    .order("done", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    return { error: "failed", message: error.message };
  }

  const items = ((data ?? []) as ItemRow[]).map((item) => ({
    id: item.id,
    listId: item.list_id,
    text: item.text,
    done: item.done,
  }));

  return { items };
}
