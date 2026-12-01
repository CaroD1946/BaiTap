# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 18: Hệ thống quản lý phiếu bảo hành

- **File đề bài PDF:** `De_Bai_18.pdf`
- **Database phpMyAdmin:** `db_bai18` | **Bảng:** `warranties` | **Model:** `Warranty` | **Controller:** `WarrantyController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và thiết lập cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai18` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai18`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/WarrantyController.php`), Model (`app/Models/Warranty.php`), View (`resources/views/warranties/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_warranties_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách phiếu, tạo phiếu, chi tiết và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('warranties', WarrantyController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `WarrantyController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo WarrantyController xử lý danh sách và chi tiết phiếu bảo hành.] → Thầy hỏi: Mở `WarrantyController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/WarrantyController.php`: `index(Request $request)` truy vấn bảng `warranties` bằng Eloquent (`Warranty::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `warranties.index`. `show($id)` dùng `Warranty::findOrFail($id)` lấy 1 bản ghi trả về `warranties.show`. `create()` trả về form `warranties.create`.

---

### [Đề - Câu 4. Tạo View Blade hiển thị mã phiếu, sản phẩm, khách hàng và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/warranties/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai18` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã phiếu duy nhất, thông tin khách hàng bắt buộc, ngày tiếp nhận hợp lệ và trạng thái được phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `WarrantyController.php`. Bài này kiểm tra các cột: `warranty_code` (`required|string|max:30`), `product_name` (`required|string|max:200`), `customer_name` (`required|string|max:100`), `received_date` (`required|date`), `status` (`required|string`), `issue_description` (`required|string|min:5`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Warranty; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai18` → `warranties`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `warranties` trong `db_bai18` được tạo từ `database/migrations/2026_01_01_000000_create_warranties_table.php` gồm các cột: `warranty_code` (string), `product_name` (string), `customer_name` (string), `received_date` (date), `status` (string), `issue_description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Warranty.php` gắn `$table = 'warranties'` và `$guarded = []` để hàm `store()` gọi `Warranty::create($validated)` (INSERT vào `db_bai18.warranties`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc phiếu theo trạng thái và thời gian tiếp nhận.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `WarrantyController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `warranty_code`, `product_name`, `customer_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('warranties', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng cập nhật bằng Middleware; kiểm thử chuyển trạng thái và xử lý yêu cầu không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `WarrantyController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `warranties` trong `db_bai18`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai18` → bảng `warranties` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Warranty::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `WarrantyController`: chạy `Warranty::truncate()` để xóa sạch bảng `warranties` trong `db_bai18` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `warranties` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`warranties/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `WarrantyController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Warranty` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai18.warranties` → redirect về `warranties.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
