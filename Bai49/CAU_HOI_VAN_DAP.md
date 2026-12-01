# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 49: Hệ thống quản lý đăng ký thực tập

- **File đề bài PDF:** `De_Bai_49.pdf`
- **Database phpMyAdmin:** `db_bai49` | **Bảng:** `internships` | **Model:** `InternshipRegistration` | **Controller:** `InternshipRegistrationController`

---

### [Đề - Câu 1. Tạo dự án Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai49` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai49`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/InternshipRegistrationController.php`), Model (`app/Models/InternshipRegistration.php`), View (`resources/views/internships/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_internships_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách đăng ký, tạo đăng ký, chi tiết và cập nhật kết quả xét duyệt.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('internships', InternshipRegistrationController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `InternshipRegistrationController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo InternshipController xử lý danh sách và tiếp nhận đăng ký thực tập.] → Thầy hỏi: Mở `InternshipRegistrationController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/InternshipRegistrationController.php`: `index(Request $request)` truy vấn bảng `internships` bằng Eloquent (`InternshipRegistration::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `internships.index`. `show($id)` dùng `InternshipRegistration::findOrFail($id)` lấy 1 bản ghi trả về `internships.show`. `create()` trả về form `internships.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị sinh viên, doanh nghiệp, vị trí và trạng thái xét duyệt.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/internships/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai49` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã sinh viên, doanh nghiệp và vị trí bắt buộc; ngày kết thúc không trước ngày bắt đầu.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `InternshipRegistrationController.php`. Bài này kiểm tra các cột: `student_code` (`required|string|max:20`), `student_name` (`required|string|max:100`), `company_name` (`required|string|max:150`), `internship_role` (`required|string`), `start_date` (`required|date`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model InternshipRegistration; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai49` → `internships`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `internships` trong `db_bai49` được tạo từ `database/migrations/2026_01_01_000000_create_internships_table.php` gồm các cột: `student_code` (string), `student_name` (string), `company_name` (string), `internship_role` (string), `start_date` (date), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/InternshipRegistration.php` gắn `$table = 'internships'` và `$guarded = []` để hàm `store()` gọi `InternshipRegistration::create($validated)` (INSERT vào `db_bai49.internships`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc đăng ký theo doanh nghiệp và trạng thái xét duyệt.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `InternshipRegistrationController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `student_code`, `student_name`, `company_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('internships', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng xét duyệt; kiểm thử dữ liệu đăng ký và quyền cập nhật kết quả.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `InternshipRegistrationController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `internships` trong `db_bai49`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai49` → bảng `internships` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `InternshipRegistration::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `InternshipRegistrationController`: chạy `InternshipRegistration::truncate()` để xóa sạch bảng `internships` trong `db_bai49` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `internships` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`internships/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `InternshipRegistrationController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model InternshipRegistration` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai49.internships` → redirect về `internships.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
