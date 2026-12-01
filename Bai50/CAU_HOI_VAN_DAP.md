# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 50: Hệ thống quản lý bán hàng tổng hợp

- **File đề bài PDF:** `De_Bai_50.pdf`
- **Database phpMyAdmin:** `db_bai50` | **Bảng:** `sales_products` | **Model:** `SaleProduct` | **Controller:** `SaleProductController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel, cấu hình kết nối cơ sở dữ liệu, khởi chạy ứng dụng và xác định các thành phần mã nguồn cần thiết.] → Thầy hỏi: Cấu hình kết nối DB `db_bai50` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai50`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/SaleProductController.php`), Model (`app/Models/SaleProduct.php`), View (`resources/views/sales_products/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_sales_products_table.php`).

---

### [Đề - Câu 2. Khai báo các Route cho danh sách sản phẩm, chi tiết sản phẩm, danh sách đơn hàng và cập nhật đơn hàng.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('sales_products', SaleProductController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `SaleProductController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ProductController và OrderController, triển khai chức năng hiển thị danh sách và chi tiết sản phẩm, đơn hàng.] → Thầy hỏi: Mở `SaleProductController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/SaleProductController.php`: `index(Request $request)` truy vấn bảng `sales_products` bằng Eloquent (`SaleProduct::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `sales_products.index`. `show($id)` dùng `SaleProduct::findOrFail($id)` lấy 1 bản ghi trả về `sales_products.show`. `create()` trả về form `sales_products.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade dùng layout chung; hiển thị danh sách sản phẩm, thông tin đơn hàng và thông báo kết quả xử lý.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/sales_products/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai50` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation thông tin sản phẩm và đơn hàng: tên sản phẩm bắt buộc, giá không âm, số lượng hợp lệ, thông tin khách hàng bắt buộc và trạng thái đơn hàng hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `SaleProductController.php`. Bài này kiểm tra các cột: `product_code` (`required|string|max:30`), `name` (`required|string|max:200`), `category` (`required|string`), `price` (`required|numeric|min:0`), `stock` (`required|integer|min:0`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration và Model cho Category, Product, Order; xây dựng quan hệ danh mục–sản phẩm và triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai50` → `sales_products`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `sales_products` trong `db_bai50` được tạo từ `database/migrations/2026_01_01_000000_create_sales_products_table.php` gồm các cột: `product_code` (string), `name` (string), `category` (string), `price` (double), `stock` (integer), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/SaleProduct.php` gắn `$table = 'sales_products'` và `$guarded = []` để hàm `store()` gọi `SaleProduct::create($validated)` (INSERT vào `db_bai50.sales_products`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc sản phẩm theo danh mục, lọc đơn hàng theo trạng thái; sử dụng Collection để xử lý hoặc tổng hợp dữ liệu lấy từ Eloquent.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `SaleProductController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `product_code`, `name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('sales_products', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware xác thực và phân quyền nhân viên quản trị; kiểm thử luồng quản lý sản phẩm, đơn hàng, dữ liệu không hợp lệ và truy cập trái phép.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `SaleProductController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `sales_products` trong `db_bai50`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai50` → bảng `sales_products` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `SaleProduct::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `SaleProductController`: chạy `SaleProduct::truncate()` để xóa sạch bảng `sales_products` trong `db_bai50` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `sales_products` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`sales_products/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `SaleProductController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model SaleProduct` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai50.sales_products` → redirect về `sales_products.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
