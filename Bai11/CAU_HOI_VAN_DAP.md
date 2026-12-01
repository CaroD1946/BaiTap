# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 11: Hệ thống quản lý công việc

- **File đề bài PDF:** `De_Bai_11.pdf`
- **Database phpMyAdmin:** `db_bai11` | **Bảng:** `tasks` | **Model:** `Task` | **Controller:** `TaskController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình cơ sở dữ liệu cho hệ thống công việc.] → Thầy hỏi: Cấu hình kết nối DB `db_bai11` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai11`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/TaskController.php`), Model (`app/Models/Task.php`), View (`resources/views/tasks/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_tasks_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách, tạo, chi tiết, cập nhật trạng thái và chỉnh sửa công việc.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('tasks', TaskController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `TaskController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo TaskController xử lý danh sách, chi tiết và tạo công việc.] → Thầy hỏi: Mở `TaskController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/TaskController.php`: `index(Request $request)` truy vấn bảng `tasks` bằng Eloquent (`Task::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `tasks.index`. `show($id)` dùng `Task::findOrFail($id)` lấy 1 bản ghi trả về `tasks.show`. `create()` trả về form `tasks.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị hạn hoàn thành và trạng thái công việc bằng điều kiện.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/tasks/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai11` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tiêu đề bắt buộc, hạn hoàn thành hợp lệ và trạng thái thuộc tập giá trị cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `TaskController.php`. Bài này kiểm tra các cột: `title` (`required|string|max:200`), `assignee` (`required|string|max:100`), `priority` (`required|string`), `due_date` (`required|date`), `status` (`required|string`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Task; triển khai CRUD và truy vấn công việc bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai11` → `tasks`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `tasks` trong `db_bai11` được tạo từ `database/migrations/2026_01_01_000000_create_tasks_table.php` gồm các cột: `title` (string), `assignee` (string), `priority` (string), `due_date` (date), `status` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Task.php` gắn `$table = 'tasks'` và `$guarded = []` để hàm `store()` gọi `Task::create($validated)` (INSERT vào `db_bai11.tasks`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc công việc theo trạng thái, hạn hoàn thành và sắp xếp theo hạn gần nhất.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `TaskController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `title`, `assignee`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('tasks', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Sử dụng Middleware yêu cầu đăng nhập; kiểm tra người dùng chỉ được sửa công việc thuộc phạm vi được giao theo quy tắc phân quyền của hệ thống.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `TaskController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `tasks` trong `db_bai11`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai11` → bảng `tasks` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Task::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `TaskController`: chạy `Task::truncate()` để xóa sạch bảng `tasks` trong `db_bai11` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `tasks` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`tasks/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `TaskController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Task` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai11.tasks` → redirect về `tasks.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
