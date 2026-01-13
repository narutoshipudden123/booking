export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 8;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const truncateText = (text, length) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

export const getInitials = (fullName) => {
  if (!fullName) return 'U';
  return fullName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();
};

export const calculateDiscount = (originalPrice, discountedPrice) => {
  return (((originalPrice - discountedPrice) / originalPrice) * 100).toFixed(0);
};

export const getStatusColor = (status) => {
  const colors = {
    pending: '#FFA500',
    processing: '#4169E1',
    shipped: '#20B2AA',
    completed: '#28A745',
    cancelled: '#DC3545',
  };
  return colors[status] || '#6C757D';
};

export const getRoleLabel = (role) => {
  const labels = {
    teacher: 'Teacher',
    student: 'Student',
    book_enthusiast: 'Book Enthusiast',
  };
  return labels[role] || role;
};
