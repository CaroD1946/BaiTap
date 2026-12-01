# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 15: Hệ thống quản lý phản hồi khách hàng

- **File đề bài PDF:** `De_Bai_15.pdf`
- **Database phpMyAdmin:** `db_bai15` | **Bảng:** `feedbacks` | **Model:** `Feedback` | **Controller:** `FeedbackController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai15` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai15`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/FeedbackController.php`), Model (`app/Models/Feedback.php`), View (`resources/views/feedbacks/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_feedbacks_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho biểu mẫu gửi phản hồi, lưu phản hồi, danh sách phản hồi và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('feedbacks', FeedbackController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `FeedbackController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo FeedbackController xử lý tiếp nhận và hiển thị phản hồi.] → Thầy hỏi: Mở `FeedbackController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/FeedbackController.php`: `index(Request $request)` truy vấn bảng `feedbacks` bằng Eloquent (`Feedback::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `feedbacks.index`. `show($id)` dùng `Feedback::findOrFail($id)` lấy 1 bản ghi trả về `feedbacks.show`. `create()` trả về form `feedbacks.create`.

---

### [Đề - Câu 4. Xây dựng View Blade cho biểu mẫu gửi phản hồi và danh sách phản hồi quản trị.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/feedbacks/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai15` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation email hợp lệ, chủ đề và nội dung bắt buộc; trạng thái chỉ nhận giá trị được phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `FeedbackController.php`. Bài này kiểm tra các cột: `fullname` (`required|string|max:100`), `email` (`required|email`), `subject` (`required|string|max:200`), `rating` (`required|string`), `status` (`required|string`), `content` (`required|string|min:5`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Feedback; lưu và truy vấn phản hồi bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai15` → `feedbacks`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `feedbacks` trong `db_bai15` được tạo từ `database/migrations/2026_01_01_000000_create_feedbacks_table.php` gồm các cột: `fullname` (string), `email` (string), `subject` (string), `rating` (string), `status` (string), `content` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Feedback.php` gắn `$table = 'feedbacks'` và `$guarded = []` để hàm `store()` gọi `Feedback::create($validated)` (INSERT vào `db_bai15.feedbacks`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc phản hồi theo trạng thái và thời điểm gửi.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `FeedbackController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `fullname`, `email`, `subject`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('feedbacks', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ trang quản trị; kiểm thử gửi phản hồi, cập nhật trạng thái và truy cập khi chưa đăng nhập.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `FeedbackController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `feedbacks` trong `db_bai15`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai15` → bảng `feedbacks` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Feedback::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `FeedbackController`: chạy `Feedback::truncate()` để xóa sạch bảng `feedbacks` trong `db_bai15` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `feedbacks` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`feedbacks/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `FeedbackController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Feedback` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai15.feedbacks` → redirect về `feedbacks.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
