# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 10: Hệ thống quản lý phòng khám

- **File đề bài PDF:** `De_Bai_10.pdf`
- **Database phpMyAdmin:** `db_bai10` | **Bảng:** `patients` | **Model:** `Patient` | **Controller:** `PatientController`

---

### [Đề - Câu 1. Tạo ứng dụng Laravel và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai10` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai10`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/PatientController.php`), Model (`app/Models/Patient.php`), View (`resources/views/patients/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_patients_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách bệnh nhân, tạo hồ sơ, xem chi tiết và cập nhật thông tin.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('patients', PatientController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `PatientController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo PatientController xử lý danh sách và chi tiết hồ sơ bệnh nhân.] → Thầy hỏi: Mở `PatientController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/PatientController.php`: `index(Request $request)` truy vấn bảng `patients` bằng Eloquent (`Patient::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `patients.index`. `show($id)` dùng `Patient::findOrFail($id)` lấy 1 bản ghi trả về `patients.show`. `create()` trả về form `patients.create`.

---

### [Đề - Câu 4. Tạo View Blade hiển thị danh sách và biểu mẫu hồ sơ bệnh nhân.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/patients/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai10` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation họ tên bắt buộc, số điện thoại theo quy tắc đã chọn và ngày sinh hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `PatientController.php`. Bài này kiểm tra các cột: `patient_code` (`required|string|max:30`), `fullname` (`required|string|max:100`), `phone` (`required|string|max:20`), `birthdate` (`required|date`), `gender` (`required|string`), `notes` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Patient; triển khai CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai10` → `patients`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `patients` trong `db_bai10` được tạo từ `database/migrations/2026_01_01_000000_create_patients_table.php` gồm các cột: `patient_code` (string), `fullname` (string), `phone` (string), `birthdate` (date), `gender` (string), `notes` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Patient.php` gắn `$table = 'patients'` và `$guarded = []` để hàm `store()` gọi `Patient::create($validated)` (INSERT vào `db_bai10.patients`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm bệnh nhân theo họ tên hoặc số điện thoại.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `PatientController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `patient_code`, `fullname`, `phone`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('patients', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware xác thực để bảo vệ hồ sơ; kiểm thử truy cập khi chưa đăng nhập và không đưa thông tin bệnh nhân ra phản hồi ngoài phạm vi cho phép.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `PatientController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `patients` trong `db_bai10`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai10` → bảng `patients` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Patient::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `PatientController`: chạy `Patient::truncate()` để xóa sạch bảng `patients` trong `db_bai10` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `patients` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`patients/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `PatientController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Patient` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai10.patients` → redirect về `patients.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
