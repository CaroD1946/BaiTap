# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 16: Hệ thống quản lý danh mục sản phẩm

- **File đề bài PDF:** `De_Bai_16.pdf`
- **Database phpMyAdmin:** `db_bai16` | **Bảng:** `categories` | **Model:** `Category` | **Controller:** `CategoryController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và thiết lập cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai16` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai16`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/CategoryController.php`), Model (`app/Models/Category.php`), View (`resources/views/categories/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_categories_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách danh mục, tạo, lưu, chỉnh sửa và cập nhật danh mục.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('categories', CategoryController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `CategoryController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo CategoryController xử lý danh sách và chi tiết danh mục.] → Thầy hỏi: Mở `CategoryController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/CategoryController.php`: `index(Request $request)` truy vấn bảng `categories` bằng Eloquent (`Category::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `categories.index`. `show($id)` dùng `Category::findOrFail($id)` lấy 1 bản ghi trả về `categories.show`. `create()` trả về form `categories.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị danh mục và trạng thái hoạt động.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/categories/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai16` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên danh mục bắt buộc, giới hạn độ dài và kiểm tra tính duy nhất.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `CategoryController.php`. Bài này kiểm tra các cột: `category_code` (`required|string|max:30`), `name` (`required|string|max:150`), `display_order` (`required|integer|min:1`), `status` (`required|string`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Category; xây dựng quan hệ một-nhiều với Model Product và triển khai truy vấn danh mục cùng sản phẩm.] → Thầy hỏi: Mở phpMyAdmin (`db_bai16` → `categories`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `categories` trong `db_bai16` được tạo từ `database/migrations/2026_01_01_000000_create_categories_table.php` gồm các cột: `category_code` (string), `name` (string), `display_order` (integer), `status` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Category.php` gắn `$table = 'categories'` và `$guarded = []` để hàm `store()` gọi `Category::create($validated)` (INSERT vào `db_bai16.categories`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder thống kê số sản phẩm thuộc từng danh mục.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `CategoryController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `category_code`, `name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('categories', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm tra điều kiện trước khi xóa danh mục có sản phẩm liên quan.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `CategoryController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `categories` trong `db_bai16`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai16` → bảng `categories` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Category::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `CategoryController`: chạy `Category::truncate()` để xóa sạch bảng `categories` trong `db_bai16` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `categories` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`categories/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `CategoryController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Category` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai16.categories` → redirect về `categories.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
