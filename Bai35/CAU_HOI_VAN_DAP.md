# 10 Câu Hỏi Vấn Đáp Hay Gặp - Đề Số 35: Hệ thống quản lý phiếu nhập kho

- **File đề bài PDF:** `De_Bai_35.pdf`
- **Database:** `db_bai35` | **Bảng:** `stock_receipts` | **Model:** `StockReceipt` | **Controller:** `StockReceiptController`

---

### 1. Chức năng thêm, xem, sửa, xóa của bài 'Hệ thống quản lý phiếu nhập kho' được khai báo Route ở đâu? `Route::resource('stock_receipts', StockReceiptController::class)` tạo ra những đường dẫn nào?

**Trả lời:** Khai báo tại `routes/web.php`. Lệnh `Route::resource('stock_receipts', StockReceiptController::class)` tự động tạo đủ 7 route chuẩn RESTful: `GET /stock_receipts` (index - danh sách), `GET /stock_receipts/create` (create - form thêm), `POST /stock_receipts` (store - lưu mới), `GET /stock_receipts/{id}` (show - chi tiết), `GET /stock_receipts/{id}/edit` (edit - form sửa), `PUT/PATCH /stock_receipts/{id}` (update - cập nhật), `DELETE /stock_receipts/{id}` (destroy - xóa). Ngoài ra còn có `GET /` trỏ về `index`, `POST /toggle-admin` và `POST /reseed`.

---

### 2. Hàm `index(Request $request)` trong `app/Http/Controllers/StockReceiptController.php` làm gì? Đoạn `paginate(10)->withQueryString()` có tác dụng gì?

**Trả lời:** Hàm `index()` dùng Eloquent/Query Builder (`StockReceipt::query()`) để lấy danh sách từ bảng `stock_receipts`. Nếu người dùng nhập từ khóa `search`, nó lọc theo các cột `receipt_code`, `supplier_name` bằng `LIKE %search%`. Nếu có tham số lọc khác khớp tên cột trong bảng (`Schema::hasColumn`), nó lọc tiếp bằng `where`. Cuối cùng `orderBy('id', 'desc')->paginate(10)->withQueryString()` sắp xếp bản ghi mới nhất lên đầu, phân trang 10 dòng/trang và giữ nguyên tham số tìm kiếm trên URL khi bấm chuyển trang.

---

### 3. Đoạn code `$request->validate([...])` trong hàm `store()` của `StockReceiptController` làm gì?

**Trả lời:** Dùng để kiểm tra tính hợp lệ của dữ liệu gửi lên từ form thêm mới trước khi lưu vào database. Cụ thể bài này kiểm tra: `receipt_code` (`required|string|max:30`), `supplier_name` (`required|string|max:150`), `receipt_date` (`required|date`), `total_quantity` (`required|integer|min:1`).... Nếu dữ liệu sai hoặc thiếu, Laravel tự động quay lại trang trước (`redirect back`), giữ lại dữ liệu đã nhập (`old()`) và gửi biến `$errors` ra View để hiển thị cảnh báo.

---

### 4. Hàm `edit($id)` và `update(Request $request, $id)` hoạt động thế nào? Tại sao dùng `StockReceipt::findOrFail($id)` thay vì `find($id)`?

**Trả lời:** `edit($id)` tìm bản ghi theo `$id` và mở view `resources/views/stock_receipts/edit.blade.php` để sửa. `update()` tìm bản ghi, validate lại dữ liệu, rồi gọi `$item->update($validated)` để cập nhật vào DB. Dùng `findOrFail($id)` để nếu `$id` không tồn tại trong bảng `stock_receipts`, Laravel tự trả về trang lỗi **404 Not Found** thay vì trả về `null` gây crash code ở dòng sau.

---

### 5. Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa dữ liệu được code ở đâu và hoạt động như thế nào?

**Trả lời:** Được xử lý tại hàm `destroy($id)` và `toggleAdmin()` trong `app/Http/Controllers/StockReceiptController.php` (kết hợp nút chuyển vai trò trên navbar ở `resources/views/layouts/app.blade.php`). Khi bấm 'Xóa', `destroy()` kiểm tra `if (!session('is_admin', true))`: nếu đang ở vai trò Khách (`false`), hệ thống chặn không cho xóa và redirect về danh sách kèm thông báo lỗi 403; nếu là Admin (`true`), mới gọi `$item->delete()`.

---

### 6. File Model `app/Models/StockReceipt.php` làm gì? Hai thuộc tính `protected $table = 'stock_receipts';` và `protected $guarded = [];` có ý nghĩa gì?

**Trả lời:** Model `StockReceipt` đại diện cho bảng `stock_receipts` trong CSDL `db_bai35` để thao tác dữ liệu theo hướng đối tượng (Eloquent ORM). `$table = 'stock_receipts'` chỉ định rõ tên bảng tương ứng. `$guarded = []` cho phép gán dữ liệu hàng loạt (Mass Assignment) khi gọi `StockReceipt::create($validated)` hoặc `$item->update($validated)` mà không bị chặn (trái ngược với `$fillable` là liệt kê từng cột được phép).

---

### 7. Cấu trúc bảng `stock_receipts` được định nghĩa ở đâu? Hàm `up()` và `down()` trong Migration làm gì?

**Trả lời:** Nằm tại `database/migrations/2026_01_01_000000_create_stock_receipts_table.php`. Khi chạy `php artisan migrate`, Laravel gọi hàm `up()` để tạo bảng `stock_receipts` với các cột: `receipt_code` (string), `supplier_name` (string), `receipt_date` (date), `total_quantity` (integer), `total_cost` (double), `notes` (text) cùng `id` và `timestamps` (`created_at`, `updated_at`). Khi chạy `php artisan migrate:rollback` hoặc `migrate:fresh`, Laravel gọi hàm `down()` (`Schema::dropIfExists('stock_receipts')`) để xóa bảng cũ đi.

---

### 8. Dữ liệu mẫu ban đầu của bài được tạo ở đâu? Chức năng 'Reset mẫu' (`reseed()`) hoạt động thế nào?

**Trả lời:** Dữ liệu mẫu được định nghĩa trong `database/seeders/DatabaseSeeder.php` (hàm `run()` duyệt mảng `$samples` và gọi `StockReceipt::create($sample)`). Khi bấm nút 'Reset mẫu' trên giao diện, route `POST /reseed` gọi hàm `reseed()` trong `StockReceiptController`: lệnh `StockReceipt::truncate()` xóa sạch dữ liệu hiện tại của bảng `stock_receipts` và reset ID về 1, sau đó gọi lại `(new DatabaseSeeder())->run()` để nạp lại dữ liệu mẫu gốc.

---

### 9. Giao diện Blade dùng chung và các trang con nằm ở đâu? Các chỉ thị `@extends`, `@section`, `@csrf`, `@method('PUT')`, `@forelse` làm gì?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa thanh Navbar, Bootstrap 5, Flash Message), còn các trang chức năng nằm ở `resources/views/stock_receipts/` (`index`, `create`, `edit`, `show`). `@extends('layouts.app')` kế thừa layout chung; `@section('content')` chèn nội dung vào vị trí `@yield('content')`; `@csrf` tạo token ẩn chống tấn công giả mạo request (CSRF); `@method('PUT')` giả lập phương thức HTTP PUT cho form sửa vì HTML `<form>` chỉ hỗ trợ GET/POST; `@forelse` lặp danh sách và xử lý trường hợp rỗng (`@empty`).

---

### 10. Khi thao tác thành công hoặc nhập sai dữ liệu form, thông báo được truyền và hiển thị ở đâu?

**Trả lời:** Trong `StockReceiptController`, sau khi thêm/sửa/xóa thành công, lệnh `return redirect()->route('stock_receipts.index')->with('success', '...')` lưu thông báo vào Flash Session. Ở `resources/views/layouts/app.blade.php`, các khối `@if(session('success'))`, `@if(session('error'))`, `@if(session('info'))` đọc và hiển thị alert Bootstrap. Còn lỗi nhập liệu validation được Laravel tự đẩy vào biến `$errors` và hiển thị qua khối `@if($errors->any())` trong `app.blade.php`.

---
