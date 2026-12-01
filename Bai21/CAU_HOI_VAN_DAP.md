# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 21: Hệ thống quản lý bài đăng tuyển cộng tác viên

- **File đề bài PDF:** `De_Bai_21.pdf`
- **Database phpMyAdmin:** `db_bai21` | **Bảng:** `collaborator_posts` | **Model:** `CollaboratorPost` | **Controller:** `CollaboratorPostController`

---

### [Đề - Câu 1. Khởi tạo ứng dụng Laravel và thiết lập cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai21` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai21`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/CollaboratorPostController.php`), Model (`app/Models/CollaboratorPost.php`), View (`resources/views/collaborator_posts/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_collaborator_posts_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách bài đăng, chi tiết, tạo mới và cập nhật bài đăng.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('collaborator_posts', CollaboratorPostController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `CollaboratorPostController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo CollaboratorPostController xử lý danh sách và chi tiết bài đăng.] → Thầy hỏi: Mở `CollaboratorPostController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/CollaboratorPostController.php`: `index(Request $request)` truy vấn bảng `collaborator_posts` bằng Eloquent (`CollaboratorPost::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `collaborator_posts.index`. `show($id)` dùng `CollaboratorPost::findOrFail($id)` lấy 1 bản ghi trả về `collaborator_posts.show`. `create()` trả về form `collaborator_posts.create`.

---

### [Đề - Câu 4. Tạo View Blade hiển thị vị trí, thù lao và hạn đăng ký.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/collaborator_posts/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai21` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation vị trí bắt buộc, thù lao không âm, hạn đăng ký hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `CollaboratorPostController.php`. Bài này kiểm tra các cột: `title` (`required|string|max:200`), `position` (`required|string`), `compensation` (`required|string|max:100`), `deadline` (`required|date`), `status` (`required|string`), `details` (`required|string|min:10`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model CollaboratorPost; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai21` → `collaborator_posts`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `collaborator_posts` trong `db_bai21` được tạo từ `database/migrations/2026_01_01_000000_create_collaborator_posts_table.php` gồm các cột: `title` (string), `position` (string), `compensation` (string), `deadline` (date), `status` (string), `details` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/CollaboratorPost.php` gắn `$table = 'collaborator_posts'` và `$guarded = []` để hàm `store()` gọi `CollaboratorPost::create($validated)` (INSERT vào `db_bai21.collaborator_posts`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc bài đăng còn hạn và sắp xếp theo hạn đăng ký.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `CollaboratorPostController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `title`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('collaborator_posts', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware cho quản trị viên; kiểm thử bài đăng hết hạn và cập nhật trạng thái hiển thị.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `CollaboratorPostController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `collaborator_posts` trong `db_bai21`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai21` → bảng `collaborator_posts` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `CollaboratorPost::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `CollaboratorPostController`: chạy `CollaboratorPost::truncate()` để xóa sạch bảng `collaborator_posts` trong `db_bai21` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `collaborator_posts` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`collaborator_posts/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `CollaboratorPostController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model CollaboratorPost` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai21.collaborator_posts` → redirect về `collaborator_posts.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
