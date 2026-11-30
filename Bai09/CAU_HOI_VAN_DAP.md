# 10 Câu Hỏi Vấn Đáp Hay Gặp - Đề Số 09: Hệ thống quản lý nhà hàng

- **File đề bài PDF:** `De_Bai_09.pdf`
- **Database:** `db_bai09` | **Bảng:** `menu_items` | **Model:** `MenuItem` | **Controller:** `MenuItemController`

---

### 1. Chức năng thêm, xem, sửa, xóa của bài 'Hệ thống quản lý nhà hàng' được khai báo Route ở đâu? `Route::resource('menu_items', MenuItemController::class)` tạo ra những đường dẫn nào?

**Trả lời:** Khai báo tại `routes/web.php`. Lệnh `Route::resource('menu_items', MenuItemController::class)` tự động tạo đủ 7 route chuẩn RESTful: `GET /menu_items` (index - danh sách), `GET /menu_items/create` (create - form thêm), `POST /menu_items` (store - lưu mới), `GET /menu_items/{id}` (show - chi tiết), `GET /menu_items/{id}/edit` (edit - form sửa), `PUT/PATCH /menu_items/{id}` (update - cập nhật), `DELETE /menu_items/{id}` (destroy - xóa). Ngoài ra còn có `GET /` trỏ về `index`, `POST /toggle-admin` và `POST /reseed`.

---

### 2. Hàm `index(Request $request)` trong `app/Http/Controllers/MenuItemController.php` làm gì? Đoạn `paginate(10)->withQueryString()` có tác dụng gì?

**Trả lời:** Hàm `index()` dùng Eloquent/Query Builder (`MenuItem::query()`) để lấy danh sách từ bảng `menu_items`. Nếu người dùng nhập từ khóa `search`, nó lọc theo các cột `item_name` bằng `LIKE %search%`. Nếu có tham số lọc khác khớp tên cột trong bảng (`Schema::hasColumn`), nó lọc tiếp bằng `where`. Cuối cùng `orderBy('id', 'desc')->paginate(10)->withQueryString()` sắp xếp bản ghi mới nhất lên đầu, phân trang 10 dòng/trang và giữ nguyên tham số tìm kiếm trên URL khi bấm chuyển trang.

---

### 3. Đoạn code `$request->validate([...])` trong hàm `store()` của `MenuItemController` làm gì?

**Trả lời:** Dùng để kiểm tra tính hợp lệ của dữ liệu gửi lên từ form thêm mới trước khi lưu vào database. Cụ thể bài này kiểm tra: `item_name` (`required|string|max:150`), `category` (`required|string`), `price` (`required|numeric|min:0`), `is_available` (`required|string`).... Nếu dữ liệu sai hoặc thiếu, Laravel tự động quay lại trang trước (`redirect back`), giữ lại dữ liệu đã nhập (`old()`) và gửi biến `$errors` ra View để hiển thị cảnh báo.

---

### 4. Hàm `edit($id)` và `update(Request $request, $id)` hoạt động thế nào? Tại sao dùng `MenuItem::findOrFail($id)` thay vì `find($id)`?

**Trả lời:** `edit($id)` tìm bản ghi theo `$id` và mở view `resources/views/menu_items/edit.blade.php` để sửa. `update()` tìm bản ghi, validate lại dữ liệu, rồi gọi `$item->update($validated)` để cập nhật vào DB. Dùng `findOrFail($id)` để nếu `$id` không tồn tại trong bảng `menu_items`, Laravel tự trả về trang lỗi **404 Not Found** thay vì trả về `null` gây crash code ở dòng sau.

---

### 5. Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa dữ liệu được code ở đâu và hoạt động như thế nào?

**Trả lời:** Được xử lý tại hàm `destroy($id)` và `toggleAdmin()` trong `app/Http/Controllers/MenuItemController.php` (kết hợp nút chuyển vai trò trên navbar ở `resources/views/layouts/app.blade.php`). Khi bấm 'Xóa', `destroy()` kiểm tra `if (!session('is_admin', true))`: nếu đang ở vai trò Khách (`false`), hệ thống chặn không cho xóa và redirect về danh sách kèm thông báo lỗi 403; nếu là Admin (`true`), mới gọi `$item->delete()`.

---

### 6. File Model `app/Models/MenuItem.php` làm gì? Hai thuộc tính `protected $table = 'menu_items';` và `protected $guarded = [];` có ý nghĩa gì?

**Trả lời:** Model `MenuItem` đại diện cho bảng `menu_items` trong CSDL `db_bai09` để thao tác dữ liệu theo hướng đối tượng (Eloquent ORM). `$table = 'menu_items'` chỉ định rõ tên bảng tương ứng. `$guarded = []` cho phép gán dữ liệu hàng loạt (Mass Assignment) khi gọi `MenuItem::create($validated)` hoặc `$item->update($validated)` mà không bị chặn (trái ngược với `$fillable` là liệt kê từng cột được phép).

---

### 7. Cấu trúc bảng `menu_items` được định nghĩa ở đâu? Hàm `up()` và `down()` trong Migration làm gì?

**Trả lời:** Nằm tại `database/migrations/2026_01_01_000000_create_menu_items_table.php`. Khi chạy `php artisan migrate`, Laravel gọi hàm `up()` để tạo bảng `menu_items` với các cột: `item_name` (string), `category` (string), `price` (double), `is_available` (string), `description` (text) cùng `id` và `timestamps` (`created_at`, `updated_at`). Khi chạy `php artisan migrate:rollback` hoặc `migrate:fresh`, Laravel gọi hàm `down()` (`Schema::dropIfExists('menu_items')`) để xóa bảng cũ đi.

---

### 8. Dữ liệu mẫu ban đầu của bài được tạo ở đâu? Chức năng 'Reset mẫu' (`reseed()`) hoạt động thế nào?

**Trả lời:** Dữ liệu mẫu được định nghĩa trong `database/seeders/DatabaseSeeder.php` (hàm `run()` duyệt mảng `$samples` và gọi `MenuItem::create($sample)`). Khi bấm nút 'Reset mẫu' trên giao diện, route `POST /reseed` gọi hàm `reseed()` trong `MenuItemController`: lệnh `MenuItem::truncate()` xóa sạch dữ liệu hiện tại của bảng `menu_items` và reset ID về 1, sau đó gọi lại `(new DatabaseSeeder())->run()` để nạp lại dữ liệu mẫu gốc.

---

### 9. Giao diện Blade dùng chung và các trang con nằm ở đâu? Các chỉ thị `@extends`, `@section`, `@csrf`, `@method('PUT')`, `@forelse` làm gì?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa thanh Navbar, Bootstrap 5, Flash Message), còn các trang chức năng nằm ở `resources/views/menu_items/` (`index`, `create`, `edit`, `show`). `@extends('layouts.app')` kế thừa layout chung; `@section('content')` chèn nội dung vào vị trí `@yield('content')`; `@csrf` tạo token ẩn chống tấn công giả mạo request (CSRF); `@method('PUT')` giả lập phương thức HTTP PUT cho form sửa vì HTML `<form>` chỉ hỗ trợ GET/POST; `@forelse` lặp danh sách và xử lý trường hợp rỗng (`@empty`).

---

### 10. Khi thao tác thành công hoặc nhập sai dữ liệu form, thông báo được truyền và hiển thị ở đâu?

**Trả lời:** Trong `MenuItemController`, sau khi thêm/sửa/xóa thành công, lệnh `return redirect()->route('menu_items.index')->with('success', '...')` lưu thông báo vào Flash Session. Ở `resources/views/layouts/app.blade.php`, các khối `@if(session('success'))`, `@if(session('error'))`, `@if(session('info'))` đọc và hiển thị alert Bootstrap. Còn lỗi nhập liệu validation được Laravel tự đẩy vào biến `$errors` và hiển thị qua khối `@if($errors->any())` trong `app.blade.php`.

---
