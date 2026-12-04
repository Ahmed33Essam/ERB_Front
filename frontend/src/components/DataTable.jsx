import { useState } from 'react';
import { Search, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Filter, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function DataTable({ columns, data, searchPlaceholder = 'Search...', onRowClick, actions }) {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const perPage = 10;
  const { t } = useLanguage();

  const statusCol = columns.find(c => c.accessor === 'status');
  const statuses = statusCol ? [...new Set(data.map(r => r.status))] : [];

  const filtered = data.filter((row) => {
    const matchesSearch = columns.some((col) => {
      const val = col.accessor ? row[col.accessor] : '';
      return String(val).toLowerCase().includes(search.toLowerCase());
    });
    const matchesStatus = statusFilter === 'all' || row.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sorted = sortCol !== null
    ? [...filtered].sort((a, b) => {
        const col = columns[sortCol];
        const av = col.accessor ? a[col.accessor] : '';
        const bv = col.accessor ? b[col.accessor] : '';
        const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
        return sortDir === 'asc' ? cmp : -cmp;
      })
    : filtered;

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const pageData = sorted.slice((page - 1) * perPage, page * perPage);

  const toggleSort = (i) => {
    if (sortCol === i) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(i);
      setSortDir('asc');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden card-hover">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all w-64"
          />
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {statusFilter !== 'all' && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-teal-50 text-teal-700 text-xs font-medium rounded-full">
              {statusFilter}
              <button onClick={() => { setStatusFilter('all'); setPage(1); }} className="ml-0.5 hover:text-teal-900">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
          <div className="relative">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm border rounded-lg transition-colors ${
                showFilters ? 'text-teal-600 border-teal-200 bg-teal-50' : 'text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {t.filters}
            </button>
            {showFilters && statuses.length > 0 && (
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white rounded-lg border border-gray-200 shadow-lg z-30 py-1">
                <div className="px-3 py-1.5 text-xs font-semibold text-gray-400 uppercase">{t.status}</div>
                <button
                  onClick={() => { setStatusFilter('all'); setPage(1); setShowFilters(false); }}
                  className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${statusFilter === 'all' ? 'text-teal-600 bg-teal-50 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                >
                  {t.all}
                </button>
                {statuses.map(s => (
                  <button
                    key={s}
                    onClick={() => { setStatusFilter(s); setPage(1); setShowFilters(false); }}
                    className={`w-full text-left px-3 py-1.5 text-sm transition-colors ${statusFilter === s ? 'text-teal-600 bg-teal-50 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50/80">
              {columns.map((col, i) => (
                <th
                  key={i}
                  onClick={() => col.sortable !== false && toggleSort(i)}
                  className={`px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider ${
                    col.sortable !== false ? 'cursor-pointer hover:text-gray-700 select-none' : ''
                  } ${col.align === 'right' ? 'text-right' : ''}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {sortCol === i && (
                      sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pageData.map((row, ri) => (
              <tr
                key={ri}
                onClick={() => onRowClick?.(row)}
                className={`table-row-hover ${onRowClick ? 'cursor-pointer' : ''} animate-fade-in`}
                style={{ animationDelay: `${ri * 0.03}s` }}
              >
                {columns.map((col, ci) => (
                  <td
                    key={ci}
                    className={`px-4 py-3.5 text-sm ${col.align === 'right' ? 'text-right' : ''} ${ci === 0 ? 'font-medium text-gray-900' : 'text-gray-600'}`}
                  >
                    {col.render ? col.render(row) : (col.accessor ? row[col.accessor] : '')}
                  </td>
                ))}
              </tr>
            ))}
            {pageData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-sm text-gray-400">
                  {t.noResults}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
        <span className="text-sm text-gray-500">
          {t.showing} {((page - 1) * perPage) + 1}–{Math.min(page * perPage, sorted.length)} {t.of} {sorted.length}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 5).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition-all duration-200 ${
                p === page ? 'bg-navy-900 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
