# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 36: Hệ thống quản lý bài đánh giá sản phẩm

- **File đề bài PDF:** `De_Bai_36.pdf`
- **Database phpMyAdmin:** `db_bai36` | **Bảng:** `product_reviews` | **Model:** `ProductReview` | **Controller:** `ProductReviewController`

---

### [Đề - Câu 1. Khởi tạo ứng dụng Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai36` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai36`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ProductReviewController.php`), Model (`app/Models/ProductReview.php`), View (`resources/views/product_reviews/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_product_reviews_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách đánh giá, gửi đánh giá, chi tiết và duyệt đánh giá.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('product_reviews', ProductReviewController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ProductReviewController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ProductReviewController xử lý danh sách và tiếp nhận đánh giá.] → Thầy hỏi: Mở `ProductReviewController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ProductReviewController.php`: `index(Request $request)` truy vấn bảng `product_reviews` bằng Eloquent (`ProductReview::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `product_reviews.index`. `show($id)` dùng `ProductReview::findOrFail($id)` lấy 1 bản ghi trả về `product_reviews.show`. `create()` trả về form `product_reviews.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị số sao, nội dung và trạng thái duyệt.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/product_reviews/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai36` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation số sao từ 1 đến 5, nội dung bắt buộc và trạng thái thuộc giá trị cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ProductReviewController.php`. Bài này kiểm tra các cột: `product_name` (`required|string|max:200`), `reviewer_name` (`required|string|max:100`), `rating_stars` (`required|string`), `comment` (`required|string|min:5`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model ProductReview; triển khai lưu và truy vấn đánh giá bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai36` → `product_reviews`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `product_reviews` trong `db_bai36` được tạo từ `database/migrations/2026_01_01_000000_create_product_reviews_table.php` gồm các cột: `product_name` (string), `reviewer_name` (string), `rating_stars` (string), `comment` (text), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/ProductReview.php` gắn `$table = 'product_reviews'` và `$guarded = []` để hàm `store()` gọi `ProductReview::create($validated)` (INSERT vào `db_bai36.product_reviews`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc đánh giá theo sản phẩm, số sao và trạng thái duyệt.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ProductReviewController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `product_name`, `reviewer_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('product_reviews', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng duyệt; chỉ hiển thị đánh giá đã được duyệt trên trang công khai.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ProductReviewController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `product_reviews` trong `db_bai36`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai36` → bảng `product_reviews` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `ProductReview::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ProductReviewController`: chạy `ProductReview::truncate()` để xóa sạch bảng `product_reviews` trong `db_bai36` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `product_reviews` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`product_reviews/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ProductReviewController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model ProductReview` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai36.product_reviews` → redirect về `product_reviews.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
