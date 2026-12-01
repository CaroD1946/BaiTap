# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 33: Hệ thống quản lý dự án phần mềm

- **File đề bài PDF:** `De_Bai_33.pdf`
- **Database phpMyAdmin:** `db_bai33` | **Bảng:** `projects` | **Model:** `Project` | **Controller:** `ProjectController`

---

### [Đề - Câu 1. Tạo ứng dụng Laravel, thiết lập cơ sở dữ liệu và xác định các thư mục cần thiết.] → Thầy hỏi: Cấu hình kết nối DB `db_bai33` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai33`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ProjectController.php`), Model (`app/Models/Project.php`), View (`resources/views/projects/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_projects_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách dự án, chi tiết, tạo mới và cập nhật dự án.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('projects', ProjectController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ProjectController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ProjectController xử lý danh sách và chi tiết dự án.] → Thầy hỏi: Mở `ProjectController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ProjectController.php`: `index(Request $request)` truy vấn bảng `projects` bằng Eloquent (`Project::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `projects.index`. `show($id)` dùng `Project::findOrFail($id)` lấy 1 bản ghi trả về `projects.show`. `create()` trả về form `projects.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị thời gian và trạng thái dự án.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/projects/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai33` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên dự án bắt buộc, ngày hợp lệ và hạn hoàn thành không trước ngày bắt đầu.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ProjectController.php`. Bài này kiểm tra các cột: `project_name` (`required|string|max:200`), `leader_name` (`required|string|max:100`), `start_date` (`required|date`), `deadline` (`required|date`), `budget` (`required|numeric|min:0`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Project; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai33` → `projects`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `projects` trong `db_bai33` được tạo từ `database/migrations/2026_01_01_000000_create_projects_table.php` gồm các cột: `project_name` (string), `leader_name` (string), `start_date` (date), `deadline` (date), `budget` (double), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Project.php` gắn `$table = 'projects'` và `$guarded = []` để hàm `store()` gọi `Project::create($validated)` (INSERT vào `db_bai33.projects`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc dự án theo trạng thái và hạn hoàn thành.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ProjectController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `project_name`, `leader_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('projects', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware xác thực; kiểm tra quyền của trưởng nhóm khi cập nhật dự án và bảo vệ dữ liệu quản trị.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ProjectController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `projects` trong `db_bai33`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai33` → bảng `projects` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Project::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ProjectController`: chạy `Project::truncate()` để xóa sạch bảng `projects` trong `db_bai33` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `projects` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`projects/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ProjectController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Project` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai33.projects` → redirect về `projects.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
