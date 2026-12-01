# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 39: Hệ thống quản lý phương tiện

- **File đề bài PDF:** `De_Bai_39.pdf`
- **Database phpMyAdmin:** `db_bai39` | **Bảng:** `vehicles` | **Model:** `Vehicle` | **Controller:** `VehicleController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai39` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai39`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/VehicleController.php`), Model (`app/Models/Vehicle.php`), View (`resources/views/vehicles/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_vehicles_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách phương tiện, tạo mới, chi tiết và cập nhật phương tiện.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('vehicles', VehicleController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `VehicleController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo VehicleController xử lý danh sách và chi tiết phương tiện.] → Thầy hỏi: Mở `VehicleController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/VehicleController.php`: `index(Request $request)` truy vấn bảng `vehicles` bằng Eloquent (`Vehicle::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `vehicles.index`. `show($id)` dùng `Vehicle::findOrFail($id)` lấy 1 bản ghi trả về `vehicles.show`. `create()` trả về form `vehicles.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị biển số, loại xe, tải trọng và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/vehicles/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai39` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation biển số duy nhất, loại xe bắt buộc, tải trọng dương và ngày đăng kiểm hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `VehicleController.php`. Bài này kiểm tra các cột: `license_plate` (`required|string|max:20`), `vehicle_type` (`required|string`), `payload_tons` (`required|numeric|min:0.5`), `inspection_date` (`required|date`), `status` (`required|string`), `driver_name` (`nullable|string|max:100`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Vehicle; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai39` → `vehicles`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `vehicles` trong `db_bai39` được tạo từ `database/migrations/2026_01_01_000000_create_vehicles_table.php` gồm các cột: `license_plate` (string), `vehicle_type` (string), `payload_tons` (double), `inspection_date` (date), `status` (string), `driver_name` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Vehicle.php` gắn `$table = 'vehicles'` và `$guarded = []` để hàm `store()` gọi `Vehicle::create($validated)` (INSERT vào `db_bai39.vehicles`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc phương tiện theo loại xe, trạng thái và thời gian đăng kiểm.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `VehicleController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `license_plate`, `driver_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('vehicles', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử biển số trùng và cập nhật trạng thái hoạt động.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `VehicleController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `vehicles` trong `db_bai39`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai39` → bảng `vehicles` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Vehicle::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `VehicleController`: chạy `Vehicle::truncate()` để xóa sạch bảng `vehicles` trong `db_bai39` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `vehicles` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`vehicles/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `VehicleController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Vehicle` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai39.vehicles` → redirect về `vehicles.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
