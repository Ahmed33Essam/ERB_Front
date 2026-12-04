import { useState } from 'react';
import { Plus, Shield, Edit2, Trash2, Eye, UserCheck, UserX } from 'lucide-react';
import DataTable from '../components/DataTable';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { useLanguage } from '../context/LanguageContext';

const initialUsers = [
  { id: 1, name: 'Omar Ahmed', email: 'omar@default.ao', role: 'Administrator', department: 'Management', lastLogin: '2026-12-02 09:15', status: 'Active' },
  { id: 2, name: 'Fatima Santos', email: 'fatima@default.ao', role: 'Sales Manager', department: 'Sales', lastLogin: '2026-12-02 08:30', status: 'Active' },
  { id: 3, name: 'Carlos Mendes', email: 'carlos@default.ao', role: 'Warehouse Manager', department: 'Inventory', lastLogin: '2026-12-01 17:45', status: 'Active' },
  { id: 4, name: 'Ana Silva', email: 'ana@default.ao', role: 'Accountant', department: 'Finance', lastLogin: '2026-12-01 16:20', status: 'Active' },
  { id: 5, name: 'Pedro Lopes', email: 'pedro@default.ao', role: 'Sales Rep', department: 'Sales', lastLogin: '2026-11-30 14:00', status: 'Active' },
  { id: 6, name: 'Maria João', email: 'maria@default.ao', role: 'Data Entry', department: 'Operations', lastLogin: '2026-11-28 10:15', status: 'Suspended' },
  { id: 7, name: 'João Baptista', email: 'joao@default.ao', role: 'Sales Rep', department: 'Sales', lastLogin: '2026-11-25 09:00', status: 'Inactive' },
];

const roles = [
  { name: 'Administrator', users: 1, permissions: 'Full access to all modules', color: 'bg-red-50 text-red-600 border-red-200' },
  { name: 'Sales Manager', users: 1, permissions: 'Sales, Customers, Reports, Collections', color: 'bg-blue-50 text-blue-600 border-blue-200' },
  { name: 'Warehouse Manager', users: 1, permissions: 'Inventory, Products, Containers, Transfers', color: 'bg-amber-50 text-amber-600 border-amber-200' },
  { name: 'Accountant', users: 1, permissions: 'Finance, Cashboxes, Expenses, Reports', color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  { name: 'Sales Rep', users: 2, permissions: 'Sales Invoices, Customers (view only)', color: 'bg-purple-50 text-purple-600 border-purple-200' },
  { name: 'Data Entry', users: 1, permissions: 'Products, Customers, Suppliers (create/edit)', color: 'bg-gray-50 text-gray-600 border-gray-200' },
];

export default function UsersPermissions() {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState(initialUsers);
  const [userModal, setUserModal] = useState(false);
  const [roleModal, setRoleModal] = useState(false);
  const [viewUser, setViewUser] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [editPermModal, setEditPermModal] = useState(null);
  const { t } = useLanguage();

  const handleDelete = () => {
    if (deleteConfirm) {
      setUsers(prev => prev.filter(u => u.id !== deleteConfirm.id));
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
          <button onClick={(e) => { e.stopPropagation(); setEditUser(row); }} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all" title={t.edit}><Edit2 className="w-4 h-4" /></button>
          <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm(row); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title={t.delete}><Trash2 className="w-4 h-4" /></button>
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
          { label: t.totalUsers, value: users.length, icon: UserCheck, color: 'text-blue-600' },
          { label: t.active, value: users.filter(u => u.status === 'Active').length, icon: UserCheck, color: 'text-emerald-600' },
          { label: t.inactiveSuspended, value: users.filter(u => u.status !== 'Active').length, icon: UserX, color: 'text-red-600' },
          { label: t.rolesDefined, value: roles.length, icon: Shield, color: 'text-purple-600' },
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

      {tab === 'users' && (
        <div className="opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          <DataTable columns={columns} data={users} searchPlaceholder={t.searchUsers} />
        </div>
      )}

      {tab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 opacity-0 animate-slide-up" style={{ animationDelay: '0.15s' }}>
          {roles.map((role) => (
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
                {roles.map(r => <option key={r.name}>{r.name}</option>)}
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
                  {roles.map(r => <option key={r.name}>{r.name}</option>)}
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
