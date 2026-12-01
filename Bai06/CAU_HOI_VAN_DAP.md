# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 06: Hệ thống quản lý khóa học

- **File đề bài PDF:** `De_Bai_06.pdf`
- **Database phpMyAdmin:** `db_bai06` | **Bảng:** `courses` | **Model:** `Course` | **Controller:** `CourseController`

---

### [Đề - Câu 1. Khởi tạo ứng dụng Laravel, chạy dự án và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai06` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai06`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/CourseController.php`), Model (`app/Models/Course.php`), View (`resources/views/courses/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_courses_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách khóa học, chi tiết, tạo mới, lưu, chỉnh sửa và cập nhật khóa học.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('courses', CourseController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `CourseController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo CourseController, xử lý danh sách khóa học và trang chi tiết khóa học.] → Thầy hỏi: Mở `CourseController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/CourseController.php`: `index(Request $request)` truy vấn bảng `courses` bằng Eloquent (`Course::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `courses.index`. `show($id)` dùng `Course::findOrFail($id)` lấy 1 bản ghi trả về `courses.show`. `create()` trả về form `courses.create`.

---

### [Đề - Câu 4. Tạo giao diện Blade hiển thị tên khóa học, học phí, thời lượng và trạng thái bằng layout chung.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/courses/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai06` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên khóa học bắt buộc, học phí không âm, thời lượng là số dương và trạng thái hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `CourseController.php`. Bài này kiểm tra các cột: `course_code` (`required|string|max:30`), `name` (`required|string|max:200`), `duration_weeks` (`required|integer|min:1`), `tuition_fee` (`required|numeric|min:0`), `status` (`required|string`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo bảng courses, Model Course; triển khai CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai06` → `courses`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `courses` trong `db_bai06` được tạo từ `database/migrations/2026_01_01_000000_create_courses_table.php` gồm các cột: `course_code` (string), `name` (string), `duration_weeks` (integer), `tuition_fee` (double), `status` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Course.php` gắn `$table = 'courses'` và `$guarded = []` để hàm `store()` gọi `Course::create($validated)` (INSERT vào `db_bai06.courses`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc khóa học theo học phí và trạng thái; sắp xếp theo học phí tăng dần.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `CourseController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `course_code`, `name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('courses', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; chỉ hiển thị khóa học đang mở cho khách truy cập và kiểm thử các Route liên quan.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `CourseController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `courses` trong `db_bai06`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai06` → bảng `courses` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Course::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `CourseController`: chạy `Course::truncate()` để xóa sạch bảng `courses` trong `db_bai06` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `courses` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`courses/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `CourseController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Course` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai06.courses` → redirect về `courses.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
