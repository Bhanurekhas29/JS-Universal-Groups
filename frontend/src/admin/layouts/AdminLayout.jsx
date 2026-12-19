import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BrandProvider, useBrand } from '../../context/BrandContext.jsx';
import { ToastProvider } from '../ToastContext.jsx';
import '../admin.css';
import '../access.css';
import '../enquiries.css';
import '../motion.css';

function TabTitle() {
  // Browser tab title for every admin page: "<Website Name> | Admin Panel" (name from Brand & Credit).
  // The title is set after every render, and the "leave the admin" reset comes first, so a live code reload
  // while developing never leaves the plain site title behind.
  const { name } = useBrand();
  useLocation(); // re-render on every page change so the title is set again
  useEffect(() => () => { document.title = name; }, [name]); // leaving the admin: back to the plain site title
  useEffect(() => {
    document.title = `${name} | Admin Panel`;
  });
  return null;
}

export default function AdminLayout() {
  return (
    <BrandProvider>
      <ToastProvider>
        <TabTitle />
        <div className="admin-root">
          <Outlet />
        </div>
      </ToastProvider>
    </BrandProvider>
  );
}
