# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 14: Hệ thống quản lý kho hàng

- **File đề bài PDF:** `De_Bai_14.pdf`
- **Database phpMyAdmin:** `db_bai14` | **Bảng:** `inventory_items` | **Model:** `InventoryItem` | **Controller:** `InventoryItemController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel, cấu hình cơ sở dữ liệu và xác định cấu trúc mã nguồn.] → Thầy hỏi: Cấu hình kết nối DB `db_bai14` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai14`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/InventoryItemController.php`), Model (`app/Models/InventoryItem.php`), View (`resources/views/inventory_items/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_inventory_items_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách mặt hàng, chi tiết, tạo mới và cập nhật số lượng tồn kho.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('inventory_items', InventoryItemController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `InventoryItemController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo InventoryController xử lý danh sách và chi tiết mặt hàng.] → Thầy hỏi: Mở `InventoryItemController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/InventoryItemController.php`: `index(Request $request)` truy vấn bảng `inventory_items` bằng Eloquent (`InventoryItem::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `inventory_items.index`. `show($id)` dùng `InventoryItem::findOrFail($id)` lấy 1 bản ghi trả về `inventory_items.show`. `create()` trả về form `inventory_items.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị số lượng tồn và cảnh báo mặt hàng có tồn kho thấp.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/inventory_items/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai14` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã hàng duy nhất, tên bắt buộc, số lượng không âm và đơn giá lớn hơn 0.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `InventoryItemController.php`. Bài này kiểm tra các cột: `item_code` (`required|string|max:30`), `item_name` (`required|string|max:200`), `warehouse_location` (`required|string`), `quantity` (`required|integer|min:0`), `unit_price` (`required|numeric|min:0`), `notes` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model InventoryItem; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai14` → `inventory_items`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `inventory_items` trong `db_bai14` được tạo từ `database/migrations/2026_01_01_000000_create_inventory_items_table.php` gồm các cột: `item_code` (string), `item_name` (string), `warehouse_location` (string), `quantity` (integer), `unit_price` (double), `notes` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/InventoryItem.php` gắn `$table = 'inventory_items'` và `$guarded = []` để hàm `store()` gọi `InventoryItem::create($validated)` (INSERT vào `db_bai14.inventory_items`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm mặt hàng theo mã hoặc tên, lọc hàng dưới ngưỡng tồn kho.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `InventoryItemController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `item_code`, `item_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('inventory_items', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng cập nhật kho bằng Middleware; kiểm thử trường hợp số lượng âm và dữ liệu mã hàng trùng.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `InventoryItemController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `inventory_items` trong `db_bai14`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai14` → bảng `inventory_items` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `InventoryItem::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `InventoryItemController`: chạy `InventoryItem::truncate()` để xóa sạch bảng `inventory_items` trong `db_bai14` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `inventory_items` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`inventory_items/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `InventoryItemController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model InventoryItem` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai14.inventory_items` → redirect về `inventory_items.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
