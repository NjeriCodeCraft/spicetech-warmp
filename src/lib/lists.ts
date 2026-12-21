import { requireUser } from "@/lib/auth";
import type { TodoList } from "@/lib/types";
import { isUuid } from "@/lib/validation";

type ListRow = {
  id: string;
  name: string;
  items: { done: boolean }[] | null;
};

function openCount(items: { done: boolean }[] | null) {
  return (items ?? []).filter((item) => !item.done).length;
}

export async function getMyLists(): Promise<
  { lists: TodoList[] } | { error: string }
> {
  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("lists")
    .select("id, name, items(done)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return { error: error.message };
  }

  const lists = ((data ?? []) as ListRow[]).map((list) => ({
    id: list.id,
    name: list.name,
    openCount: openCount(list.items),
  }));

  return { lists };
}

export async function getOwnedList(listId: string): Promise<
  | { list: TodoList }
  | { error: "missing" }
  | { error: "failed"; message: string }
> {
  if (!isUuid(listId)) {
    return { error: "missing" };
  }

  const { supabase, user } = await requireUser();

  const { data, error } = await supabase
    .from("lists")
    .select("id, name, items(done)")
    .eq("id", listId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return { error: "failed", message: error.message };
  }

  if (!data) {
    return { error: "missing" };
  }

  const list = data as ListRow;

  return {
    list: {
      id: list.id,
      name: list.name,
      openCount: openCount(list.items),
    },
  };
}
