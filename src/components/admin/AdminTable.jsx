import React from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

/**
 * AdminTable Component - Minimalist Fashion Theme
 *
 * @param {Object} props
 * @param {Array} props.data - Array of data to display
 * @param {Array} props.columns - Column definitions [{ key, label, render }]
 * @param {Function} props.renderActions - Function to render action buttons
 * @param {Object} props.pagination - { current, total, onPageChange }
 * @param {Object} props.search - { value, onChange, onSubmit, placeholder }
 * @param {Object} props.filter - { value, onChange, options, label } (optional)
 * @param {Function} props.onAdd - Function to handle add button click (optional)
 * @param {String} props.addButtonText - Text for add button (optional)
 * @param {Boolean} props.loading - Loading state
 * @param {String} props.emptyMessage - Message when no data
 */
function AdminTable({
  data = [],
  columns = [],
  renderActions,
  pagination,
  search,
  filter,
  onAdd,
  addButtonText = "Thêm mới",
  loading = false,
  emptyMessage = "Không có dữ liệu"
}) {

  const getPageNumbers = () => {
    if (!pagination) return [];

    const { current, total } = pagination;
    const pageNumbers = [];
    const maxPagesToShow = 5;
    let startPage = Math.max(0, current - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(total - 1, startPage + maxPagesToShow - 1);

    if (endPage - startPage + 1 < maxPagesToShow) {
      startPage = Math.max(0, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }
    return pageNumbers;
  };

  return (
    <div className="space-y-6">
      {/* Header with Search & Filters */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Search Bar */}
        {search && (
          <div className="flex-1 max-w-md">
            <form onSubmit={(e) => { e.preventDefault(); search.onSubmit && search.onSubmit(); }} className="flex gap-2">
              <input
                type="text"
                placeholder={search.placeholder || "Tìm kiếm..."}
                value={search.value}
                onChange={search.onChange}
                className="flex-1 h-10 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              />
              <button
                type="submit"
                className="h-10 px-6 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                <span className="hidden sm:inline">Tìm</span>
              </button>
            </form>
          </div>
        )}

        {/* Filter & Add Button */}
        <div className="flex items-center gap-3">
          {/* Filter Dropdown */}
          {filter && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-light uppercase tracking-wider text-gray-500 whitespace-nowrap">
                {filter.label || "Lọc"}:
              </label>
              <select
                value={filter.value}
                onChange={filter.onChange}
                className="h-10 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
              >
                {filter.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Add Button */}
          {onAdd && (
            <button
              onClick={onAdd}
              className="h-10 px-6 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors whitespace-nowrap"
            >
              + {addButtonText}
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                {columns.map((col, index) => (
                  <th
                    key={col.key || index}
                    className="px-6 py-4 text-left text-xs font-light uppercase tracking-wider text-gray-700"
                  >
                    {col.label}
                  </th>
                ))}
                {renderActions && (
                  <th className="px-6 py-4 text-right text-xs font-light uppercase tracking-wider text-gray-700">
                    Thao tác
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length + (renderActions ? 1 : 0)} className="px-6 py-20">
                    <div className="flex flex-col items-center justify-center gap-4">
                      <div className="w-1 h-12 bg-black animate-pulse"></div>
                      <p className="text-xs tracking-wider text-gray-500 uppercase">Đang tải...</p>
                    </div>
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (renderActions ? 1 : 0)} className="px-6 py-20 text-center">
                    <p className="text-sm font-light text-gray-500">{emptyMessage}</p>
                  </td>
                </tr>
              ) : (
                data.map((item, rowIndex) => (
                  <tr
                    key={item.id || rowIndex}
                    className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    {columns.map((col, colIndex) => (
                      <td
                        key={col.key || colIndex}
                        className="px-6 py-4 text-sm font-light text-gray-900"
                      >
                        {col.render ? col.render(item, rowIndex) : item[col.key]}
                      </td>
                    ))}
                    {renderActions && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {renderActions(item, rowIndex)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && pagination.total > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 pt-6">
          <p className="text-xs font-light text-gray-500">
            Trang {pagination.current + 1} / {pagination.total}
          </p>

          <div className="flex items-center gap-2">
            {/* Previous Button */}
            <button
              onClick={() => pagination.onPageChange(pagination.current - 1)}
              disabled={pagination.current === 0}
              className="h-10 px-4 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-gray-300"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Page Numbers */}
            {getPageNumbers().map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => pagination.onPageChange(pageNum)}
                className={`h-10 w-10 text-xs font-light transition-colors ${
                  pageNum === pagination.current
                    ? "bg-black text-white"
                    : "border border-gray-300 hover:border-black"
                }`}
              >
                {pageNum + 1}
              </button>
            ))}

            {/* Next Button */}
            <button
              onClick={() => pagination.onPageChange(pagination.current + 1)}
              disabled={pagination.current === pagination.total - 1}
              className="h-10 px-4 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:border-gray-300"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminTable;
