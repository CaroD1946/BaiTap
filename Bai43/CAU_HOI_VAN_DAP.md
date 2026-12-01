# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 43: Hệ thống quản lý tin bất động sản

- **File đề bài PDF:** `De_Bai_43.pdf`
- **Database phpMyAdmin:** `db_bai43` | **Bảng:** `real_estates` | **Model:** `RealEstate` | **Controller:** `RealEstateController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai43` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai43`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/RealEstateController.php`), Model (`app/Models/RealEstate.php`), View (`resources/views/real_estates/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_real_estates_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách tin, chi tiết, tạo mới và cập nhật tin bất động sản.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('real_estates', RealEstateController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `RealEstateController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo RealEstateController xử lý danh sách và chi tiết tin.] → Thầy hỏi: Mở `RealEstateController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/RealEstateController.php`: `index(Request $request)` truy vấn bảng `real_estates` bằng Eloquent (`RealEstate::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `real_estates.index`. `show($id)` dùng `RealEstate::findOrFail($id)` lấy 1 bản ghi trả về `real_estates.show`. `create()` trả về form `real_estates.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị địa chỉ, diện tích, giá bán và ảnh đại diện.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/real_estates/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai43` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tiêu đề và địa chỉ bắt buộc, diện tích và giá bán dương, ảnh đúng định dạng.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `RealEstateController.php`. Bài này kiểm tra các cột: `title` (`required|string|max:200`), `property_type` (`required|string`), `address` (`required|string|max:255`), `area_m2` (`required|numeric|min:10`), `price_billion` (`required|numeric|min:0.1`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model RealEstate; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai43` → `real_estates`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `real_estates` trong `db_bai43` được tạo từ `database/migrations/2026_01_01_000000_create_real_estates_table.php` gồm các cột: `title` (string), `property_type` (string), `address` (string), `area_m2` (double), `price_billion` (double), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/RealEstate.php` gắn `$table = 'real_estates'` và `$guarded = []` để hàm `store()` gọi `RealEstate::create($validated)` (INSERT vào `db_bai43.real_estates`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Lưu ảnh bằng File Storage; sử dụng Query Builder lọc theo loại bất động sản, diện tích và khoảng giá.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `RealEstateController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `title`, `address`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('real_estates', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử tải ảnh và cập nhật tin đăng.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `RealEstateController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `real_estates` trong `db_bai43`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai43` → bảng `real_estates` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `RealEstate::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `RealEstateController`: chạy `RealEstate::truncate()` để xóa sạch bảng `real_estates` trong `db_bai43` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `real_estates` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`real_estates/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `RealEstateController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model RealEstate` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai43.real_estates` → redirect về `real_estates.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
