# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 40: Hệ thống quản lý lịch hẹn

- **File đề bài PDF:** `De_Bai_40.pdf`
- **Database phpMyAdmin:** `db_bai40` | **Bảng:** `appointments` | **Model:** `Appointment` | **Controller:** `AppointmentController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai40` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai40`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/AppointmentController.php`), Model (`app/Models/Appointment.php`), View (`resources/views/appointments/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_appointments_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách lịch hẹn, tạo lịch, chi tiết và cập nhật lịch.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('appointments', AppointmentController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `AppointmentController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo AppointmentController xử lý danh sách và chi tiết lịch hẹn.] → Thầy hỏi: Mở `AppointmentController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/AppointmentController.php`: `index(Request $request)` truy vấn bảng `appointments` bằng Eloquent (`Appointment::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `appointments.index`. `show($id)` dùng `Appointment::findOrFail($id)` lấy 1 bản ghi trả về `appointments.show`. `create()` trả về form `appointments.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị thông tin khách hàng, dịch vụ, thời gian và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/appointments/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai40` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation thông tin khách hàng bắt buộc, ngày giờ hợp lệ và trạng thái thuộc danh sách cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `AppointmentController.php`. Bài này kiểm tra các cột: `customer_name` (`required|string|max:100`), `phone` (`required|string|max:20`), `service_name` (`required|string`), `appointment_date` (`required|date`), `appointment_time` (`required|string`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Appointment; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai40` → `appointments`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `appointments` trong `db_bai40` được tạo từ `database/migrations/2026_01_01_000000_create_appointments_table.php` gồm các cột: `customer_name` (string), `phone` (string), `service_name` (string), `appointment_date` (date), `appointment_time` (string), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Appointment.php` gắn `$table = 'appointments'` và `$guarded = []` để hàm `store()` gọi `Appointment::create($validated)` (INSERT vào `db_bai40.appointments`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc lịch hẹn theo ngày và trạng thái.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `AppointmentController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `customer_name`, `phone`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('appointments', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản trị; kiểm thử tạo lịch hẹn và xử lý dữ liệu ngày giờ không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `AppointmentController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `appointments` trong `db_bai40`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai40` → bảng `appointments` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Appointment::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `AppointmentController`: chạy `Appointment::truncate()` để xóa sạch bảng `appointments` trong `db_bai40` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `appointments` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`appointments/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `AppointmentController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Appointment` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai40.appointments` → redirect về `appointments.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
