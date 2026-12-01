# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 09: Hệ thống quản lý nhà hàng

- **File đề bài PDF:** `De_Bai_09.pdf`
- **Database phpMyAdmin:** `db_bai09` | **Bảng:** `menu_items` | **Model:** `MenuItem` | **Controller:** `MenuItemController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai09` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai09`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/MenuItemController.php`), Model (`app/Models/MenuItem.php`), View (`resources/views/menu_items/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_menu_items_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách món ăn, chi tiết, tạo món, lưu món và cập nhật món.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('menu_items', MenuItemController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `MenuItemController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo MenuItemController xử lý danh sách và chi tiết món ăn.] → Thầy hỏi: Mở `MenuItemController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/MenuItemController.php`: `index(Request $request)` truy vấn bảng `menu_items` bằng Eloquent (`MenuItem::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `menu_items.index`. `show($id)` dùng `MenuItem::findOrFail($id)` lấy 1 bản ghi trả về `menu_items.show`. `create()` trả về form `menu_items.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị thực đơn, giá món ăn và ảnh đại diện.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/menu_items/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai09` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên món bắt buộc, giá lớn hơn 0, ảnh đúng định dạng và dung lượng cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `MenuItemController.php`. Bài này kiểm tra các cột: `item_name` (`required|string|max:150`), `category` (`required|string`), `price` (`required|numeric|min:0`), `is_available` (`required|string`), `description` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model MenuItem; triển khai CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai09` → `menu_items`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `menu_items` trong `db_bai09` được tạo từ `database/migrations/2026_01_01_000000_create_menu_items_table.php` gồm các cột: `item_name` (string), `category` (string), `price` (double), `is_available` (string), `description` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/MenuItem.php` gắn `$table = 'menu_items'` và `$guarded = []` để hàm `store()` gọi `MenuItem::create($validated)` (INSERT vào `db_bai09.menu_items`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Lưu ảnh món ăn bằng File Storage, sử dụng Query Builder lọc món theo danh mục.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `MenuItemController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `item_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('menu_items', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử cập nhật ảnh, dữ liệu giá không hợp lệ và quyền truy cập.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `MenuItemController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `menu_items` trong `db_bai09`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai09` → bảng `menu_items` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `MenuItem::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `MenuItemController`: chạy `MenuItem::truncate()` để xóa sạch bảng `menu_items` trong `db_bai09` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `menu_items` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`menu_items/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `MenuItemController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model MenuItem` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai09.menu_items` → redirect về `menu_items.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
