# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 03: Hệ thống quản lý sinh viên

- **File đề bài PDF:** `De_Bai_03.pdf`
- **Database phpMyAdmin:** `db_bai03` | **Bảng:** `students` | **Model:** `Student` | **Controller:** `StudentController`

---

### [Đề - Câu 1. Tạo ứng dụng Laravel, cấu hình môi trường và kết nối cơ sở dữ liệu phục vụ quản lý sinh viên.] → Thầy hỏi: Cấu hình kết nối DB `db_bai03` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai03`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/StudentController.php`), Model (`app/Models/Student.php`), View (`resources/views/students/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_students_table.php`).

---

### [Đề - Câu 2. Định nghĩa các Route cho danh sách, tạo mới, lưu, xem chi tiết, chỉnh sửa và cập nhật sinh viên.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('students', StudentController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `StudentController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo StudentController và triển khai các phương thức hiển thị danh sách, chi tiết và biểu mẫu tạo mới.] → Thầy hỏi: Mở `StudentController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/StudentController.php`: `index(Request $request)` truy vấn bảng `students` bằng Eloquent (`Student::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `students.index`. `show($id)` dùng `Student::findOrFail($id)` lấy 1 bản ghi trả về `students.show`. `create()` trả về form `students.create`.

---

### [Đề - Câu 4. Tạo giao diện Blade hiển thị danh sách sinh viên, sử dụng layout chung và hiển thị thông báo thành công hoặc thất bại.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/students/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai03` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Kiểm tra dữ liệu đầu vào: họ tên bắt buộc, email đúng định dạng và không trùng, ngày sinh hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `StudentController.php`. Bài này kiểm tra các cột: `student_code` (`required|string|max:20`), `fullname` (`required|string|min:3|max:100`), `email` (`required|email|max:150`), `birthdate` (`required|date`), `class_name` (`required|string`), `gpa` (`nullable|numeric|between:0,4`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo bảng students, Model Student; triển khai CRUD bằng Eloquent và truy vấn danh sách sinh viên theo tên.] → Thầy hỏi: Mở phpMyAdmin (`db_bai03` → `students`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `students` trong `db_bai03` được tạo từ `database/migrations/2026_01_01_000000_create_students_table.php` gồm các cột: `student_code` (string), `fullname` (string), `email` (string), `birthdate` (date), `class_name` (string), `gpa` (double) + `id`, `created_at`, `updated_at`. Model `app/Models/Student.php` gắn `$table = 'students'` và `$guarded = []` để hàm `store()` gọi `Student::create($validated)` (INSERT vào `db_bai03.students`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder để lọc sinh viên theo lớp học và sắp xếp theo họ tên.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `StudentController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `student_code`, `fullname`, `email`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('students', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản trị; hoàn thiện kiểm thử tạo, sửa, xóa và kiểm tra dữ liệu email trùng lặp.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `StudentController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `students` trong `db_bai03`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai03` → bảng `students` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Student::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `StudentController`: chạy `Student::truncate()` để xóa sạch bảng `students` trong `db_bai03` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `students` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`students/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `StudentController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Student` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai03.students` → redirect về `students.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
