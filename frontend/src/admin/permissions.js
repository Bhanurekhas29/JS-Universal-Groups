import { menuItems } from './config/menu.js';

export const isSuperAdmin = (admin) => admin?.role === 'Super Admin';

// Can the admin see this menu item? (The backend enforces the same rules.)
export function canView(admin, item) {
  if (!admin || !item) return false;
  if (isSuperAdmin(admin)) return true;
  if (item.key === 'dashboard') return true; // always visible, view only
  if (item.group === 'access') return false; // Super Admin only
  return !!admin.permissions?.[item.key]?.view;
}

export const canViewKey = (admin, key) => canView(admin, menuItems.find((i) => i.key === key));

// Can the admin do an action (view/add/edit/delete) on a page? (The backend checks the same.)
export function canDo(admin, key, action) {
  if (!admin) return false;
  if (isSuperAdmin(admin)) return true;
  return !!admin.permissions?.[key]?.[action];
}
