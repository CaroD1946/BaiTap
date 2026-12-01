# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 46: Hệ thống quản lý bài đăng diễn đàn

- **File đề bài PDF:** `De_Bai_46.pdf`
- **Database phpMyAdmin:** `db_bai46` | **Bảng:** `forum_posts` | **Model:** `ForumPost` | **Controller:** `ForumPostController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai46` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai46`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ForumPostController.php`), Model (`app/Models/ForumPost.php`), View (`resources/views/forum_posts/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_forum_posts_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách bài đăng, tạo bài, chi tiết và cập nhật trạng thái duyệt.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('forum_posts', ForumPostController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ForumPostController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ForumPostController xử lý danh sách, chi tiết và tạo bài đăng.] → Thầy hỏi: Mở `ForumPostController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ForumPostController.php`: `index(Request $request)` truy vấn bảng `forum_posts` bằng Eloquent (`ForumPost::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `forum_posts.index`. `show($id)` dùng `ForumPost::findOrFail($id)` lấy 1 bản ghi trả về `forum_posts.show`. `create()` trả về form `forum_posts.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị tiêu đề, người đăng, nội dung và trạng thái duyệt.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/forum_posts/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai46` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tiêu đề và nội dung bắt buộc; giới hạn độ dài tiêu đề; trạng thái duyệt phải hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ForumPostController.php`. Bài này kiểm tra các cột: `title` (`required|string|max:200`), `category` (`required|string`), `author_name` (`required|string|max:100`), `content` (`required|string|min:10`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model ForumPost; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai46` → `forum_posts`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `forum_posts` trong `db_bai46` được tạo từ `database/migrations/2026_01_01_000000_create_forum_posts_table.php` gồm các cột: `title` (string), `category` (string), `author_name` (string), `content` (text), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/ForumPost.php` gắn `$table = 'forum_posts'` và `$guarded = []` để hàm `store()` gọi `ForumPost::create($validated)` (INSERT vào `db_bai46.forum_posts`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc bài đăng theo danh mục và trạng thái duyệt.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ForumPostController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `title`, `author_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('forum_posts', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng kiểm duyệt; chỉ hiển thị bài đăng đã duyệt cho khách truy cập.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ForumPostController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `forum_posts` trong `db_bai46`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai46` → bảng `forum_posts` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `ForumPost::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ForumPostController`: chạy `ForumPost::truncate()` để xóa sạch bảng `forum_posts` trong `db_bai46` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `forum_posts` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`forum_posts/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ForumPostController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model ForumPost` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai46.forum_posts` → redirect về `forum_posts.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
