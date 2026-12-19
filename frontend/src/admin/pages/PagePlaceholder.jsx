import { useLocation } from 'react-router-dom';
import { findItemByPath } from '../config/menu.js';

// Placeholder for every menu page: shows only the page title.
export default function PagePlaceholder() {
  const item = findItemByPath(useLocation().pathname);
  return (
    <section className="dash-body">
      <h2>{item ? item.label : 'Page not found'}</h2>
    </section>
  );
}
