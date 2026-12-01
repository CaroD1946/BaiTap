# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 01: Hệ thống quản lý bài viết tin tức

- **File đề bài PDF:** `De_Bai_01.pdf`
- **Database phpMyAdmin:** `db_bai01` | **Bảng:** `posts` | **Model:** `Post` | **Controller:** `PostController`

---

### [Đề - Câu 1. Tạo dự án Laravel, khởi chạy ứng dụng và xác định các thư mục chứa Route, Controller, View, Model, Migration và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai01` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai01`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/PostController.php`), Model (`app/Models/Post.php`), View (`resources/views/posts/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_posts_table.php`).

---

### [Đề - Câu 2. Khai báo các Route hiển thị danh sách, biểu mẫu tạo mới, lưu bài viết, xem chi tiết, sửa và cập nhật bài viết.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('posts', PostController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `PostController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo PostController và triển khai các phương thức xử lý danh sách, chi tiết và tạo bài viết.] → Thầy hỏi: Mở `PostController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/PostController.php`: `index(Request $request)` truy vấn bảng `posts` bằng Eloquent (`Post::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `posts.index`. `show($id)` dùng `Post::findOrFail($id)` lấy 1 bản ghi trả về `posts.show`. `create()` trả về form `posts.create`.

---

### [Đề - Câu 4. Xây dựng giao diện Blade hiển thị danh sách bài viết, sử dụng vòng lặp, điều kiện và template dùng chung.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/posts/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai01` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Xử lý dữ liệu Request khi tạo bài viết; kiểm tra tiêu đề và nội dung bắt buộc, tiêu đề có độ dài phù hợp.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `PostController.php`. Bài này kiểm tra các cột: `title` (`required|string|min:5|max:255`), `category` (`required|string`), `author` (`required|string|max:100`), `content` (`required|string|min:10`), `status` (`required|string`), `published_at` (`nullable|date`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration cho bảng posts, cấu hình Model Post và triển khai chức năng lưu, cập nhật dữ liệu bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai01` → `posts`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `posts` trong `db_bai01` được tạo từ `database/migrations/2026_01_01_000000_create_posts_table.php` gồm các cột: `title` (string), `category` (string), `author` (string), `content` (text), `status` (string), `published_at` (date) + `id`, `created_at`, `updated_at`. Model `app/Models/Post.php` gắn `$table = 'posts'` và `$guarded = []` để hàm `store()` gọi `Post::create($validated)` (INSERT vào `db_bai01.posts`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Xây dựng chức năng tải ảnh đại diện lên hệ thống bằng File Storage và lưu đường dẫn ảnh vào cơ sở dữ liệu.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `PostController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `title`, `author`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('posts', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware yêu cầu đăng nhập đối với chức năng quản trị; hoàn thiện luồng tạo, sửa, xóa bài viết và kiểm tra các trường hợp dữ liệu không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `PostController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `posts` trong `db_bai01`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai01` → bảng `posts` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Post::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `PostController`: chạy `Post::truncate()` để xóa sạch bảng `posts` trong `db_bai01` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `posts` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`posts/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `PostController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Post` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai01.posts` → redirect về `posts.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
