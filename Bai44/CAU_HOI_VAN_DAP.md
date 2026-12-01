# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 44: Hệ thống quản lý yêu cầu mua hàng

- **File đề bài PDF:** `De_Bai_44.pdf`
- **Database phpMyAdmin:** `db_bai44` | **Bảng:** `purchase_requests` | **Model:** `PurchaseRequest` | **Controller:** `PurchaseRequestController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai44` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai44`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/PurchaseRequestController.php`), Model (`app/Models/PurchaseRequest.php`), View (`resources/views/purchase_requests/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_purchase_requests_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách yêu cầu, tạo yêu cầu, chi tiết và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('purchase_requests', PurchaseRequestController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `PurchaseRequestController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo PurchaseRequestController xử lý danh sách và tạo yêu cầu mua hàng.] → Thầy hỏi: Mở `PurchaseRequestController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/PurchaseRequestController.php`: `index(Request $request)` truy vấn bảng `purchase_requests` bằng Eloquent (`PurchaseRequest::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `purchase_requests.index`. `show($id)` dùng `PurchaseRequest::findOrFail($id)` lấy 1 bản ghi trả về `purchase_requests.show`. `create()` trả về form `purchase_requests.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị mặt hàng, số lượng, đơn giá và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/purchase_requests/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai44` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên mặt hàng bắt buộc, số lượng nguyên dương, đơn giá không âm và trạng thái hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `PurchaseRequestController.php`. Bài này kiểm tra các cột: `request_code` (`required|string|max:30`), `requester_name` (`required|string|max:100`), `item_name` (`required|string|max:150`), `quantity` (`required|integer|min:1`), `estimated_cost` (`required|numeric|min:0`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model PurchaseRequest; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai44` → `purchase_requests`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `purchase_requests` trong `db_bai44` được tạo từ `database/migrations/2026_01_01_000000_create_purchase_requests_table.php` gồm các cột: `request_code` (string), `requester_name` (string), `item_name` (string), `quantity` (integer), `estimated_cost` (double), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/PurchaseRequest.php` gắn `$table = 'purchase_requests'` và `$guarded = []` để hàm `store()` gọi `PurchaseRequest::create($validated)` (INSERT vào `db_bai44.purchase_requests`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc yêu cầu theo trạng thái và tính tổng giá trị dự kiến của các yêu cầu.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `PurchaseRequestController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `request_code`, `requester_name`, `item_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('purchase_requests', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware và phân quyền phê duyệt; kiểm thử dữ liệu sai và thao tác phê duyệt.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `PurchaseRequestController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `purchase_requests` trong `db_bai44`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai44` → bảng `purchase_requests` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `PurchaseRequest::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `PurchaseRequestController`: chạy `PurchaseRequest::truncate()` để xóa sạch bảng `purchase_requests` trong `db_bai44` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `purchase_requests` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`purchase_requests/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `PurchaseRequestController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model PurchaseRequest` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai44.purchase_requests` → redirect về `purchase_requests.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
