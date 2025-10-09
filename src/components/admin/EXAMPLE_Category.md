# Example: Category Management với AdminTable

Đây là ví dụ cách refactor trang Category.jsx để sử dụng AdminTable component.

## Before (Old Style)

```jsx
// Old table with HTML
<table>
  <thead>
    <tr>
      <th>ID</th>
      <th>Name</th>
      <th>Description</th>
      <th>Actions</th>
    </tr>
  </thead>
  <tbody>
    {categories.map(cat => (
      <tr key={cat.id}>
        <td>{cat.id}</td>
        <td>{cat.name}</td>
        <td>{cat.description}</td>
        <td>
          <button onClick={() => handleEdit(cat.id)}>Edit</button>
          <button onClick={() => handleDelete(cat.id)}>Delete</button>
        </td>
      </tr>
    ))}
  </tbody>
</table>
```

## After (New Style with AdminTable)

```jsx
import AdminTable from "../components/admin/AdminTable";
import { Edit2, Trash2, Eye } from "lucide-react";

function Category() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Truncate function for long text
  const truncateText = (text, maxLength = 100) => {
    if (!text) return "-";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Define columns
  const columns = [
    {
      key: "id",
      label: "ID",
      render: (item) => <span className="font-medium">{item.id}</span>
    },
    {
      key: "image",
      label: "Hình ảnh",
      render: (item) => (
        item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            className="w-16 h-16 object-cover bg-gray-100"
          />
        ) : (
          <div className="w-16 h-16 bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
            No image
          </div>
        )
      )
    },
    {
      key: "name",
      label: "Tên danh mục",
      render: (item) => <span className="font-medium">{item.name}</span>
    },
    {
      key: "description",
      label: "Mô tả",
      render: (item) => (
        <span className="text-gray-600">{truncateText(item.description, 80)}</span>
      )
    },
  ];

  // Render action buttons
  const renderActions = (item) => (
    <>
      <button
        onClick={() => handleEdit(item.id)}
        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 transition-colors"
        title="Chỉnh sửa"
      >
        <Edit2 className="w-4 h-4" />
      </button>
      <button
        onClick={() => handleDelete(item.id)}
        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 transition-colors"
        title="Xóa"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </>
  );

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-light tracking-tight mb-2">Quản lý danh mục</h1>
        <p className="text-sm font-light text-gray-500">Quản lý danh mục sản phẩm</p>
      </div>

      {/* Admin Table */}
      <AdminTable
        data={categories}
        columns={columns}
        renderActions={renderActions}
        loading={loading}
        emptyMessage="Không có danh mục nào"
        search={{
          value: searchKeyword,
          onChange: (e) => setSearchKeyword(e.target.value),
          onSubmit: handleSearch,
          placeholder: "Tìm kiếm danh mục...",
        }}
        pagination={{
          current: currentPage,
          total: totalPages,
          onPageChange: handlePageChange,
        }}
        onAdd={() => setIsAddModalOpen(true)}
        addButtonText="Thêm danh mục"
      />
    </div>
  );
}
```

## Benefits

✅ **Giảm code:** Từ ~200 dòng HTML table xuống còn ~50 dòng config
✅ **Consistent styling:** Tự động apply theme minimalist fashion
✅ **Built-in features:** Search, filter, pagination, loading states
✅ **Responsive:** Mobile-friendly by default
✅ **Easy to maintain:** Chỉnh sửa một chỗ, update tất cả trang

## Quick Migration Steps

1. Import AdminTable và icons
2. Định nghĩa `columns` array
3. Viết `renderActions` function
4. Thay thế HTML table bằng `<AdminTable />`
5. Done! 🎉

---

**Note:** Áp dụng tương tự cho: Orders, Users, Addresses, Stocks, Variants, Slides, Images
