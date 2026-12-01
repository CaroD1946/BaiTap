# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 34: Hệ thống quản lý khách hàng

- **File đề bài PDF:** `De_Bai_34.pdf`
- **Database phpMyAdmin:** `db_bai34` | **Bảng:** `customers` | **Model:** `Customer` | **Controller:** `CustomerController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai34` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai34`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/CustomerController.php`), Model (`app/Models/Customer.php`), View (`resources/views/customers/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_customers_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách khách hàng, tạo mới, chi tiết, chỉnh sửa và cập nhật.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('customers', CustomerController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `CustomerController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo CustomerController xử lý danh sách và chi tiết khách hàng.] → Thầy hỏi: Mở `CustomerController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/CustomerController.php`: `index(Request $request)` truy vấn bảng `customers` bằng Eloquent (`Customer::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `customers.index`. `show($id)` dùng `Customer::findOrFail($id)` lấy 1 bản ghi trả về `customers.show`. `create()` trả về form `customers.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị thông tin khách hàng và thông báo kết quả thao tác.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/customers/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai34` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation họ tên bắt buộc, email hợp lệ và duy nhất, số điện thoại và địa chỉ theo quy tắc nhập liệu.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `CustomerController.php`. Bài này kiểm tra các cột: `fullname` (`required|string|max:100`), `phone` (`required|string|max:20`), `email` (`required|email`), `customer_source` (`required|string`), `status` (`required|string`), `address` (`nullable|string|max:255`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Customer; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai34` → `customers`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `customers` trong `db_bai34` được tạo từ `database/migrations/2026_01_01_000000_create_customers_table.php` gồm các cột: `fullname` (string), `phone` (string), `email` (string), `customer_source` (string), `status` (string), `address` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Customer.php` gắn `$table = 'customers'` và `$guarded = []` để hàm `store()` gọi `Customer::create($validated)` (INSERT vào `db_bai34.customers`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm khách hàng theo tên, email và nguồn khách hàng.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `CustomerController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `fullname`, `phone`, `email`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('customers', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử email trùng, cập nhật thông tin và quyền truy cập.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `CustomerController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `customers` trong `db_bai34`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai34` → bảng `customers` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Customer::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `CustomerController`: chạy `Customer::truncate()` để xóa sạch bảng `customers` trong `db_bai34` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `customers` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`customers/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `CustomerController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Customer` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai34.customers` → redirect về `customers.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
