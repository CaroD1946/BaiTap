# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 07: Hệ thống quản lý nhân viên

- **File đề bài PDF:** `De_Bai_07.pdf`
- **Database phpMyAdmin:** `db_bai07` | **Bảng:** `employees` | **Model:** `Employee` | **Controller:** `EmployeeController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel, cấu hình môi trường và cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai07` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai07`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/EmployeeController.php`), Model (`app/Models/Employee.php`), View (`resources/views/employees/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_employees_table.php`).

---

### [Đề - Câu 2. Định nghĩa Route cho danh sách nhân viên, thêm mới, chi tiết, chỉnh sửa và cập nhật nhân viên.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('employees', EmployeeController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `EmployeeController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo EmployeeController với chức năng hiển thị danh sách và chi tiết nhân viên.] → Thầy hỏi: Mở `EmployeeController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/EmployeeController.php`: `index(Request $request)` truy vấn bảng `employees` bằng Eloquent (`Employee::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `employees.index`. `show($id)` dùng `Employee::findOrFail($id)` lấy 1 bản ghi trả về `employees.show`. `create()` trả về form `employees.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị danh sách nhân viên và định dạng dữ liệu lương, trạng thái làm việc.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/employees/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai07` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Kiểm tra họ tên bắt buộc, email hợp lệ và duy nhất, lương không âm, trạng thái thuộc danh sách cho phép.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `EmployeeController.php`. Bài này kiểm tra các cột: `employee_code` (`required|string|max:30`), `fullname` (`required|string|max:100`), `email` (`required|email`), `department` (`required|string`), `salary` (`required|numeric|min:0`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Employee; thực hiện CRUD bằng Eloquent ORM.] → Thầy hỏi: Mở phpMyAdmin (`db_bai07` → `employees`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `employees` trong `db_bai07` được tạo từ `database/migrations/2026_01_01_000000_create_employees_table.php` gồm các cột: `employee_code` (string), `fullname` (string), `email` (string), `department` (string), `salary` (double), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/Employee.php` gắn `$table = 'employees'` và `$guarded = []` để hàm `store()` gọi `Employee::create($validated)` (INSERT vào `db_bai07.employees`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder tìm nhân viên theo phòng ban và lọc nhân viên có mức lương lớn hơn giá trị nhập vào.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `EmployeeController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `employee_code`, `fullname`, `email`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('employees', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản lý bằng Middleware; hoàn thiện việc cập nhật nhân viên và kiểm thử các trường hợp dữ liệu không hợp lệ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `EmployeeController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `employees` trong `db_bai07`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai07` → bảng `employees` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Employee::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `EmployeeController`: chạy `Employee::truncate()` để xóa sạch bảng `employees` trong `db_bai07` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `employees` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`employees/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `EmployeeController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Employee` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai07.employees` → redirect về `employees.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
