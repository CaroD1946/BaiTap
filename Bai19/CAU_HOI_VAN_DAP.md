# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 19: Hệ thống quản lý tuyển dụng

- **File đề bài PDF:** `De_Bai_19.pdf`
- **Database phpMyAdmin:** `db_bai19` | **Bảng:** `jobs` | **Model:** `Job` | **Controller:** `JobController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai19` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai19`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/JobController.php`), Model (`app/Models/Job.php`), View (`resources/views/jobs/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_jobs_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách tin tuyển dụng, chi tiết, tạo mới và cập nhật tin.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('jobs', JobController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `JobController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo JobController xử lý danh sách và chi tiết tin tuyển dụng.] → Thầy hỏi: Mở `JobController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/JobController.php`: `index(Request $request)` truy vấn bảng `jobs` bằng Eloquent (`Job::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `jobs.index`. `show($id)` dùng `Job::findOrFail($id)` lấy 1 bản ghi trả về `jobs.show`. `create()` trả về form `jobs.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị chức danh, mức lương, hạn ứng tuyển và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/jobs/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai19` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation chức danh và mô tả bắt buộc, mức lương không âm, hạn ứng tuyển hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `JobController.php`. Bài này kiểm tra các cột: `job_title` (`required|string|max:200`), `department` (`required|string`), `salary_range` (`required|string|max:100`), `deadline` (`required|date`), `status` (`required|string`), `requirements` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Job; triển khai CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai19` → `jobs`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `jobs` trong `db_bai19` được tạo từ `database/migrations/2026_01_01_000000_create_jobs_table.php` gồm các cột: `job_title` (string), `department` (string), `salary_range` (string), `deadline` (date), `status` (string), `requirements` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Job.php` gắn `$table = 'jobs'` và `$guarded = []` để hàm `store()` gọi `Job::create($validated)` (INSERT vào `db_bai19.jobs`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc tin đang tuyển dụng và tìm kiếm theo chức danh.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `JobController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `job_title`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('jobs', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ trang quản trị; kiểm thử tin hết hạn và quyền cập nhật tin tuyển dụng.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `JobController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `jobs` trong `db_bai19`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai19` → bảng `jobs` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Job::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `JobController`: chạy `Job::truncate()` để xóa sạch bảng `jobs` trong `db_bai19` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `jobs` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`jobs/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `JobController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Job` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai19.jobs` → redirect về `jobs.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
