# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 04: Hệ thống quản lý thư viện

- **File đề bài PDF:** `De_Bai_04.pdf`
- **Database phpMyAdmin:** `db_bai04` | **Bảng:** `books` | **Model:** `Book` | **Controller:** `BookController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel, cấu hình cơ sở dữ liệu và xác định các thành phần cần thiết để xây dựng hệ thống quản lý sách.] → Thầy hỏi: Cấu hình kết nối DB `db_bai04` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai04`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/BookController.php`), Model (`app/Models/Book.php`), View (`resources/views/books/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_books_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho tra cứu sách, xem chi tiết, thêm sách, sửa sách và xóa sách.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('books', BookController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `BookController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo BookController, xử lý truy vấn danh sách sách và hiển thị chi tiết một cuốn sách.] → Thầy hỏi: Mở `BookController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/BookController.php`: `index(Request $request)` truy vấn bảng `books` bằng Eloquent (`Book::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `books.index`. `show($id)` dùng `Book::findOrFail($id)` lấy 1 bản ghi trả về `books.show`. `create()` trả về form `books.create`.

---

### [Đề - Câu 4. Xây dựng View Blade cho danh mục sách, biểu mẫu nhập sách và kết quả tìm kiếm.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/books/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai04` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation dữ liệu sách: tên sách và tác giả bắt buộc, năm xuất bản hợp lệ, số lượng là số nguyên không âm.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `BookController.php`. Bài này kiểm tra các cột: `book_code` (`required|string|max:30`), `title` (`required|string|min:2|max:200`), `author` (`required|string|max:150`), `publisher` (`nullable|string|max:150`), `publish_year` (`required|integer|min:1900|max:2026`), `quantity` (`required|integer|min:0`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration và Model Book; triển khai CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai04` → `books`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `books` trong `db_bai04` được tạo từ `database/migrations/2026_01_01_000000_create_books_table.php` gồm các cột: `book_code` (string), `title` (string), `author` (string), `publisher` (string), `publish_year` (integer), `quantity` (integer) + `id`, `created_at`, `updated_at`. Model `app/Models/Book.php` gắn `$table = 'books'` và `$guarded = []` để hàm `store()` gọi `Book::create($validated)` (INSERT vào `db_bai04.books`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm sách theo tên hoặc tác giả; sắp xếp kết quả theo năm xuất bản.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `BookController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `book_code`, `title`, `author`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('books', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng thêm, sửa, xóa sách bằng Middleware; kiểm thử dữ liệu sai và kiểm tra việc truy cập trái phép.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `BookController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `books` trong `db_bai04`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai04` → bảng `books` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Book::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `BookController`: chạy `Book::truncate()` để xóa sạch bảng `books` trong `db_bai04` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `books` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`books/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `BookController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Book` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai04.books` → redirect về `books.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
