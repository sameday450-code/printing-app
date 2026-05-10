export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(timeStr) {
  return timeStr || '';
}

export function getStatusColor(status) {
  const map = {
    PENDING: 'status-pending',
    CONFIRMED: 'status-confirmed',
    IN_PROGRESS: 'status-in_progress',
    COMPLETED: 'status-completed',
    CANCELLED: 'status-cancelled',
  };
  return map[status] || '';
}

export function getStatusLabel(status) {
  const map = {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  };
  return map[status] || status;
}

export function getApiError(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.data?.errors) {
    return error.response.data.errors.map((e) => e.message).join(', ');
  }
  if (error.message) return error.message;
  return 'Something went wrong';
}
