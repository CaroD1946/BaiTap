# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 05: Hệ thống quản lý đơn hàng

- **File đề bài PDF:** `De_Bai_05.pdf`
- **Database phpMyAdmin:** `db_bai05` | **Bảng:** `orders` | **Model:** `Order` | **Controller:** `OrderController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình kết nối cơ sở dữ liệu để triển khai hệ thống quản lý đơn hàng.] → Thầy hỏi: Cấu hình kết nối DB `db_bai05` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai05`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/OrderController.php`), Model (`app/Models/Order.php`), View (`resources/views/orders/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_orders_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách đơn hàng, chi tiết đơn hàng, tạo đơn và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('orders', OrderController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `OrderController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo OrderController; triển khai danh sách đơn hàng, chi tiết đơn hàng và biểu mẫu tạo đơn.] → Thầy hỏi: Mở `OrderController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/OrderController.php`: `index(Request $request)` truy vấn bảng `orders` bằng Eloquent (`Order::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `orders.index`. `show($id)` dùng `Order::findOrFail($id)` lấy 1 bản ghi trả về `orders.show`. `create()` trả về form `orders.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị mã đơn, khách hàng, tổng tiền và trạng thái bằng cấu trúc điều kiện.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/orders/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai05` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Xử lý Request và Validation: khách hàng, địa chỉ bắt buộc; tổng tiền không âm; trạng thái thuộc danh sách cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `OrderController.php`. Bài này kiểm tra các cột: `order_code` (`required|string|max:50`), `customer_name` (`required|string|max:150`), `shipping_address` (`required|string|max:255`), `total_amount` (`required|numeric|min:0`), `status` (`required|string`), `order_date` (`required|date`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Order; thực hiện thêm, sửa và truy vấn đơn hàng bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai05` → `orders`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `orders` trong `db_bai05` được tạo từ `database/migrations/2026_01_01_000000_create_orders_table.php` gồm các cột: `order_code` (string), `customer_name` (string), `shipping_address` (string), `total_amount` (double), `status` (string), `order_date` (date) + `id`, `created_at`, `updated_at`. Model `app/Models/Order.php` gắn `$table = 'orders'` và `$guarded = []` để hàm `store()` gọi `Order::create($validated)` (INSERT vào `db_bai05.orders`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc đơn hàng theo trạng thái và sắp xếp theo thời gian tạo.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `OrderController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `order_code`, `customer_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('orders', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware cho khu vực quản trị; hoàn thiện cập nhật trạng thái và kiểm thử trường hợp gửi trạng thái không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `OrderController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `orders` trong `db_bai05`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai05` → bảng `orders` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Order::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `OrderController`: chạy `Order::truncate()` để xóa sạch bảng `orders` trong `db_bai05` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `orders` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`orders/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `OrderController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Order` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai05.orders` → redirect về `orders.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
