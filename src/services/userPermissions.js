export const PROFILES = [
  { name: 'Admin', label: 'Administrador', description: 'Acceso completo a la plataforma escolar', permissions: ['*'] },
  { name: 'Teacher', label: 'Docente', description: 'Gestiona sus grupos, asistencias y calificaciones', permissions: ['dashboard.read', 'students.read', 'groups.read', 'subjects.read', 'grades.manage', 'attendance.manage', 'reports.read'] },
  { name: 'Student', label: 'Alumno', description: 'Consulta su expediente y resultados', permissions: ['dashboard.read', 'grades.own', 'attendance.own', 'reports.own'] },
  { name: 'Staff', label: 'Control escolar', description: 'Administra expedientes y operación escolar', permissions: ['dashboard.read', 'students.manage', 'teachers.read', 'groups.manage', 'subjects.manage', 'attendance.read', 'grades.read', 'reports.read'] },
];
export function getProfileMeta(profileName) {
  return PROFILES.find((profile) => profile.name === profileName) ?? PROFILES[0];
}
export function hasPermission(profileName, permission) {
  const profile = getProfileMeta(profileName);
  return profile.permissions.includes('*') || profile.permissions.includes(permission);
}
export function getTableAccess(profileName, tableName) {
  const entity = tableName.replace('_c', '');
  if (profileName === 'Admin') return 'Full';
  if (profileName === 'Student') return ['grades', 'attendance'].includes(entity) ? 'Read' : 'Inaccessible';
  if (profileName === 'Teacher') return ['students', 'groups', 'subjects', 'grades', 'attendance'].includes(entity) ? 'Read,Create,Update' : 'Read';
  if (profileName === 'Staff') return ['students', 'groups', 'subjects'].includes(entity) ? 'Full' : 'Read';
  return 'Inaccessible';
}
export function getFieldAccess(profileName, tableName, fieldName) {
  if (profileName === 'Student' && ['status_c', 'notes_c', 'group_c'].includes(fieldName)) return 'Read';
  return getTableAccess(profileName, tableName) === 'Inaccessible' ? 'Inaccessible' : 'Full';
}
