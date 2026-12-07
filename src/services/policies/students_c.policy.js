function isAdmin(user) {
  return user?.profile?.name === 'Admin' || user?.accounts?.[0]?.profile?.name === 'Admin';
}
export function select(record, user) {
  return Boolean(user);
}
export function insert(record, user) {
  return isAdmin(user) || ['Teacher', 'Staff'].includes(user?.profile?.name);
}
export function update(record, user) {
  return isAdmin(user) || ['Teacher', 'Staff'].includes(user?.profile?.name);
}
export function remove(record, user) {
  return isAdmin(user) || user?.profile?.name === 'Staff';
}
