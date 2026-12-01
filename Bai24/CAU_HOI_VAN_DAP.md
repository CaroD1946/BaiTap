# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 24: Hệ thống quản lý thiết bị

- **File đề bài PDF:** `De_Bai_24.pdf`
- **Database phpMyAdmin:** `db_bai24` | **Bảng:** `equipments` | **Model:** `Equipment` | **Controller:** `EquipmentController`

---

### [Đề - Câu 1. Tạo dự án Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai24` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai24`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/EquipmentController.php`), Model (`app/Models/Equipment.php`), View (`resources/views/equipments/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_equipments_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách thiết bị, chi tiết, tạo mới và cập nhật thiết bị.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('equipments', EquipmentController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `EquipmentController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo EquipmentController xử lý danh sách và chi tiết thiết bị.] → Thầy hỏi: Mở `EquipmentController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/EquipmentController.php`: `index(Request $request)` truy vấn bảng `equipments` bằng Eloquent (`Equipment::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `equipments.index`. `show($id)` dùng `Equipment::findOrFail($id)` lấy 1 bản ghi trả về `equipments.show`. `create()` trả về form `equipments.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị thiết bị và trạng thái sử dụng.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/equipments/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai24` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã thiết bị duy nhất, tên bắt buộc, ngày mua hợp lệ và trạng thái cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `EquipmentController.php`. Bài này kiểm tra các cột: `equipment_code` (`required|string|max:30`), `name` (`required|string|max:150`), `category` (`required|string`), `purchase_date` (`required|date`), `condition_status` (`required|string`), `notes` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Equipment; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai24` → `equipments`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `equipments` trong `db_bai24` được tạo từ `database/migrations/2026_01_01_000000_create_equipments_table.php` gồm các cột: `equipment_code` (string), `name` (string), `category` (string), `purchase_date` (date), `condition_status` (string), `notes` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Equipment.php` gắn `$table = 'equipments'` và `$guarded = []` để hàm `store()` gọi `Equipment::create($validated)` (INSERT vào `db_bai24.equipments`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc thiết bị theo phòng và trạng thái.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `EquipmentController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `equipment_code`, `name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('equipments', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử việc cập nhật trạng thái và xử lý mã thiết bị trùng.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `EquipmentController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `equipments` trong `db_bai24`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai24` → bảng `equipments` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Equipment::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `EquipmentController`: chạy `Equipment::truncate()` để xóa sạch bảng `equipments` trong `db_bai24` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `equipments` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`equipments/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `EquipmentController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Equipment` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai24.equipments` → redirect về `equipments.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
