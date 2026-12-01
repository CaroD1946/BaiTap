# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 29: Hệ thống quản lý đăng ký học phần

- **File đề bài PDF:** `De_Bai_29.pdf`
- **Database phpMyAdmin:** `db_bai29` | **Bảng:** `course_sections` | **Model:** `CourseSection` | **Controller:** `CourseSectionController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai29` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai29`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/CourseSectionController.php`), Model (`app/Models/CourseSection.php`), View (`resources/views/course_sections/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_course_sections_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách học phần, chi tiết, tạo mới và cập nhật học phần.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('course_sections', CourseSectionController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `CourseSectionController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo CourseRegistrationController xử lý danh sách và chi tiết học phần.] → Thầy hỏi: Mở `CourseSectionController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/CourseSectionController.php`: `index(Request $request)` truy vấn bảng `course_sections` bằng Eloquent (`CourseSection::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `course_sections.index`. `show($id)` dùng `CourseSection::findOrFail($id)` lấy 1 bản ghi trả về `course_sections.show`. `create()` trả về form `course_sections.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị mã học phần, tên học phần, tín chỉ và số chỗ còn lại.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/course_sections/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai29` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã học phần duy nhất, tên bắt buộc, số tín chỉ và số chỗ là số nguyên dương.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `CourseSectionController.php`. Bài này kiểm tra các cột: `section_code` (`required|string|max:30`), `course_name` (`required|string|max:150`), `lecturer` (`required|string|max:100`), `credits` (`required|integer|between:1,5`), `max_students` (`required|integer|min:10`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model CourseSection; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai29` → `course_sections`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `course_sections` trong `db_bai29` được tạo từ `database/migrations/2026_01_01_000000_create_course_sections_table.php` gồm các cột: `section_code` (string), `course_name` (string), `lecturer` (string), `credits` (integer), `max_students` (integer), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/CourseSection.php` gắn `$table = 'course_sections'` và `$guarded = []` để hàm `store()` gọi `CourseSection::create($validated)` (INSERT vào `db_bai29.course_sections`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm học phần theo tên, số tín chỉ và số chỗ còn lại.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `CourseSectionController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `section_code`, `course_name`, `lecturer`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('course_sections', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử cập nhật số chỗ và dữ liệu đầu vào không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `CourseSectionController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `course_sections` trong `db_bai29`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai29` → bảng `course_sections` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `CourseSection::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `CourseSectionController`: chạy `CourseSection::truncate()` để xóa sạch bảng `course_sections` trong `db_bai29` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `course_sections` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`course_sections/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `CourseSectionController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model CourseSection` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai29.course_sections` → redirect về `course_sections.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
