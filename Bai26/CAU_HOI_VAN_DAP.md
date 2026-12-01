# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 26: Hệ thống quản lý cửa hàng điện thoại

- **File đề bài PDF:** `De_Bai_26.pdf`
- **Database phpMyAdmin:** `db_bai26` | **Bảng:** `phones` | **Model:** `Phone` | **Controller:** `PhoneController`

---

### [Đề - Câu 1. Tạo dự án Laravel, khởi chạy ứng dụng và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai26` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai26`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/PhoneController.php`), Model (`app/Models/Phone.php`), View (`resources/views/phones/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_phones_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách điện thoại, chi tiết, tạo mới, lưu và cập nhật sản phẩm.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('phones', PhoneController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `PhoneController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo PhoneController xử lý danh sách, chi tiết và biểu mẫu thêm điện thoại.] → Thầy hỏi: Mở `PhoneController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/PhoneController.php`: `index(Request $request)` truy vấn bảng `phones` bằng Eloquent (`Phone::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `phones.index`. `show($id)` dùng `Phone::findOrFail($id)` lấy 1 bản ghi trả về `phones.show`. `create()` trả về form `phones.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị tên máy, thương hiệu, giá bán và ảnh sản phẩm.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/phones/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai26` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên máy bắt buộc, giá lớn hơn 0, số lượng tồn không âm và ảnh đúng định dạng.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `PhoneController.php`. Bài này kiểm tra các cột: `phone_code` (`required|string|max:30`), `phone_name` (`required|string|max:150`), `brand` (`required|string`), `price` (`required|numeric|min:0`), `storage_gb` (`required|string`), `stock` (`required|integer|min:0`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Phone; thực hiện CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai26` → `phones`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `phones` trong `db_bai26` được tạo từ `database/migrations/2026_01_01_000000_create_phones_table.php` gồm các cột: `phone_code` (string), `phone_name` (string), `brand` (string), `price` (double), `storage_gb` (string), `stock` (integer) + `id`, `created_at`, `updated_at`. Model `app/Models/Phone.php` gắn `$table = 'phones'` và `$guarded = []` để hàm `store()` gọi `Phone::create($validated)` (INSERT vào `db_bai26.phones`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng File Storage lưu ảnh và Query Builder lọc điện thoại theo thương hiệu, khoảng giá.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `PhoneController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `phone_code`, `phone_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('phones', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản trị; kiểm thử dữ liệu không hợp lệ và quyền cập nhật sản phẩm.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `PhoneController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `phones` trong `db_bai26`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai26` → bảng `phones` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Phone::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `PhoneController`: chạy `Phone::truncate()` để xóa sạch bảng `phones` trong `db_bai26` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `phones` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`phones/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `PhoneController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Phone` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai26.phones` → redirect về `phones.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
