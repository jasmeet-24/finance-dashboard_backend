export function canCreateTransaction(user) {
  return user?.role === 'admin';
}

export function canEditTransaction(user) {
  return user?.role === 'admin';
}

export function canDeleteTransaction(user) {
  return user?.role === 'admin';
}

export function canManageUsers(user) {
  return user?.role === 'admin';
}

export function canViewDashboard(user) {
  return ['analyst', 'admin'].includes(user?.role);
}

export function isAdmin(user) {
  return user?.role === 'admin';
}
