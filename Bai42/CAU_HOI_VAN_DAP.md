# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 42: Hệ thống quản lý đăng ký thành viên

- **File đề bài PDF:** `De_Bai_42.pdf`
- **Database phpMyAdmin:** `db_bai42` | **Bảng:** `members` | **Model:** `Member` | **Controller:** `MemberController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel, cấu hình môi trường và cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai42` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai42`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/MemberController.php`), Model (`app/Models/Member.php`), View (`resources/views/members/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_members_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho biểu mẫu đăng ký, xử lý đăng ký, danh sách thành viên và cập nhật trạng thái.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('members', MemberController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `MemberController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo MembershipController xử lý danh sách thành viên và dữ liệu đăng ký.] → Thầy hỏi: Mở `MemberController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/MemberController.php`: `index(Request $request)` truy vấn bảng `members` bằng Eloquent (`Member::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `members.index`. `show($id)` dùng `Member::findOrFail($id)` lấy 1 bản ghi trả về `members.show`. `create()` trả về form `members.create`.

---

### [Đề - Câu 4. Xây dựng View Blade cho biểu mẫu đăng ký và danh sách thành viên.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/members/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai42` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation họ tên bắt buộc, email hợp lệ và duy nhất; ngày tham gia hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `MemberController.php`. Bài này kiểm tra các cột: `member_code` (`required|string|max:30`), `fullname` (`required|string|max:100`), `email` (`required|email`), `member_tier` (`required|string`), `join_date` (`required|date`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Member; lưu và truy vấn dữ liệu thành viên bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai42` → `members`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `members` trong `db_bai42` được tạo từ `database/migrations/2026_01_01_000000_create_members_table.php` gồm các cột: `member_code` (string), `fullname` (string), `email` (string), `member_tier` (string), `join_date` (date), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Member.php` gắn `$table = 'members'` và `$guarded = []` để hàm `store()` gọi `Member::create($validated)` (INSERT vào `db_bai42.members`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc thành viên theo trạng thái và thời gian tham gia.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `MemberController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `member_code`, `fullname`, `email`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('members', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Sử dụng Middleware bảo vệ trang quản trị; triển khai hoặc tích hợp chức năng xác thực và kiểm tra quyền cập nhật trạng thái thành viên.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `MemberController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `members` trong `db_bai42`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai42` → bảng `members` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Member::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `MemberController`: chạy `Member::truncate()` để xóa sạch bảng `members` trong `db_bai42` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `members` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`members/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `MemberController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Member` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai42.members` → redirect về `members.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
