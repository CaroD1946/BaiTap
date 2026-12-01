# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 13: Hệ thống quản lý bài tập trực tuyến

- **File đề bài PDF:** `De_Bai_13.pdf`
- **Database phpMyAdmin:** `db_bai13` | **Bảng:** `assignments` | **Model:** `Assignment` | **Controller:** `AssignmentController`

---

### [Đề - Câu 1. Tạo dự án Laravel và thiết lập cơ sở dữ liệu cho bài tập trực tuyến.] → Thầy hỏi: Cấu hình kết nối DB `db_bai13` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai13`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/AssignmentController.php`), Model (`app/Models/Assignment.php`), View (`resources/views/assignments/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_assignments_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách bài tập, chi tiết, tạo mới và cập nhật bài tập.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('assignments', AssignmentController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `AssignmentController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo AssignmentController xử lý danh sách, chi tiết và tạo bài tập.] → Thầy hỏi: Mở `AssignmentController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/AssignmentController.php`: `index(Request $request)` truy vấn bảng `assignments` bằng Eloquent (`Assignment::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `assignments.index`. `show($id)` dùng `Assignment::findOrFail($id)` lấy 1 bản ghi trả về `assignments.show`. `create()` trả về form `assignments.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị nội dung, hạn nộp và liên kết tải tệp đính kèm.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/assignments/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai13` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tiêu đề và nội dung bắt buộc, hạn nộp hợp lệ, tệp đúng định dạng và dung lượng quy định.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `AssignmentController.php`. Bài này kiểm tra các cột: `title` (`required|string|max:200`), `course_name` (`required|string`), `deadline` (`required|date`), `max_score` (`required|numeric|between:1,10`), `status` (`required|string`), `content` (`required|string|min:10`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Assignment; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai13` → `assignments`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `assignments` trong `db_bai13` được tạo từ `database/migrations/2026_01_01_000000_create_assignments_table.php` gồm các cột: `title` (string), `course_name` (string), `deadline` (date), `max_score` (double), `status` (string), `content` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Assignment.php` gắn `$table = 'assignments'` và `$guarded = []` để hàm `store()` gọi `Assignment::create($validated)` (INSERT vào `db_bai13.assignments`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Lưu tệp bằng File Storage; sử dụng Query Builder lọc bài tập theo hạn nộp.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `AssignmentController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `title`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('assignments', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng tạo và cập nhật bằng Middleware; kiểm thử quyền truy cập và xử lý tệp không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `AssignmentController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `assignments` trong `db_bai13`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai13` → bảng `assignments` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Assignment::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `AssignmentController`: chạy `Assignment::truncate()` để xóa sạch bảng `assignments` trong `db_bai13` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `assignments` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`assignments/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `AssignmentController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Assignment` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai13.assignments` → redirect về `assignments.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
