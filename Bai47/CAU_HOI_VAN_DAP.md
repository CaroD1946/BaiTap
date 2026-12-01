# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 47: Hệ thống quản lý đăng ký dịch vụ

- **File đề bài PDF:** `De_Bai_47.pdf`
- **Database phpMyAdmin:** `db_bai47` | **Bảng:** `services` | **Model:** `Service` | **Controller:** `ServiceController`

---

### [Đề - Câu 1. Tạo ứng dụng Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai47` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai47`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ServiceController.php`), Model (`app/Models/Service.php`), View (`resources/views/services/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_services_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách dịch vụ, chi tiết dịch vụ, tạo đăng ký và quản lý đăng ký.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('services', ServiceController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ServiceController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ServiceController hoặc Controller phù hợp để xử lý danh sách dịch vụ và yêu cầu đăng ký.] → Thầy hỏi: Mở `ServiceController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ServiceController.php`: `index(Request $request)` truy vấn bảng `services` bằng Eloquent (`Service::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `services.index`. `show($id)` dùng `Service::findOrFail($id)` lấy 1 bản ghi trả về `services.show`. `create()` trả về form `services.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị dịch vụ và biểu mẫu đăng ký.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/services/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai47` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên dịch vụ, thông tin khách hàng và dữ liệu đăng ký; giá dịch vụ không âm.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ServiceController.php`. Bài này kiểm tra các cột: `service_code` (`required|string|max:30`), `service_name` (`required|string|max:150`), `service_type` (`required|string`), `price` (`required|numeric|min:0`), `duration_months` (`required|string`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Service và ServiceRegistration; triển khai quan hệ một-nhiều và lưu đăng ký bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai47` → `services`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `services` trong `db_bai47` được tạo từ `database/migrations/2026_01_01_000000_create_services_table.php` gồm các cột: `service_code` (string), `service_name` (string), `service_type` (string), `price` (double), `duration_months` (string), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Service.php` gắn `$table = 'services'` và `$guarded = []` để hàm `store()` gọi `Service::create($validated)` (INSERT vào `db_bai47.services`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc đăng ký theo dịch vụ và trạng thái xử lý.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ServiceController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `service_code`, `service_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('services', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ khu vực quản trị; kiểm thử đăng ký và quyền cập nhật trạng thái.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ServiceController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `services` trong `db_bai47`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai47` → bảng `services` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Service::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ServiceController`: chạy `Service::truncate()` để xóa sạch bảng `services` trong `db_bai47` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `services` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`services/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ServiceController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Service` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai47.services` → redirect về `services.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
