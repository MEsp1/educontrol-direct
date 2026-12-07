export const APP_CONFIG = {
  name: 'EduControl',
  description: 'Gestión escolar clara, conectada y accesible.',
  defaultTheme: 'light',
  defaultLoginRoute: '/admin/login',
  defaultSignupRoute: '/signup',
  redirectAfterAuth: '/',
};
export const AUTH_PROFILES = [
  { key: 'admin', name: 'Administrador', description: 'Control total de la institución', redirectAfterAuth: '/' },
  { key: 'teacher', name: 'Docente', description: 'Grupos, asistencia y calificaciones', redirectAfterAuth: '/' },
  { key: 'student', name: 'Alumno', description: 'Consulta de avance académico', redirectAfterAuth: '/' },
  { key: 'staff', name: 'Control escolar', description: 'Expedientes y operación académica', redirectAfterAuth: '/' },
];
export const GENERIC_AUTH = {
  enabled: true,
  allowSignup: false,
  requireEmailVerification: false,
};
