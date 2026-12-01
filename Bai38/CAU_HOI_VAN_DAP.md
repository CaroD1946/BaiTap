# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 38: Hệ thống quản lý đặt phòng khách sạn

- **File đề bài PDF:** `De_Bai_38.pdf`
- **Database phpMyAdmin:** `db_bai38` | **Bảng:** `bookings` | **Model:** `Booking` | **Controller:** `BookingController`

---

### [Đề - Câu 1. Khởi tạo ứng dụng Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai38` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai38`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/BookingController.php`), Model (`app/Models/Booking.php`), View (`resources/views/bookings/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_bookings_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách phòng, chi tiết phòng, tạo đặt phòng và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('bookings', BookingController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `BookingController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo BookingController xử lý danh sách và chi tiết đặt phòng.] → Thầy hỏi: Mở `BookingController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/BookingController.php`: `index(Request $request)` truy vấn bảng `bookings` bằng Eloquent (`Booking::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `bookings.index`. `show($id)` dùng `Booking::findOrFail($id)` lấy 1 bản ghi trả về `bookings.show`. `create()` trả về form `bookings.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị thông tin phòng, ngày nhận và ngày trả phòng.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/bookings/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai38` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation ngày nhận và ngày trả phòng hợp lệ; ngày trả phải sau ngày nhận; thông tin khách bắt buộc.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `BookingController.php`. Bài này kiểm tra các cột: `booking_code` (`required|string|max:30`), `guest_name` (`required|string|max:100`), `room_type` (`required|string`), `checkin_date` (`required|date`), `checkout_date` (`required|date`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Booking; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai38` → `bookings`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `bookings` trong `db_bai38` được tạo từ `database/migrations/2026_01_01_000000_create_bookings_table.php` gồm các cột: `booking_code` (string), `guest_name` (string), `room_type` (string), `checkin_date` (date), `checkout_date` (date), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Booking.php` gắn `$table = 'bookings'` và `$guarded = []` để hàm `store()` gọi `Booking::create($validated)` (INSERT vào `db_bai38.bookings`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc đặt phòng theo khoảng thời gian và trạng thái.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `BookingController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `booking_code`, `guest_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('bookings', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ trang quản trị; kiểm thử dữ liệu ngày sai và xử lý trạng thái đặt phòng.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `BookingController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `bookings` trong `db_bai38`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai38` → bảng `bookings` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Booking::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `BookingController`: chạy `Booking::truncate()` để xóa sạch bảng `bookings` trong `db_bai38` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `bookings` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`bookings/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `BookingController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Booking` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai38.bookings` → redirect về `bookings.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
