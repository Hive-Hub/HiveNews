function toMillis(value) {
  if (!value) return Date.now();
  if (typeof value?.toMillis === 'function') return value.toMillis();

  const num = Number(value);
  if (Number.isFinite(num)) return num;

  const parsed = Date.parse(String(value));
  return Number.isNaN(parsed) ? Date.now() : parsed;
}

export function feedbackTicketFromMap(id, data = {}) {
  const timestampMs = toMillis(data.timestamp);

  return {
    id,
    userId: data.userId || '',
    userEmail: data.userEmail || '',
    subject: data.subject || '',
    message: data.message || '',
    timestamp: timestampMs,
    status: data.status || 'pending'
  };
}

export function feedbackTicketToMap(ticket = {}) {
  return {
    userId: ticket.userId || '',
    userEmail: ticket.userEmail || '',
    subject: ticket.subject || '',
    message: ticket.message || '',
    timestamp: ticket.timestamp || Date.now(),
    status: ticket.status || 'pending'
  };
}
