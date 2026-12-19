import { permissionItems, menuGroups, actionsFor, ALL_ACTIONS } from '../../config/menu.js';

const LABELS = { view: 'View', add: 'Add', edit: 'Edit', delete: 'Delete' };

// Page access table: one row per page, one checkbox per action that applies to that page.
// value = { page_key: {view, add, edit, delete} }. Add / Edit / Delete automatically tick View.
export default function PermissionsTable({ value, onChange, disabled }) {
  function toggle(item, action, checked) {
    const row = { view: false, add: false, edit: false, delete: false, ...value[item.key] };
    row[action] = checked;
    if (checked && action !== 'view') row.view = true;
    if (!checked && action === 'view') Object.assign(row, { add: false, edit: false, delete: false });
    onChange({ ...value, [item.key]: row });
  }

  const groups = ['main', 'pages'];
  return (
    <div className="ac-perm" role="group" aria-label="Page access">
      <table>
        <thead>
          <tr>
            <th scope="col">Page</th>
            {ALL_ACTIONS.map((a) => <th key={a} scope="col">{LABELS[a]}</th>)}
          </tr>
        </thead>
        {groups.map((g) => (
          <tbody key={g}>
            {menuGroups[g].label && (
              <tr className="ac-perm-group"><th colSpan={5} scope="colgroup">{menuGroups[g].label}</th></tr>
            )}
            {permissionItems.filter((i) => i.group === g).map((item) => {
              const allowed = actionsFor(item);
              return (
                <tr key={item.key}>
                  <th scope="row">{item.label}</th>
                  {ALL_ACTIONS.map((a) => (
                    <td key={a}>
                      {allowed.includes(a) ? (
                        <label className="ac-check">
                          <input
                            type="checkbox"
                            disabled={disabled}
                            checked={!!value[item.key]?.[a]}
                            onChange={(e) => toggle(item, a, e.target.checked)}
                            aria-label={`${LABELS[a]} ${item.label}`}
                          />
                          <span aria-hidden="true" />
                        </label>
                      ) : (
                        <span className="ac-na" aria-label="Not available">–</span>
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
      <p className="ac-hint">Add, Edit and Delete also give View. For Enquiries, Delete archives the enquiry (it is not removed).</p>
    </div>
  );
}
