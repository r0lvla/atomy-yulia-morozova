const ADMINS_KEY = 'config:admin_chat_ids';
const LEGACY_OWNER_KEY = 'config:owner_chat_id';

export async function getAdminChatIds(kv) {
  const raw = await kv.get(ADMINS_KEY);
  const ids = new Set();

  if (raw) {
    try {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      if (Array.isArray(parsed)) {
        parsed.forEach((id) => {
          if (id != null && String(id).trim()) ids.add(String(id).trim());
        });
      }
    } catch {
      // Fallback if stored as comma-separated string
      String(raw)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((id) => ids.add(id));
    }
  }

  const legacy = await kv.get(LEGACY_OWNER_KEY);
  if (legacy != null && String(legacy).trim()) {
    ids.add(String(legacy).trim());
  }

  return [...ids];
}

export async function addAdminChatId(kv, chatId) {
  const target = String(chatId).trim();
  const current = await getAdminChatIds(kv);
  if (!current.includes(target)) {
    current.push(target);
    await kv.set(ADMINS_KEY, JSON.stringify(current));
  }
  return current;
}

export async function isAdmin(kv, ...candidateIds) {
  const admins = await getAdminChatIds(kv);
  return candidateIds.some((id) => id != null && admins.includes(String(id).trim()));
}
