# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 37: Hệ thống quản lý chương trình khuyến mãi

- **File đề bài PDF:** `De_Bai_37.pdf`
- **Database phpMyAdmin:** `db_bai37` | **Bảng:** `promotions` | **Model:** `Promotion` | **Controller:** `PromotionController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai37` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai37`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/PromotionController.php`), Model (`app/Models/Promotion.php`), View (`resources/views/promotions/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_promotions_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách khuyến mãi, tạo mới, chi tiết và cập nhật chương trình.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('promotions', PromotionController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `PromotionController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo PromotionController xử lý danh sách và chi tiết chương trình.] → Thầy hỏi: Mở `PromotionController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/PromotionController.php`: `index(Request $request)` truy vấn bảng `promotions` bằng Eloquent (`Promotion::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `promotions.index`. `show($id)` dùng `Promotion::findOrFail($id)` lấy 1 bản ghi trả về `promotions.show`. `create()` trả về form `promotions.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị mã, tỷ lệ giảm giá, thời gian áp dụng và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/promotions/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai37` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation mã duy nhất, mức giảm giá từ 0 đến 100, thời gian kết thúc không trước thời gian bắt đầu.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `PromotionController.php`. Bài này kiểm tra các cột: `promo_code` (`required|string|max:30`), `promo_name` (`required|string|max:150`), `discount_percent` (`required|integer|between:1,100`), `start_date` (`required|date`), `end_date` (`required|date`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Promotion; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai37` → `promotions`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `promotions` trong `db_bai37` được tạo từ `database/migrations/2026_01_01_000000_create_promotions_table.php` gồm các cột: `promo_code` (string), `promo_name` (string), `discount_percent` (integer), `start_date` (date), `end_date` (date), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Promotion.php` gắn `$table = 'promotions'` và `$guarded = []` để hàm `store()` gọi `Promotion::create($validated)` (INSERT vào `db_bai37.promotions`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm các chương trình đang có hiệu lực và lọc theo tỷ lệ giảm giá.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `PromotionController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `promo_code`, `promo_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('promotions', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử thời gian khuyến mãi không hợp lệ và mã trùng lặp.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `PromotionController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `promotions` trong `db_bai37`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai37` → bảng `promotions` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Promotion::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `PromotionController`: chạy `Promotion::truncate()` để xóa sạch bảng `promotions` trong `db_bai37` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `promotions` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`promotions/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `PromotionController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Promotion` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai37.promotions` → redirect về `promotions.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
