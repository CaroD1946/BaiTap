# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 02: Hệ thống quản lý sản phẩm

- **File đề bài PDF:** `De_Bai_02.pdf`
- **Database phpMyAdmin:** `db_bai02` | **Bảng:** `products` | **Model:** `Product` | **Controller:** `ProductController`

---

### [Đề - Câu 1. Khởi tạo và chạy dự án Laravel; thiết lập kết nối MySQL và xác định cấu trúc thư mục cần sử dụng.] → Thầy hỏi: Cấu hình kết nối DB `db_bai02` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai02`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ProductController.php`), Model (`app/Models/Product.php`), View (`resources/views/products/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_products_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách sản phẩm, tạo mới, lưu, chi tiết, chỉnh sửa và cập nhật sản phẩm.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('products', ProductController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ProductController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ProductController; triển khai chức năng lấy danh sách, xem chi tiết và hiển thị biểu mẫu tạo sản phẩm.] → Thầy hỏi: Mở `ProductController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ProductController.php`: `index(Request $request)` truy vấn bảng `products` bằng Eloquent (`Product::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `products.index`. `show($id)` dùng `Product::findOrFail($id)` lấy 1 bản ghi trả về `products.show`. `create()` trả về form `products.create`.

---

### [Đề - Câu 4. Xây dựng các View Blade để hiển thị danh sách sản phẩm, giá bán, tồn kho và thông báo kết quả thao tác.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/products/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai02` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Xử lý Request và Validation: tên bắt buộc, giá không âm, số lượng tồn kho là số nguyên không âm.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ProductController.php`. Bài này kiểm tra các cột: `product_code` (`required|string|max:50`), `name` (`required|string|min:3|max:200`), `category` (`required|string`), `price` (`required|numeric|min:0`), `stock` (`required|integer|min:0`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Product; sử dụng Eloquent để thêm, sửa, xóa và truy vấn sản phẩm.] → Thầy hỏi: Mở phpMyAdmin (`db_bai02` → `products`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `products` trong `db_bai02` được tạo từ `database/migrations/2026_01_01_000000_create_products_table.php` gồm các cột: `product_code` (string), `name` (string), `category` (string), `price` (double), `stock` (integer), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Product.php` gắn `$table = 'products'` và `$guarded = []` để hàm `store()` gọi `Product::create($validated)` (INSERT vào `db_bai02.products`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Xây dựng chức năng tải ảnh sản phẩm; lưu ảnh bằng File Storage và hiển thị ảnh trong danh sách.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ProductController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `product_code`, `name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('products', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ các Route quản trị bằng Middleware; kiểm tra quyền sửa, xóa sản phẩm và thử nghiệm trường hợp người chưa đăng nhập truy cập chức năng quản trị.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ProductController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `products` trong `db_bai02`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai02` → bảng `products` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Product::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ProductController`: chạy `Product::truncate()` để xóa sạch bảng `products` trong `db_bai02` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `products` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`products/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ProductController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Product` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai02.products` → redirect về `products.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
