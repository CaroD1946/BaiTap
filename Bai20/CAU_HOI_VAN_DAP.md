# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 20: Hệ thống quản lý hóa đơn

- **File đề bài PDF:** `De_Bai_20.pdf`
- **Database phpMyAdmin:** `db_bai20` | **Bảng:** `invoices` | **Model:** `Invoice` | **Controller:** `InvoiceController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình kết nối MySQL.] → Thầy hỏi: Cấu hình kết nối DB `db_bai20` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai20`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/InvoiceController.php`), Model (`app/Models/Invoice.php`), View (`resources/views/invoices/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_invoices_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách hóa đơn, tạo mới, xem chi tiết và cập nhật trạng thái thanh toán.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('invoices', InvoiceController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `InvoiceController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo InvoiceController xử lý danh sách, chi tiết và tạo hóa đơn.] → Thầy hỏi: Mở `InvoiceController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/InvoiceController.php`: `index(Request $request)` truy vấn bảng `invoices` bằng Eloquent (`Invoice::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `invoices.index`. `show($id)` dùng `Invoice::findOrFail($id)` lấy 1 bản ghi trả về `invoices.show`. `create()` trả về form `invoices.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị mã hóa đơn, khách hàng, tổng tiền và trạng thái thanh toán.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/invoices/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai20` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã hóa đơn duy nhất, khách hàng bắt buộc, tổng tiền không âm và trạng thái hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `InvoiceController.php`. Bài này kiểm tra các cột: `invoice_code` (`required|string|max:30`), `customer_name` (`required|string|max:150`), `created_date` (`required|date`), `total_amount` (`required|numeric|min:0`), `payment_status` (`required|string`), `notes` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Invoice; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai20` → `invoices`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `invoices` trong `db_bai20` được tạo từ `database/migrations/2026_01_01_000000_create_invoices_table.php` gồm các cột: `invoice_code` (string), `customer_name` (string), `created_date` (date), `total_amount` (double), `payment_status` (string), `notes` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Invoice.php` gắn `$table = 'invoices'` và `$guarded = []` để hàm `store()` gọi `Invoice::create($validated)` (INSERT vào `db_bai20.invoices`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc hóa đơn theo trạng thái thanh toán và khoảng ngày lập.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `InvoiceController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `invoice_code`, `customer_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('invoices', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ các Route kế toán bằng Middleware; kiểm thử cập nhật trạng thái và trường hợp gửi dữ liệu không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `InvoiceController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `invoices` trong `db_bai20`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai20` → bảng `invoices` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Invoice::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `InvoiceController`: chạy `Invoice::truncate()` để xóa sạch bảng `invoices` trong `db_bai20` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `invoices` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`invoices/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `InvoiceController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Invoice` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai20.invoices` → redirect về `invoices.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
