# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 28: Hệ thống quản lý dịch vụ sửa chữa máy tính

- **File đề bài PDF:** `De_Bai_28.pdf`
- **Database phpMyAdmin:** `db_bai28` | **Bảng:** `repair_tickets` | **Model:** `RepairTicket` | **Controller:** `RepairTicketController`

---

### [Đề - Câu 1. Tạo dự án Laravel, cấu hình môi trường và kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai28` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai28`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/RepairTicketController.php`), Model (`app/Models/RepairTicket.php`), View (`resources/views/repair_tickets/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_repair_tickets_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách phiếu sửa chữa, tạo phiếu, chi tiết và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('repair_tickets', RepairTicketController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `RepairTicketController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo RepairController xử lý danh sách, chi tiết và tạo phiếu sửa chữa.] → Thầy hỏi: Mở `RepairTicketController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/RepairTicketController.php`: `index(Request $request)` truy vấn bảng `repair_tickets` bằng Eloquent (`RepairTicket::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `repair_tickets.index`. `show($id)` dùng `RepairTicket::findOrFail($id)` lấy 1 bản ghi trả về `repair_tickets.show`. `create()` trả về form `repair_tickets.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị thiết bị, mô tả lỗi, chi phí và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/repair_tickets/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai28` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên khách hàng, thiết bị và mô tả lỗi bắt buộc; chi phí không âm; trạng thái hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `RepairTicketController.php`. Bài này kiểm tra các cột: `ticket_code` (`required|string|max:30`), `customer_name` (`required|string|max:100`), `device_model` (`required|string|max:150`), `estimated_cost` (`required|numeric|min:0`), `status` (`required|string`), `defect_description` (`required|string|min:5`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model RepairTicket; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai28` → `repair_tickets`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `repair_tickets` trong `db_bai28` được tạo từ `database/migrations/2026_01_01_000000_create_repair_tickets_table.php` gồm các cột: `ticket_code` (string), `customer_name` (string), `device_model` (string), `estimated_cost` (double), `status` (string), `defect_description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/RepairTicket.php` gắn `$table = 'repair_tickets'` và `$guarded = []` để hàm `store()` gọi `RepairTicket::create($validated)` (INSERT vào `db_bai28.repair_tickets`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc phiếu theo trạng thái, khoảng ngày tiếp nhận và mức chi phí.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `RepairTicketController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `ticket_code`, `customer_name`, `device_model`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('repair_tickets', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware cho nhân viên; kiểm thử cập nhật trạng thái và ngăn truy cập chức năng quản trị khi chưa đăng nhập.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `RepairTicketController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `repair_tickets` trong `db_bai28`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai28` → bảng `repair_tickets` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `RepairTicket::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `RepairTicketController`: chạy `RepairTicket::truncate()` để xóa sạch bảng `repair_tickets` trong `db_bai28` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `repair_tickets` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`repair_tickets/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `RepairTicketController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model RepairTicket` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai28.repair_tickets` → redirect về `repair_tickets.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
