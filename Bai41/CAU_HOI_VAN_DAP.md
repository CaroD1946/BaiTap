# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 41: Hệ thống quản lý chi phí dự án

- **File đề bài PDF:** `De_Bai_41.pdf`
- **Database phpMyAdmin:** `db_bai41` | **Bảng:** `expenses` | **Model:** `Expense` | **Controller:** `ExpenseController`

---

### [Đề - Câu 1. Tạo ứng dụng Laravel và cấu hình kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai41` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai41`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ExpenseController.php`), Model (`app/Models/Expense.php`), View (`resources/views/expenses/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_expenses_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách chi phí, tạo khoản chi, chi tiết và cập nhật trạng thái phê duyệt.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('expenses', ExpenseController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ExpenseController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ExpenseController xử lý danh sách và tạo khoản chi.] → Thầy hỏi: Mở `ExpenseController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ExpenseController.php`: `index(Request $request)` truy vấn bảng `expenses` bằng Eloquent (`Expense::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `expenses.index`. `show($id)` dùng `Expense::findOrFail($id)` lấy 1 bản ghi trả về `expenses.show`. `create()` trả về form `expenses.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị khoản chi, số tiền và trạng thái phê duyệt.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/expenses/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai41` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên khoản chi bắt buộc, số tiền lớn hơn 0, ngày phát sinh hợp lệ và trạng thái được phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ExpenseController.php`. Bài này kiểm tra các cột: `expense_title` (`required|string|max:200`), `category` (`required|string`), `amount` (`required|numeric|min:0`), `expense_date` (`required|date`), `proposer` (`required|string|max:100`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Expense; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai41` → `expenses`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `expenses` trong `db_bai41` được tạo từ `database/migrations/2026_01_01_000000_create_expenses_table.php` gồm các cột: `expense_title` (string), `category` (string), `amount` (double), `expense_date` (date), `proposer` (string), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Expense.php` gắn `$table = 'expenses'` và `$guarded = []` để hàm `store()` gọi `Expense::create($validated)` (INSERT vào `db_bai41.expenses`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder thống kê tổng chi phí theo trạng thái và lọc theo thời gian.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ExpenseController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `expense_title`, `proposer`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('expenses', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware và phân quyền người phê duyệt; kiểm thử việc cập nhật trạng thái phê duyệt.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ExpenseController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `expenses` trong `db_bai41`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai41` → bảng `expenses` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Expense::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ExpenseController`: chạy `Expense::truncate()` để xóa sạch bảng `expenses` trong `db_bai41` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `expenses` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`expenses/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ExpenseController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Expense` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai41.expenses` → redirect về `expenses.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
