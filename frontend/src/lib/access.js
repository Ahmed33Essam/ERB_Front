// Which pages a user may open, taken from the backend's own rules rather than from a guess.
//
// The backend decides a read in two places:
//   1. the role list on each module's GET route (authorizeRoles in src/modules/<module>/<module>.routes.js), and
//   2. the module levels in src/shared/permissions.js, where a read needs VIEW and a module on NONE refuses it.
// The role lists below were checked one role at a time against a running backend: for every page, the GET its
// screen makes first was called with each of the seven roles and the answer recorded. Where the two disagree the
// narrower one wins, so a page is only shown to someone the API would actually answer.
//
// A page is visible when the role is in its list AND the module is not on NONE for that user. modulePermissions
// overrides still apply, so an admin who switches a module off for one person hides those pages from them.

export const STAFF = ['SUPER_ADMIN', 'MANAGER', 'ACCOUNTANT', 'SALES', 'WAREHOUSE', 'VIEWER'];
const ALL_STAFF = [...STAFF, 'CONTROLLER'];
const NO_CONTROLLER = STAFF;
// Reports and expenses are the two modules whose read route already leaves some staff out.
const REPORTS_ROLES = ['SUPER_ADMIN', 'MANAGER', 'ACCOUNTANT', 'VIEWER', 'CONTROLLER'];
const EXPENSES_ROLES = ['SUPER_ADMIN', 'MANAGER', 'ACCOUNTANT', 'VIEWER'];
// Purchases, opening stock and purchase returns answer 403 to a sales user.
const NO_SALES = ['SUPER_ADMIN', 'MANAGER', 'ACCOUNTANT', 'WAREHOUSE', 'VIEWER'];

export const PAGE_RULES = {
  '/dashboard': { module: 'dashboard', roles: ALL_STAFF },
  '/customers': { module: 'customers', roles: NO_CONTROLLER },
  '/suppliers': { module: 'suppliers', roles: NO_CONTROLLER },
  '/products': { module: 'products', roles: NO_CONTROLLER },
  '/purchasing': { module: 'purchasing', roles: NO_SALES },
  '/worker-transfers': { module: 'products', roles: NO_CONTROLLER },
  '/warehouse-transfers': { module: 'products', roles: NO_CONTROLLER },
  '/stock-openings': { module: 'products', roles: NO_SALES },
  '/warehouses': { module: 'products', roles: NO_CONTROLLER },
  '/product-exchange': { module: 'sales', roles: NO_CONTROLLER },
  '/proformas': { module: 'sales', roles: NO_CONTROLLER },
  '/sales-invoices': { module: 'sales', roles: NO_CONTROLLER },
  '/returns': { module: 'returns', roles: NO_CONTROLLER },
  '/statements': { module: 'customers', roles: NO_CONTROLLER },
  '/collections': { module: 'collections', roles: NO_CONTROLLER },
  '/cashboxes': { module: 'cashboxes', roles: NO_CONTROLLER },
  '/expenses': { module: 'expenses', roles: EXPENSES_ROLES },
  '/reports': { module: 'reports', roles: REPORTS_ROLES },
  '/default-ai': { module: 'ai', roles: STAFF, needsAi: true },
  '/whatsapp-agent': { module: 'whatsapp', roles: NO_CONTROLLER },
  '/users-permissions': { module: 'users', roles: ['SUPER_ADMIN', 'MANAGER'] },
  '/audit-log': { module: 'audit_log', roles: ['SUPER_ADMIN'] },
  '/settings': { module: 'settings', roles: ALL_STAFF },
};

// The purchase returns tab on /returns is a different module route and a narrower list than sales returns.
export const PURCHASE_RETURNS_ROLES = NO_SALES;

const LEVELS = ['NONE', 'VIEW', 'EDIT', 'FULL'];

// Mirrors levelFor() in src/shared/permissions.js for the fields a user carries on the client.
export function moduleLevel(user, mod) {
  if (!user) return 'NONE';
  if (user.role === 'SUPER_ADMIN') return 'FULL';
  const own = user.modulePermissions && user.modulePermissions[mod];
  if (typeof own === 'string' && LEVELS.includes(own)) return own;
  if (user.role === 'CONTROLLER') return mod === 'dashboard' || mod === 'reports' ? 'VIEW' : 'NONE';
  if (STAFF.includes(user.role)) return 'FULL';
  return 'NONE';
}

// The rule for a path, matched on the longest prefix so /customers/123 uses the /customers rule.
export function ruleFor(pathname) {
  const path = String(pathname || '/').split('?')[0].replace(/\/+$/, '') || '/';
  let best = null;
  for (const key of Object.keys(PAGE_RULES)) {
    if (path === key || path.startsWith(key + '/')) {
      if (!best || key.length > best.length) best = key;
    }
  }
  return best ? PAGE_RULES[best] : null;
}

export function canSeePage(user, pathname) {
  if (!user) return false;
  const rule = ruleFor(pathname);
  if (!rule) return true;
  if (!rule.roles.includes(user.role)) return false;
  if (rule.needsAi && String(user.aiAccess || 'READ').toUpperCase() === 'NONE') return false;
  return moduleLevel(user, rule.module) !== 'NONE';
}

export function canSeePurchaseReturns(user) {
  if (!user) return false;
  if (!PURCHASE_RETURNS_ROLES.includes(user.role)) return false;
  return moduleLevel(user, 'returns') !== 'NONE';
}
