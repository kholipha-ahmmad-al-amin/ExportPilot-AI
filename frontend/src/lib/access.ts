const ROUTE_ROLES: Record<string, string[]> = {
  '/app': ['factory_owner'], '/dealroom': ['factory_owner','licensed_exporter'], '/intelligence': ['factory_owner','licensed_exporter','compliance_auditor'], '/nexus': ['factory_owner','licensed_exporter','compliance_auditor'],
  '/buyers': ['producer','new_exporter','licensed_exporter','factory_owner','verified_buyer','compliance_auditor'], '/catalog': ['producer','new_exporter','licensed_exporter','factory_owner','verified_buyer','compliance_auditor'],
  '/data': ['producer','new_exporter','licensed_exporter','factory_owner','compliance_auditor'], '/security': ['producer','new_exporter','licensed_exporter','factory_owner','compliance_auditor'],
  '/audit': ['factory_owner', 'verified_buyer', 'compliance_auditor'],
  '/architecture': ['producer','new_exporter','licensed_exporter','factory_owner','verified_buyer','compliance_auditor'], '/floor': ['producer','licensed_exporter','factory_owner','compliance_auditor'], '/growth': ['producer','new_exporter','licensed_exporter','factory_owner','compliance_auditor'], '/admin': [],
  '/ecosystem': ['producer', 'new_exporter', 'licensed_exporter', 'factory_owner', 'verified_buyer', 'compliance_auditor', 'admin'],
  '/profile': ['producer', 'new_exporter', 'licensed_exporter', 'factory_owner', 'verified_buyer', 'compliance_auditor', 'admin'],
};

export const roleHome = (role: string) => role === 'admin' ? '/admin' : role === 'verified_buyer' ? '/buyers' : role === 'compliance_auditor' ? '/audit' : role === 'factory_owner' ? '/app' : (role === 'producer' || role === 'new_exporter' || role === 'licensed_exporter') ? '/ecosystem' : '/';

export function loginDestination(requested: string | null | undefined, role: string): string {
  if (!requested || !requested.startsWith('/') || requested.startsWith('//') || /[\\\u0000-\u0020]/.test(requested)) return roleHome(role);
  try {
    const parsed = new URL(requested, 'https://workspace.invalid');
    if (parsed.origin !== 'https://workspace.invalid') return roleHome(role);
    const path = parsed.pathname.replace(/\/+$/, '') || '/';
    if (path === '/login' || path === '/register') return roleHome(role);
    if (path === '/dashboard') return `${roleHome(role)}${parsed.search}${parsed.hash}`;
    const restricted = Object.keys(ROUTE_ROLES).find((route) => path === route || path.startsWith(`${route}/`));
    return !restricted || role === 'admin' || ROUTE_ROLES[restricted].includes(role) ? `${parsed.pathname}${parsed.search}${parsed.hash}` : roleHome(role);
  } catch { return roleHome(role); }
}

export const PROTECTED_ROUTES = Object.keys(ROUTE_ROLES);
export function loginPath(destination: string): string {
  return `/login?from=${encodeURIComponent(destination)}`;
}
export function protectedLink(user: unknown, destination: string): string {
  return user ? destination : loginPath(destination);
}
