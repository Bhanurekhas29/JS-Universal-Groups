import { useLocation } from 'react-router-dom';
import { findItemByPath, menuGroups } from '../../config/menu.js';

// "Admin / Group / Current Page", read from the menu config.
// On mobile only the current page title is shown.
export default function Breadcrumb() {
  const { pathname } = useLocation();
  const item = findItemByPath(pathname);
  const groupCrumb = item ? menuGroups[item.group].crumb : null;

  return (
    <nav className="tb-crumb" aria-label="Breadcrumb">
      <span className="tb-crumb-prefix">Admin / {groupCrumb ? `${groupCrumb} / ` : ''}</span>
      <strong aria-current="page">{item ? item.label : 'Page not found'}</strong>
    </nav>
  );
}
