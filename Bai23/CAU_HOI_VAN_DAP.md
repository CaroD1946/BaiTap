# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 23: Hệ thống quản lý lịch làm việc

- **File đề bài PDF:** `De_Bai_23.pdf`
- **Database phpMyAdmin:** `db_bai23` | **Bảng:** `work_schedules` | **Model:** `WorkSchedule` | **Controller:** `WorkScheduleController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai23` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai23`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/WorkScheduleController.php`), Model (`app/Models/WorkSchedule.php`), View (`resources/views/work_schedules/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_work_schedules_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách lịch, tạo lịch, chi tiết và cập nhật lịch làm việc.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('work_schedules', WorkScheduleController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `WorkScheduleController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo WorkScheduleController xử lý danh sách và tạo lịch.] → Thầy hỏi: Mở `WorkScheduleController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/WorkScheduleController.php`: `index(Request $request)` truy vấn bảng `work_schedules` bằng Eloquent (`WorkSchedule::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `work_schedules.index`. `show($id)` dùng `WorkSchedule::findOrFail($id)` lấy 1 bản ghi trả về `work_schedules.show`. `create()` trả về form `work_schedules.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị lịch làm việc theo ngày và nhân viên.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/work_schedules/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai23` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation ngày làm, giờ bắt đầu, giờ kết thúc và kiểm tra giờ kết thúc sau giờ bắt đầu.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `WorkScheduleController.php`. Bài này kiểm tra các cột: `employee_name` (`required|string|max:100`), `shift` (`required|string`), `work_date` (`required|date`), `workstation` (`required|string|max:100`), `status` (`required|string`), `notes` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model WorkSchedule; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai23` → `work_schedules`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `work_schedules` trong `db_bai23` được tạo từ `database/migrations/2026_01_01_000000_create_work_schedules_table.php` gồm các cột: `employee_name` (string), `shift` (string), `work_date` (date), `workstation` (string), `status` (string), `notes` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/WorkSchedule.php` gắn `$table = 'work_schedules'` và `$guarded = []` để hàm `store()` gọi `WorkSchedule::create($validated)` (INSERT vào `db_bai23.work_schedules`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc lịch theo nhân viên và khoảng ngày.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `WorkScheduleController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `employee_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('work_schedules', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware yêu cầu đăng nhập; kiểm tra nhân viên chỉ xem lịch được phép và quản lý có quyền cập nhật lịch.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `WorkScheduleController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `work_schedules` trong `db_bai23`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai23` → bảng `work_schedules` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `WorkSchedule::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `WorkScheduleController`: chạy `WorkSchedule::truncate()` để xóa sạch bảng `work_schedules` trong `db_bai23` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `work_schedules` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`work_schedules/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `WorkScheduleController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model WorkSchedule` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai23.work_schedules` → redirect về `work_schedules.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
