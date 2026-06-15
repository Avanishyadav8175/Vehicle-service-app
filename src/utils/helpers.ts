export const formatCurrency = (amount: number): string => {
  return '₹' + amount.toLocaleString('en-IN', { maximumFractionDigits: 0 });
};

export const formatDate = (dateStr: string): string => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateShort = (dateStr: string): string => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

export const getStatusColor = (status: string): { bg: string; text: string } => {
  switch (status) {
    case 'paid': return { bg: '#DCFCE7', text: '#16A34A' };
    case 'partial': return { bg: '#FEF3C7', text: '#D97706' };
    case 'draft': return { bg: '#F1F5F9', text: '#64748B' };
    case 'sent': return { bg: '#DBEAFE', text: '#2563EB' };
    default: return { bg: '#F1F5F9', text: '#64748B' };
  }
};

export const today = (): string => {
  return new Date().toISOString().split('T')[0];
};
