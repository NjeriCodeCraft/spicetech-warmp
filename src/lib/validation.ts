const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string) {
  return UUID_PATTERN.test(value);
}

export function parseListName(value: string): { name: string } | { error: string } {
  const name = value.trim();

  if (!name) {
    return { error: "List name is required." };
  }

  if (name.length > 80) {
    return { error: "List name must be 80 characters or fewer." };
  }

  return { name };
}

export function parseItemText(value: string): { text: string } | { error: string } {
  const text = value.trim();

  if (!text) {
    return { error: "Item text is required." };
  }

  if (text.length > 280) {
    return { error: "Item text must be 280 characters or fewer." };
  }

  return { text };
}
