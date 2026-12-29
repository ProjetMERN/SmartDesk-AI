export const SLA_HOURS = {

  critical: 2,

  high: 8,

  normal: 24,

  low: 72
};

export const calculateDueDate = (
  priority,
  createdAt = new Date()
) => {

  const hours = SLA_HOURS[priority] ?? 24;

  return new Date(
    new Date(createdAt).getTime() +
    hours * 60 * 60 * 1000
  );
};

export const getSlaState = (
  ticket,
  now = new Date()
) => {

  if (!ticket.dueDate) {
    return "unknown";
  }

  const finished = [
    "resolved",
    "closed"
  ].includes(ticket.status);

  if (finished && !ticket.resolvedAt) {
    return "unknown";
  }

  const reference = finished
    ? new Date(ticket.resolvedAt)
    : new Date(now);

  const difference =
    new Date(ticket.dueDate) - reference;

  if (difference < 0) {
    return "overdue";
  }

  if (finished) {
    return "met";
  }

  if (difference <= 60 * 60 * 1000) {
    return "warning";
  }

  return "on_track";
};