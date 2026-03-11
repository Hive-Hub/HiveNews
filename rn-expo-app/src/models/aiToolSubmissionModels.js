function toMillis(value, fallback = Date.now()) {
  if (!value) return fallback;
  if (typeof value?.toMillis === 'function') return value.toMillis();

  const num = Number(value);
  if (Number.isFinite(num)) return num;

  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? fallback : parsed;
}

export function aiToolSubmissionFromMap(id, data = {}) {
  return {
    id,
    name: data.name || '',
    description: data.description || '',
    url: data.url || '',
    iconUrl: data.iconUrl || '',
    category: data.category || 'General',
    submittedByUserId: data.submittedByUserId || '',
    submittedByEmail: data.submittedByEmail || '',
    submittedByName: data.submittedByName || 'Student',
    status: data.status || 'pending',
    reviewNote: data.reviewNote || '',
    reviewedBy: data.reviewedBy || '',
    reviewedAt: toMillis(data.reviewedAt, null),
    createdAt: toMillis(data.createdAt)
  };
}

export function aiToolSubmissionToMap(item = {}) {
  return {
    name: item.name || '',
    description: item.description || '',
    url: item.url || '',
    iconUrl: item.iconUrl || '',
    category: item.category || 'General',
    submittedByUserId: item.submittedByUserId || '',
    submittedByEmail: item.submittedByEmail || '',
    submittedByName: item.submittedByName || 'Student',
    status: item.status || 'pending',
    reviewNote: item.reviewNote || '',
    reviewedBy: item.reviewedBy || '',
    reviewedAt: item.reviewedAt || null,
    createdAt: item.createdAt || Date.now(),
    updatedAt: item.updatedAt || Date.now()
  };
}
