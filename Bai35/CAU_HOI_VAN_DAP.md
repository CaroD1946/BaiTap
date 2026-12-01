# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 35: Hệ thống quản lý phiếu nhập kho

- **File đề bài PDF:** `De_Bai_35.pdf`
- **Database phpMyAdmin:** `db_bai35` | **Bảng:** `stock_receipts` | **Model:** `StockReceipt` | **Controller:** `StockReceiptController`

---

### [Đề - Câu 1. Tạo dự án Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai35` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai35`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/StockReceiptController.php`), Model (`app/Models/StockReceipt.php`), View (`resources/views/stock_receipts/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_stock_receipts_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách phiếu nhập, tạo phiếu, chi tiết và cập nhật phiếu.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('stock_receipts', StockReceiptController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `StockReceiptController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo StockReceiptController xử lý danh sách và chi tiết phiếu nhập.] → Thầy hỏi: Mở `StockReceiptController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/StockReceiptController.php`: `index(Request $request)` truy vấn bảng `stock_receipts` bằng Eloquent (`StockReceipt::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `stock_receipts.index`. `show($id)` dùng `StockReceipt::findOrFail($id)` lấy 1 bản ghi trả về `stock_receipts.show`. `create()` trả về form `stock_receipts.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị mã phiếu, nhà cung cấp, ngày nhập và tổng số lượng.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/stock_receipts/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai35` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã phiếu duy nhất, nhà cung cấp bắt buộc, ngày nhập hợp lệ và số lượng không âm.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `StockReceiptController.php`. Bài này kiểm tra các cột: `receipt_code` (`required|string|max:30`), `supplier_name` (`required|string|max:150`), `receipt_date` (`required|date`), `total_quantity` (`required|integer|min:1`), `total_cost` (`required|numeric|min:0`), `notes` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model StockReceipt; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai35` → `stock_receipts`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `stock_receipts` trong `db_bai35` được tạo từ `database/migrations/2026_01_01_000000_create_stock_receipts_table.php` gồm các cột: `receipt_code` (string), `supplier_name` (string), `receipt_date` (date), `total_quantity` (integer), `total_cost` (double), `notes` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/StockReceipt.php` gắn `$table = 'stock_receipts'` và `$guarded = []` để hàm `store()` gọi `StockReceipt::create($validated)` (INSERT vào `db_bai35.stock_receipts`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc phiếu nhập theo nhà cung cấp và khoảng ngày.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `StockReceiptController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `receipt_code`, `supplier_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('stock_receipts', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng nhập kho bằng Middleware; kiểm thử dữ liệu sai và hoàn thiện cập nhật phiếu nhập.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `StockReceiptController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `stock_receipts` trong `db_bai35`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai35` → bảng `stock_receipts` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `StockReceipt::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `StockReceiptController`: chạy `StockReceipt::truncate()` để xóa sạch bảng `stock_receipts` trong `db_bai35` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `stock_receipts` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`stock_receipts/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `StockReceiptController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model StockReceipt` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai35.stock_receipts` → redirect về `stock_receipts.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
