# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 31: Hệ thống quản lý công thức nấu ăn

- **File đề bài PDF:** `De_Bai_31.pdf`
- **Database phpMyAdmin:** `db_bai31` | **Bảng:** `recipes` | **Model:** `Recipe` | **Controller:** `RecipeController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và thiết lập kết nối cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai31` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai31`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/RecipeController.php`), Model (`app/Models/Recipe.php`), View (`resources/views/recipes/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_recipes_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách công thức, chi tiết, tạo mới và cập nhật công thức.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('recipes', RecipeController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `RecipeController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo RecipeController xử lý danh sách và chi tiết công thức.] → Thầy hỏi: Mở `RecipeController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/RecipeController.php`: `index(Request $request)` truy vấn bảng `recipes` bằng Eloquent (`Recipe::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `recipes.index`. `show($id)` dùng `Recipe::findOrFail($id)` lấy 1 bản ghi trả về `recipes.show`. `create()` trả về form `recipes.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị nguyên liệu, cách chế biến và thời gian nấu.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/recipes/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai31` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên món, nguyên liệu và cách chế biến bắt buộc; thời gian nấu là số dương.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `RecipeController.php`. Bài này kiểm tra các cột: `recipe_name` (`required|string|max:150`), `cuisine_type` (`required|string`), `cooking_time_minutes` (`required|integer|min:1`), `difficulty` (`required|string`), `ingredients` (`required|string`), `instructions` (`required|string|min:10`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model Recipe; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai31` → `recipes`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `recipes` trong `db_bai31` được tạo từ `database/migrations/2026_01_01_000000_create_recipes_table.php` gồm các cột: `recipe_name` (string), `cuisine_type` (string), `cooking_time_minutes` (integer), `difficulty` (string), `ingredients` (text), `instructions` (text) + `id`, `created_at`, `updated_at`. Model `app/Models/Recipe.php` gắn `$table = 'recipes'` và `$guarded = []` để hàm `store()` gọi `Recipe::create($validated)` (INSERT vào `db_bai31.recipes`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Lưu ảnh bằng File Storage và sử dụng Query Builder tìm công thức theo tên món.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `RecipeController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `recipe_name`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('recipes', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Bảo vệ chức năng quản trị bằng Middleware; kiểm thử tải ảnh và cập nhật công thức.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `RecipeController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `recipes` trong `db_bai31`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai31` → bảng `recipes` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `Recipe::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `RecipeController`: chạy `Recipe::truncate()` để xóa sạch bảng `recipes` trong `db_bai31` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `recipes` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`recipes/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `RecipeController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model Recipe` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai31.recipes` → redirect về `recipes.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
