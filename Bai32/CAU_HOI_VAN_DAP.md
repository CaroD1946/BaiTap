# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 32: Hệ thống quản lý câu hỏi trắc nghiệm

- **File đề bài PDF:** `De_Bai_32.pdf`
- **Database phpMyAdmin:** `db_bai32` | **Bảng:** `questions` | **Model:** `Question` | **Controller:** `QuestionController`

---

### [Đề - Câu 1. Tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai32` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai32`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/QuestionController.php`), Model (`app/Models/Question.php`), View (`resources/views/questions/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_questions_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách câu hỏi, chi tiết, tạo mới và cập nhật câu hỏi.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('questions', QuestionController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `QuestionController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo QuestionController xử lý danh sách và chi tiết câu hỏi.] → Thầy hỏi: Mở `QuestionController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/QuestionController.php`: `index(Request $request)` truy vấn bảng `questions` bằng Eloquent (`Question::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `questions.index`. `show($id)` dùng `Question::findOrFail($id)` lấy 1 bản ghi trả về `questions.show`. `create()` trả về form `questions.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị câu hỏi và bốn phương án bằng vòng lặp.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/questions/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai32` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation nội dung và bốn phương án bắt buộc; đáp án đúng phải thuộc A, B, C hoặc D; mức độ khó hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `QuestionController.php`. Bài này kiểm tra các cột: `topic` (`required|string`), `question_text` (`required|string|min:10`), `difficulty` (`required|string`), `correct_answer` (`required|string`), `points` (`required|numeric|between:0.5,10`), `explanation` (`nullable|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Question; thực hiện CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai32` → `questions`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `questions` trong `db_bai32` được tạo từ `database/migrations/2026_01_01_000000_create_questions_table.php` gồm các cột: `topic` (string), `question_text` (text), `difficulty` (string), `correct_answer` (string), `points` (double), `explanation` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Question.php` gắn `$table = 'questions'` và `$guarded = []` để hàm `store()` gọi `Question::create($validated)` (INSERT vào `db_bai32.questions`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc câu hỏi theo mức độ khó và tìm kiếm nội dung.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `QuestionController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `question_text`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('questions', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản lý câu hỏi; kiểm thử dữ liệu thiếu phương án và đáp án không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `QuestionController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `questions` trong `db_bai32`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai32` → bảng `questions` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Question::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `QuestionController`: chạy `Question::truncate()` để xóa sạch bảng `questions` trong `db_bai32` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `questions` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`questions/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `QuestionController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Question` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai32.questions` → redirect về `questions.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
