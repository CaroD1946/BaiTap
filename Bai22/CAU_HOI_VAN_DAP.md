# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 22: Hệ thống quản lý tài liệu nội bộ

- **File đề bài PDF:** `De_Bai_22.pdf`
- **Database phpMyAdmin:** `db_bai22` | **Bảng:** `documents` | **Model:** `Document` | **Controller:** `DocumentController`

---

### [Đề - Câu 1. Tạo dự án Laravel, cấu hình cơ sở dữ liệu và kiểm tra môi trường chạy ứng dụng.] → Thầy hỏi: Cấu hình kết nối DB `db_bai22` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai22`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/DocumentController.php`), Model (`app/Models/Document.php`), View (`resources/views/documents/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_documents_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách tài liệu, tải lên, chi tiết, cập nhật và tải xuống tài liệu.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('documents', DocumentController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `DocumentController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo DocumentController xử lý danh sách và chi tiết tài liệu.] → Thầy hỏi: Mở `DocumentController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/DocumentController.php`: `index(Request $request)` truy vấn bảng `documents` bằng Eloquent (`Document::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `documents.index`. `show($id)` dùng `Document::findOrFail($id)` lấy 1 bản ghi trả về `documents.show`. `create()` trả về form `documents.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị tiêu đề, người tải lên và liên kết tải tài liệu.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/documents/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai22` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tiêu đề bắt buộc; tệp đúng định dạng, dung lượng và điều kiện tải lên.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `DocumentController.php`. Bài này kiểm tra các cột: `doc_code` (`required|string|max:30`), `title` (`required|string|max:200`), `category` (`required|string`), `author` (`required|string|max:100`), `security_level` (`required|string`), `summary` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Document; lưu thông tin tài liệu bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai22` → `documents`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `documents` trong `db_bai22` được tạo từ `database/migrations/2026_01_01_000000_create_documents_table.php` gồm các cột: `doc_code` (string), `title` (string), `category` (string), `author` (string), `security_level` (string), `summary` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Document.php` gắn `$table = 'documents'` và `$guarded = []` để hàm `store()` gọi `Document::create($validated)` (INSERT vào `db_bai22.documents`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Lưu tệp bằng File Storage và sử dụng Query Builder tìm tài liệu theo tiêu đề.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `DocumentController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `doc_code`, `title`, `author`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('documents', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ tài liệu nội bộ bằng Middleware và kiểm tra quyền tải xuống, tránh cho người chưa được cấp quyền truy cập tệp.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `DocumentController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `documents` trong `db_bai22`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai22` → bảng `documents` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Document::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `DocumentController`: chạy `Document::truncate()` để xóa sạch bảng `documents` trong `db_bai22` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `documents` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`documents/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `DocumentController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Document` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai22.documents` → redirect về `documents.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
