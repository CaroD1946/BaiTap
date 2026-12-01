# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 25: Hệ thống quản lý yêu cầu hỗ trợ kỹ thuật

- **File đề bài PDF:** `De_Bai_25.pdf`
- **Database phpMyAdmin:** `db_bai25` | **Bảng:** `support_tickets` | **Model:** `SupportTicket` | **Controller:** `SupportTicketController`

---

### [Đề - Câu 1. Khởi tạo ứng dụng Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai25` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai25`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/SupportTicketController.php`), Model (`app/Models/SupportTicket.php`), View (`resources/views/support_tickets/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_support_tickets_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho gửi yêu cầu, danh sách yêu cầu, chi tiết và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('support_tickets', SupportTicketController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `SupportTicketController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo SupportTicketController xử lý tiếp nhận và hiển thị yêu cầu hỗ trợ.] → Thầy hỏi: Mở `SupportTicketController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/SupportTicketController.php`: `index(Request $request)` truy vấn bảng `support_tickets` bằng Eloquent (`SupportTicket::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `support_tickets.index`. `show($id)` dùng `SupportTicket::findOrFail($id)` lấy 1 bản ghi trả về `support_tickets.show`. `create()` trả về form `support_tickets.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị mức ưu tiên và trạng thái xử lý bằng điều kiện.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/support_tickets/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai25` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tiêu đề, nội dung bắt buộc; mức ưu tiên và trạng thái phải thuộc tập giá trị cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `SupportTicketController.php`. Bài này kiểm tra các cột: `ticket_code` (`required|string|max:30`), `requester_name` (`required|string|max:100`), `issue_type` (`required|string`), `priority` (`required|string`), `status` (`required|string`), `description` (`required|string|min:5`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model SupportTicket; triển khai lưu, truy vấn và cập nhật bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai25` → `support_tickets`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `support_tickets` trong `db_bai25` được tạo từ `database/migrations/2026_01_01_000000_create_support_tickets_table.php` gồm các cột: `ticket_code` (string), `requester_name` (string), `issue_type` (string), `priority` (string), `status` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/SupportTicket.php` gắn `$table = 'support_tickets'` và `$guarded = []` để hàm `store()` gọi `SupportTicket::create($validated)` (INSERT vào `db_bai25.support_tickets`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc yêu cầu theo trạng thái, mức ưu tiên và thời gian gửi.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `SupportTicketController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `ticket_code`, `requester_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('support_tickets', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng nhân viên kỹ thuật bằng Middleware; kiểm tra quyền cập nhật và luồng xử lý yêu cầu.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `SupportTicketController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `support_tickets` trong `db_bai25`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai25` → bảng `support_tickets` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `SupportTicket::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `SupportTicketController`: chạy `SupportTicket::truncate()` để xóa sạch bảng `support_tickets` trong `db_bai25` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `support_tickets` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`support_tickets/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `SupportTicketController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model SupportTicket` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai25.support_tickets` → redirect về `support_tickets.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
