import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Shield, Edit2, Trash2, Eye, UserCheck, UserX } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useLanguage } from '../context/LanguageContext';
import { api, errorText } from '../lib/api';

// Users come from GET /api/users. The API stores a role code (SUPER_ADMIN, SALES, ...) and a map of
// per-module permission levels; the screen shows a readable role name and the modules a user can reach.
const roleLabel = (role) => String(role || '')
  .split('_')
  .map((w) => (w ? w.charAt(0) + w.slice(1).toLowerCase() : ''))
  .join(' ');

// effectivePermissions comes back as FULL for every module for every role, so it is not a usable
// summary of what a user may do (the API enforces access per route instead). What is meaningful on
// this screen is whether the user carries per-module overrides on top of their role.
const overridesOf = (u) => Object.keys(u.modulePermissions || {});
const accessText = (u) => {
  const n = overridesOf(u).length;
  return n ? `${n} module override${n === 1 ? '' : 's'}` : 'Role defaults';
};

export default function UsersPermissions() {
  const [tab, setTab] = useState('users');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userModal, setUserModal] = useState(false);
  const [roleModal, setRoleModal] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editPermModal, setEditPermModal] = useState(null);
  const { t, lang } = useLanguage();

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users');
      const list = res.data || res.users || [];
      setRows(list.map((u) => ({
        id: u.id,
        name: u.fullName || u.username,
        email: u.email || '',
        role: roleLabel(u.role),
        rawRole: u.role,
        department: accessText(u),
        overrideNames: overridesOf(u),
        lastLogin: u.lastLoginAt ? String(u.lastLoginAt).slice(0, 16).replace('T', ' ') : '—',
        status: u.isActive ? 'Active' : 'Inactive',
        raw: u,
      })));
    } catch (err) {
      setError(errorText(err, lang));
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => { load(); }, [load]);

  // One card per role that actually has users, counted from the loaded list.
  const roleCards = useMemo(() => {
    const byRole = new Map();
    for (const u of rows) {
      const cur = byRole.get(u.role) || { name: u.role, users: 0, modules: new Set() };
      cur.users += 1;
      for (const m of (u.overrideNames || [])) cur.modules.add(m);
      byRole.set(u.role, cur);
    }
    return [...byRole.values()].map((r) => ({
      name: r.name,
      users: r.users,
      permissions: r.modules.size ? [...r.modules].join(', ') : 'Role defaults',
      color: 'bg-gray-50 text-gray-600 border-gray-200',
    }));
  }, [rows]);

  const handleDelete = () => {
    if (deleteConfirm) {
      setRows(prev => prev.filter(u => u.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    }
  };

  const columns = [
    {
      header: t.user,
      accessor: 'name',
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
            {row.name.split(' ').map(w => w[0]).join('')}
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.name}</div>
            <div className="text-xs text-gray-400">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      header: t.role,
      accessor: 'role',
      render: (row) => <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-teal-50 text-teal-700">{row.role}</span>,
    },
    { header: t.department, accessor: 'department' },
    { header: t.lastLogin, accessor: 'lastLogin' },
    { header: t.status, accessor: 'status', render: (row) => <StatusBadge status={row.status} /> },
    {
      header: t.actions,
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-1">
          <button onClick={(e) => { e.stopPropagation(); setViewUser(row); }} className="p-1.5 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-all" title={t.view}><Eye className="w-4 h-4" /></button>
          <button disabled title="Editing a user is not wired to the API yet" className="p-1.5 text-gray-300 cursor-not-allowed"><Edit2 className="w-4 h-4" /></button>
          <button disabled title="Deleting a user is not wired to the API yet" className="p-1.5 text-gray-300 cursor-not-allowed"><Trash2 className="w-4 h-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between opacity-0 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.usersPermissions}</h1>
          <p className="text-sm text-gray-500 mt-0.5">{t.manageUsers}</p>
        </div>
        <button onClick={() => tab === 'users' ? setUserModal(true) : setRoleModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm btn-primary">
          <Plus className="w-4 h-4" />
          {tab === 'users' ? t.addUser : t.createRole}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 opacity-0 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        {[
          { label: t.totalUsers, value: rows.length, icon: UserCheck, color: 'text-blue-600' },
          { label: t.active, value: rows.filter(u => u.status === 'Active').length, icon: UserCheck, color: 'text-emerald-600' },
          { label: t.inactiveSuspended, value: rows.filter(u => u.status !== 'Active').length, icon: UserX, color: 'text-red-600' },
          { label: t.rolesDefined, value: roleCards.length, icon: Shield, color: 'text-purple-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
            <div className="flex items-center justify-between mb-1">
              <div className="text-sm text-gray-500">{s.label}</div>
              <s.icon className="w-4 h-4 text-gray-300" />
            </div>
            <div className={`text-xl font-bold ${s.color}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 w-fit opacity-0 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        {['users', 'roles'].map((f) => (
          <button
            key={f}
            onClick={() => setTab(f)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-all duration-200 ${
              tab === f ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f === 'users' ? t.users : t.roles}
          </button>
        ))}
      </div>

      {error ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6 text-center text-sm text-red-600">{error}</div>
      ) : loading ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center">
          <span className="inline-block w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : null}

      {tab === 'users' && !loading && !error && (
        <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <DataTable columns={columns} data={rows} searchPlaceholder={t.searchUsers} />
        </div>
      )}

      {tab === 'roles' && !loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          {roleCards.map((role) => (
            <div key={role.name} className="bg-white rounded-xl border border-gray-200 p-4 card-hover">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-teal-500" />
                  <h4 className="font-semibold text-gray-900 text-sm">{role.name}</h4>
                </div>
                <span className="text-xs text-gray-400">{role.users} {t.user.toLowerCase()}{role.users !== 1 ? 's' : ''}</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">{role.permissions}</p>
              <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                <button onClick={() => setEditPermModal(role)} className="text-xs text-teal-600 font-medium hover:text-teal-700">{t.editPermissions}</button>
                <span className="text-gray-200">|</span>
                <button onClick={() => setEditPermModal(role)} className="text-xs text-gray-500 font-medium hover:text-gray-700">{t.assignUsers}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add User Modal */}
      <Modal open={userModal} onClose={() => setUserModal(false)} title={t.addUser}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.fullName} *</label>
              <input type="text" placeholder={t.fullName} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.email} *</label>
              <input type="email" placeholder="email@default.ao" className="input-field" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.role} *</label>
              <select className="input-field">
                {roleCards.map(r => <option key={r.name}>{r.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.department}</label>
              <select className="input-field">
                <option>Management</option>
                <option>Sales</option>
                <option>Inventory</option>
                <option>Finance</option>
                <option>Operations</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      {/* Create Role Modal */}
      <Modal open={roleModal} onClose={() => setRoleModal(false)} title={t.createRole}>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.role} *</label>
            <input type="text" placeholder={t.role} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.description}</label>
            <input type="text" placeholder={t.description} className="input-field" />
          </div>
          <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
        </div>
      </Modal>

      {/* View User Modal */}
      <Modal open={!!viewUser} onClose={() => setViewUser(null)} title={viewUser?.name || ''}>
        {viewUser && (
          <div className="space-y-3">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-sm font-bold">
                {viewUser.name.split(' ').map(w => w[0]).join('')}
              </div>
              <div>
                <div className="font-semibold text-gray-900">{viewUser.name}</div>
                <div className="text-sm text-gray-500">{viewUser.email}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">{t.role}:</span> <span className="font-medium">{viewUser.role}</span></div>
              <div><span className="text-gray-500">{t.department}:</span> <span className="font-medium">{viewUser.department}</span></div>
              <div><span className="text-gray-500">{t.lastLogin}:</span> <span className="font-medium">{viewUser.lastLogin}</span></div>
              <div><span className="text-gray-500">{t.status}:</span> <StatusBadge status={viewUser.status} /></div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit User Modal */}
      <Modal open={!!editUser} onClose={() => setEditUser(null)} title={`${t.edit}: ${editUser?.name || ''}`}>
        {editUser && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.fullName} *</label>
                <input type="text" defaultValue={editUser.name} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.email} *</label>
                <input type="email" defaultValue={editUser.email} className="input-field" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.role} *</label>
                <select className="input-field" defaultValue={editUser.role}>
                  {roleCards.map(r => <option key={r.name}>{r.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.department}</label>
                <select className="input-field" defaultValue={editUser.department}>
                  <option>Management</option>
                  <option>Sales</option>
                  <option>Inventory</option>
                  <option>Finance</option>
                  <option>Operations</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.status}</label>
              <select className="input-field" defaultValue={editUser.status}>
                <option>Active</option>
                <option>Inactive</option>
                <option>Suspended</option>
              </select>
            </div>
            <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title={t.confirmDeleteTitle}>
        {deleteConfirm && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">{t.confirmDeleteMsg}</p>
            <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-100">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">
                {deleteConfirm.name.split(' ').map(w => w[0]).join('')}
              </div>
              <div>
                <div className="font-medium text-gray-900 text-sm">{deleteConfirm.name}</div>
                <div className="text-xs text-gray-500">{deleteConfirm.email} &middot; {deleteConfirm.role}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                {t.cancel}
              </button>
              <button onClick={handleDelete} className="px-4 py-2 text-sm text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">
                {t.delete}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Permissions Modal */}
      <Modal open={!!editPermModal} onClose={() => setEditPermModal(null)} title={editPermModal ? `${t.editPermissions}: ${editPermModal.name}` : ''}>
        {editPermModal && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">{editPermModal.permissions}</p>
            <p className="text-xs text-gray-400 italic">{t.formComingSoon}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}
