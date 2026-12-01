# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 08: Hệ thống quản lý phòng trọ

- **File đề bài PDF:** `De_Bai_08.pdf`
- **Database phpMyAdmin:** `db_bai08` | **Bảng:** `rooms` | **Model:** `Room` | **Controller:** `RoomController`

---

### [Đề - Câu 1. Tạo dự án Laravel, cấu hình kết nối cơ sở dữ liệu và chuẩn bị môi trường chạy ứng dụng.] → Thầy hỏi: Cấu hình kết nối DB `db_bai08` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai08`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/RoomController.php`), Model (`app/Models/Room.php`), View (`resources/views/rooms/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_rooms_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách phòng, chi tiết phòng, tạo mới và cập nhật thông tin phòng.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('rooms', RoomController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `RoomController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo RoomController và triển khai chức năng danh sách, chi tiết và tạo phòng.] → Thầy hỏi: Mở `RoomController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/RoomController.php`: `index(Request $request)` truy vấn bảng `rooms` bằng Eloquent (`Room::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `rooms.index`. `show($id)` dùng `Room::findOrFail($id)` lấy 1 bản ghi trả về `rooms.show`. `create()` trả về form `rooms.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị giá thuê, diện tích và trạng thái phòng.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/rooms/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai08` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation diện tích và giá thuê phải lớn hơn 0; trạng thái phải thuộc danh sách cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `RoomController.php`. Bài này kiểm tra các cột: `room_code` (`required|string|max:30`), `room_type` (`required|string`), `area_m2` (`required|numeric|min:5`), `rent_price` (`required|numeric|min:0`), `status` (`required|string`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Room; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai08` → `rooms`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `rooms` trong `db_bai08` được tạo từ `database/migrations/2026_01_01_000000_create_rooms_table.php` gồm các cột: `room_code` (string), `room_type` (string), `area_m2` (double), `rent_price` (double), `status` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Room.php` gắn `$table = 'rooms'` và `$guarded = []` để hàm `store()` gọi `Room::create($validated)` (INSERT vào `db_bai08.rooms`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc phòng theo khoảng giá và chỉ hiển thị phòng còn trống cho khách.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `RoomController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `room_code`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('rooms', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ các chức năng của chủ nhà; kiểm thử cập nhật trạng thái phòng và truy cập trái phép.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `RoomController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `rooms` trong `db_bai08`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai08` → bảng `rooms` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Room::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `RoomController`: chạy `Room::truncate()` để xóa sạch bảng `rooms` trong `db_bai08` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `rooms` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`rooms/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `RoomController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Room` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai08.rooms` → redirect về `rooms.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
