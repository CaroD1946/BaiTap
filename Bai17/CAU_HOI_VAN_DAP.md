# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 17: Hệ thống quản lý nhà cung cấp

- **File đề bài PDF:** `De_Bai_17.pdf`
- **Database phpMyAdmin:** `db_bai17` | **Bảng:** `suppliers` | **Model:** `Supplier` | **Controller:** `SupplierController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai17` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai17`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/SupplierController.php`), Model (`app/Models/Supplier.php`), View (`resources/views/suppliers/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_suppliers_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách, chi tiết, tạo mới và cập nhật nhà cung cấp.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('suppliers', SupplierController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `SupplierController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo SupplierController xử lý danh sách và chi tiết nhà cung cấp.] → Thầy hỏi: Mở `SupplierController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/SupplierController.php`: `index(Request $request)` truy vấn bảng `suppliers` bằng Eloquent (`Supplier::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `suppliers.index`. `show($id)` dùng `Supplier::findOrFail($id)` lấy 1 bản ghi trả về `suppliers.show`. `create()` trả về form `suppliers.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị thông tin nhà cung cấp và trạng thái hợp tác.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/suppliers/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai17` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã nhà cung cấp duy nhất, tên bắt buộc, email đúng định dạng và số điện thoại không để trống.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `SupplierController.php`. Bài này kiểm tra các cột: `supplier_code` (`required|string|max:30`), `name` (`required|string|max:200`), `phone` (`required|string|max:20`), `email` (`required|email`), `address` (`required|string|max:255`), `cooperation_status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Supplier; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai17` → `suppliers`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `suppliers` trong `db_bai17` được tạo từ `database/migrations/2026_01_01_000000_create_suppliers_table.php` gồm các cột: `supplier_code` (string), `name` (string), `phone` (string), `email` (string), `address` (string), `cooperation_status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Supplier.php` gắn `$table = 'suppliers'` và `$guarded = []` để hàm `store()` gọi `Supplier::create($validated)` (INSERT vào `db_bai17.suppliers`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm kiếm nhà cung cấp theo tên, email hoặc trạng thái.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `SupplierController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `supplier_code`, `name`, `phone`, `email`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('suppliers', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản lý; kiểm thử trùng mã và cập nhật thông tin nhà cung cấp.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `SupplierController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `suppliers` trong `db_bai17`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai17` → bảng `suppliers` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Supplier::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `SupplierController`: chạy `Supplier::truncate()` để xóa sạch bảng `suppliers` trong `db_bai17` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `suppliers` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`suppliers/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `SupplierController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Supplier` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai17.suppliers` → redirect về `suppliers.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
