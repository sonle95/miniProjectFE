# Admin Components - Minimalist Fashion Theme

Các component dùng chung cho trang quản trị (Dashboard) theo theme minimalist luxury fashion.

## 📦 Components

### 1. AdminTable
Component table tối ưu với search, filter, pagination.

**Props:**
- `data` (Array): Dữ liệu hiển thị
- `columns` (Array): Định nghĩa các cột `[{ key, label, render }]`
- `renderActions` (Function): Render các nút thao tác
- `pagination` (Object): `{ current, total, onPageChange }`
- `search` (Object): `{ value, onChange, onSubmit, placeholder }`
- `filter` (Object): `{ value, onChange, options, label }`
- `onAdd` (Function): Handler cho nút thêm mới
- `addButtonText` (String): Text cho nút thêm
- `loading` (Boolean): Trạng thái loading
- `emptyMessage` (String): Message khi không có dữ liệu

**Example:**
```jsx
import AdminTable from "../components/admin/AdminTable";
import { Edit2, Trash2, Eye } from "lucide-react";

const columns = [
  {
    key: "id",
    label: "ID",
    render: (item) => <span>{item.id}</span>
  },
  {
    key: "name",
    label: "Tên",
  },
];

const renderActions = (item) => (
  <>
    <button onClick={() => handleEdit(item.id)}>
      <Edit2 className="w-4 h-4" />
    </button>
    <button onClick={() => handleDelete(item.id)}>
      <Trash2 className="w-4 h-4" />
    </button>
  </>
);

<AdminTable
  data={items}
  columns={columns}
  renderActions={renderActions}
  loading={loading}
  search={{
    value: searchKeyword,
    onChange: (e) => setSearchKeyword(e.target.value),
    onSubmit: handleSearch,
    placeholder: "Tìm kiếm...",
  }}
  pagination={{
    current: currentPage,
    total: totalPages,
    onPageChange: handlePageChange,
  }}
  onAdd={() => setIsAddModalOpen(true)}
  addButtonText="Thêm mới"
/>
```

### 2. AdminModal
Component modal base với animations.

**Props:**
- `isOpen` (Boolean): Trạng thái mở/đóng
- `onClose` (Function): Handler đóng modal
- `title` (String): Tiêu đề modal
- `size` (String): Kích thước: `'sm'` | `'md'` | `'lg'` | `'xl'` | `'full'`
- `children` (ReactNode): Nội dung modal
- `showCloseButton` (Boolean): Hiện nút close (default: true)

**Example:**
```jsx
import AdminModal from "../components/admin/AdminModal";

<AdminModal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title="Thêm mới"
  size="lg"
>
  <div>
    {/* Your form content here */}
  </div>
</AdminModal>
```

### 3. ProductDetailModal
Component hiển thị chi tiết sản phẩm (có thể tạo tương tự cho các entity khác).

**Props:**
- `isOpen` (Boolean): Trạng thái mở/đóng
- `onClose` (Function): Handler đóng modal
- `productId` (Number): ID sản phẩm cần xem

**Example:**
```jsx
import ProductDetailModal from "../components/admin/ProductDetailModal";

const [detailProductId, setDetailProductId] = useState(null);

<ProductDetailModal
  isOpen={detailProductId !== null}
  onClose={() => setDetailProductId(null)}
  productId={detailProductId}
/>
```

## 🎨 Theme Guidelines

### Colors:
- Primary: `bg-black`, `text-white`
- Borders: `border-gray-200`, `border-gray-300`
- Hover: `hover:border-black`, `hover:bg-gray-100`
- Text: `text-gray-900` (main), `text-gray-500` (secondary)

### Typography:
- Font weight: `font-light` (primary)
- Uppercase labels: `uppercase tracking-wider text-xs`
- Headings: `text-3xl font-light tracking-tight`

### Spacing:
- Padding: `px-6 py-4`, `px-8 py-6`
- Gaps: `gap-4`, `gap-6`
- Container width: `max-w-[1600px]`

### Buttons:
```jsx
// Primary button
<button className="px-6 py-3 bg-black text-white text-xs font-light uppercase tracking-wider hover:bg-gray-800 transition-colors">
  Button
</button>

// Border button
<button className="px-6 py-3 border border-gray-300 text-xs font-light uppercase tracking-wider hover:border-black transition-colors">
  Button
</button>
```

### Inputs:
```jsx
<input
  className="h-12 px-4 border border-gray-300 focus:outline-none focus:border-black transition-colors text-sm font-light"
  placeholder="Placeholder..."
/>
```

## 🔄 Migration Guide

Để chuyển đổi các trang dashboard khác sang theme mới:

1. **Import components:**
```jsx
import AdminTable from "../components/admin/AdminTable";
import AdminModal from "../components/admin/AdminModal";
```

2. **Định nghĩa columns:**
```jsx
const columns = [
  {
    key: "id",
    label: "ID",
    render: (item) => <span>{item.id}</span>
  },
  // ... more columns
];
```

3. **Thay thế table cũ:**
```jsx
// Old
<table>...</table>

// New
<AdminTable
  data={data}
  columns={columns}
  renderActions={renderActions}
  // ... other props
/>
```

4. **Truncate text nếu cần:**
```jsx
const truncateText = (text, maxLength = 80) => {
  if (!text) return "-";
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
};
```

## 📝 Notes

- **Icons:** Sử dụng `lucide-react` cho icons
- **Animations:** Đã built-in animations cho modal/table
- **Responsive:** All components đã responsive
- **Loading states:** Có loading animation thống nhất
- **Empty states:** Có empty message thống nhất

## 🚀 Next Steps

Áp dụng cho các trang:
- ✅ Products (Done)
- ⏳ Categories
- ⏳ Stocks
- ⏳ Variants
- ⏳ Orders
- ⏳ Users
- ⏳ Addresses
- ⏳ Slides
- ⏳ Images

---

Happy coding! 🎨✨
