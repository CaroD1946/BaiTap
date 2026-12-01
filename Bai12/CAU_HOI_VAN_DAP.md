# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 12: Hệ thống quản lý sự kiện

- **File đề bài PDF:** `De_Bai_12.pdf`
- **Database phpMyAdmin:** `db_bai12` | **Bảng:** `events` | **Model:** `Event` | **Controller:** `EventController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai12` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai12`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/EventController.php`), Model (`app/Models/Event.php`), View (`resources/views/events/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_events_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách, chi tiết, tạo mới và cập nhật sự kiện.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('events', EventController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `EventController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo EventController xử lý danh sách và chi tiết sự kiện.] → Thầy hỏi: Mở `EventController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/EventController.php`: `index(Request $request)` truy vấn bảng `events` bằng Eloquent (`Event::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `events.index`. `show($id)` dùng `Event::findOrFail($id)` lấy 1 bản ghi trả về `events.show`. `create()` trả về form `events.create`.

---

### [Đề - Câu 4. Tạo View Blade hiển thị sự kiện theo thời gian và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/events/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai12` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên sự kiện, địa điểm bắt buộc; thời gian hợp lệ; số chỗ là số nguyên dương.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `EventController.php`. Bài này kiểm tra các cột: `event_name` (`required|string|max:200`), `location` (`required|string|max:200`), `event_date` (`required|date`), `capacity` (`required|integer|min:1`), `status` (`required|string`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Event; thực hiện CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai12` → `events`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `events` trong `db_bai12` được tạo từ `database/migrations/2026_01_01_000000_create_events_table.php` gồm các cột: `event_name` (string), `location` (string), `event_date` (date), `capacity` (integer), `status` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Event.php` gắn `$table = 'events'` và `$guarded = []` để hàm `store()` gọi `Event::create($validated)` (INSERT vào `db_bai12.events`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Lưu ảnh quảng bá bằng File Storage và dùng Query Builder lọc các sự kiện sắp diễn ra.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `EventController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `event_name`, `location`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('events', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản trị; kiểm thử tạo sự kiện với thời gian không hợp lệ và hoàn thiện luồng xử lý.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `EventController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `events` trong `db_bai12`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai12` → bảng `events` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Event::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `EventController`: chạy `Event::truncate()` để xóa sạch bảng `events` trong `db_bai12` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `events` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`events/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `EventController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Event` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai12.events` → redirect về `events.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
