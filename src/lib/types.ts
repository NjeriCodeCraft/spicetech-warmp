export type ActionResult = {
  error: string | null;
};

export type TodoList = {
  id: string;
  name: string;
  openCount: number;
};

export type TodoItem = {
  id: string;
  listId: string;
  text: string;
  done: boolean;
};
