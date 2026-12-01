# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 27: Hệ thống quản lý cửa hàng thời trang

- **File đề bài PDF:** `De_Bai_27.pdf`
- **Database phpMyAdmin:** `db_bai27` | **Bảng:** `fashion_products` | **Model:** `FashionProduct` | **Controller:** `FashionProductController`

---

### [Đề - Câu 1. Khởi tạo ứng dụng Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai27` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai27`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/FashionProductController.php`), Model (`app/Models/FashionProduct.php`), View (`resources/views/fashion_products/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_fashion_products_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách trang phục, chi tiết, tạo mới và cập nhật sản phẩm.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('fashion_products', FashionProductController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `FashionProductController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo FashionProductController xử lý danh sách và chi tiết sản phẩm.] → Thầy hỏi: Mở `FashionProductController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/FashionProductController.php`: `index(Request $request)` truy vấn bảng `fashion_products` bằng Eloquent (`FashionProduct::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `fashion_products.index`. `show($id)` dùng `FashionProduct::findOrFail($id)` lấy 1 bản ghi trả về `fashion_products.show`. `create()` trả về form `fashion_products.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị sản phẩm, kích cỡ, màu sắc và giá bán.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/fashion_products/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai27` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên sản phẩm bắt buộc, giá hợp lệ, kích cỡ và màu sắc thuộc các giá trị được chấp nhận.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `FashionProductController.php`. Bài này kiểm tra các cột: `product_code` (`required|string|max:30`), `name` (`required|string|max:150`), `category` (`required|string`), `size` (`required|string`), `price` (`required|numeric|min:0`), `stock` (`required|integer|min:0`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model FashionProduct; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai27` → `fashion_products`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `fashion_products` trong `db_bai27` được tạo từ `database/migrations/2026_01_01_000000_create_fashion_products_table.php` gồm các cột: `product_code` (string), `name` (string), `category` (string), `size` (string), `price` (double), `stock` (integer) + `id`, `created_at`, `updated_at`. Model `app/Models/FashionProduct.php` gắn `$table = 'fashion_products'` và `$guarded = []` để hàm `store()` gọi `FashionProduct::create($validated)` (INSERT vào `db_bai27.fashion_products`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng File Storage quản lý ảnh và Query Builder lọc theo loại trang phục, kích cỡ, khoảng giá.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `FashionProductController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `product_code`, `name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('fashion_products', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ các Route quản trị bằng Middleware; kiểm thử cập nhật sản phẩm và xử lý dữ liệu sai.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `FashionProductController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `fashion_products` trong `db_bai27`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai27` → bảng `fashion_products` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `FashionProduct::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `FashionProductController`: chạy `FashionProduct::truncate()` để xóa sạch bảng `fashion_products` trong `db_bai27` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `fashion_products` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`fashion_products/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `FashionProductController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model FashionProduct` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai27.fashion_products` → redirect về `fashion_products.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
