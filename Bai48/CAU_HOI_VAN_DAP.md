# 10 Câu Hỏi Vấn Đáp Theo Đề & Database - Đề Số 48: Hệ thống quản lý đề tài nghiên cứu khoa học

- **File đề bài PDF:** `De_Bai_48.pdf`
- **Database phpMyAdmin:** `db_bai48` | **Bảng:** `research_topics` | **Model:** `ResearchTopic` | **Controller:** `ResearchTopicController`

---

### [Đề - Câu 1. Khởi tạo dự án Laravel và cấu hình cơ sở dữ liệu.] → Thầy hỏi: Cấu hình kết nối DB `db_bai48` và các thư mục MVC nằm ở đâu?

**Trả lời:** Kết nối CSDL nằm ở file `.env` (`DB_DATABASE=db_bai48`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_USERNAME=root`) và `config/database.php`. Các thành phần MVC nằm tại: Route (`routes/web.php`), Controller (`app/Http/Controllers/ResearchTopicController.php`), Model (`app/Models/ResearchTopic.php`), View (`resources/views/research_topics/` & `layouts/app.blade.php`), Migration (`database/migrations/2026_01_01_000000_create_research_topics_table.php`).

---

### [Đề - Câu 2. Khai báo Route cho danh sách đề tài, tạo đề tài, chi tiết và cập nhật đề tài.] → Thầy hỏi: Các đường dẫn (Route) của bài này khai báo ở đâu, hàm nào xử lý?

**Trả lời:** Khai báo tại `routes/web.php` bằng `Route::resource('research_topics', ResearchTopicController::class)` (tự sinh 7 route chuẩn: `index`, `create`, `store`, `show`, `edit`, `update`, `destroy`), kèm `Route::get('/')` trỏ về `ResearchTopicController@index`, `POST /toggle-admin` và `POST /reseed`.

---

### [Đề - Câu 3. Tạo ResearchTopicController xử lý danh sách và chi tiết đề tài.] → Thầy hỏi: Mở `ResearchTopicController.php`, các hàm `index()`, `show()`, `create()` làm gì?

**Trả lời:** Trong `app/Http/Controllers/ResearchTopicController.php`: `index(Request $request)` truy vấn bảng `research_topics` bằng Eloquent (`ResearchTopic::query()`), sắp xếp mới nhất (`orderBy('id', 'desc')`), phân trang 10 dòng (`paginate(10)`) và trả về view `research_topics.index`. `show($id)` dùng `ResearchTopic::findOrFail($id)` lấy 1 bản ghi trả về `research_topics.show`. `create()` trả về form `research_topics.create`.

---

### [Đề - Câu 4. Xây dựng View Blade hiển thị tên đề tài, chủ nhiệm, thời gian và trạng thái.] → Thầy hỏi: Giao diện Blade dùng chung và vòng lặp hiển thị dữ liệu từ DB code ở đâu?

**Trả lời:** Layout dùng chung nằm ở `resources/views/layouts/app.blade.php` (chứa Navbar, Bootstrap 5, Flash Message, phần `@yield('content')`). Các trang con trong `resources/views/research_topics/` (`index.blade.php`, `create.blade.php`, `edit.blade.php`, `show.blade.php`) kế thừa bằng `@extends('layouts.app')` và `@section('content')`. Danh sách dữ liệu từ DB `db_bai48` được lặp bằng `@forelse($items as $row) ... @empty ... @endforelse`.

---

### [Đề - Câu 5. Validation tên đề tài và chủ nhiệm bắt buộc; ngày kết thúc không trước ngày bắt đầu; trạng thái hợp lệ.] → Thầy hỏi: Khi nhập dữ liệu form, đoạn code nào kiểm tra hợp lệ (Validation)?

**Trả lời:** Kiểm tra tại `$request->validate([...])` trong hàm `store()` và `update()` của `ResearchTopicController.php`. Bài này kiểm tra các cột: `topic_code` (`required|string|max:30`), `topic_name` (`required|string|max:255`), `supervisor` (`required|string|max:100`), `field` (`required|string`), `funding` (`required|numeric|min:0`), `status` (`required|string`). Nếu nhập sai, Laravel tự quay lại form kèm biến `$errors` và giữ giá trị cũ bằng `old(...)`.

---

### [Đề - Câu 6. Tạo Migration, Model ResearchTopic; triển khai CRUD bằng Eloquent.] → Thầy hỏi: Mở phpMyAdmin (`db_bai48` → `research_topics`), bảng này được tạo từ đâu và Model lưu/sửa dữ liệu thế nào?

**Trả lời:** Bảng `research_topics` trong `db_bai48` được tạo từ `database/migrations/2026_01_01_000000_create_research_topics_table.php` gồm các cột: `topic_code` (string), `topic_name` (string), `supervisor` (string), `field` (string), `funding` (double), `status` (string) + `id`, `created_at`, `updated_at`. Model `app/Models/ResearchTopic.php` gắn `$table = 'research_topics'` và `$guarded = []` để hàm `store()` gọi `ResearchTopic::create($validated)` (INSERT vào `db_bai48.research_topics`) và `update()` gọi `$item->update($validated)` (UPDATE dòng theo `id`).

---

### [Đề - Câu 7. Sử dụng Query Builder lọc đề tài theo lĩnh vực và trạng thái; sắp xếp theo thời gian bắt đầu.] → Thầy hỏi: Chức năng nâng cao (lọc/tìm kiếm Query Builder hoặc xử lý nghiệp vụ Câu 7) code ở đâu?

**Trả lời:** Trong hàm `index()` của `ResearchTopicController.php`: đoạn Query Builder lọc theo từ khóa `search` tìm kiếm `LIKE` trên các cột `topic_code`, `topic_name`, `supervisor`, kết hợp lọc động theo tham số cột (`Schema::hasColumn('research_topics', $key)`), dùng `paginate(10)->withQueryString()` để giữ điều kiện lọc khi chuyển trang.

---

### [Đề - Câu 8. Áp dụng Middleware bảo vệ chức năng quản trị; kiểm thử dữ liệu thời gian và quyền cập nhật tiến độ.] → Thầy hỏi: Chức năng phân quyền (Middleware/Role Admin vs Khách) khi xóa và các trường hợp lỗi xử lý thế nào?

**Trả lời:** Xử lý trong `destroy($id)` và `toggleAdmin()` tại `ResearchTopicController.php`. Khi người dùng chuyển sang vai trò Khách (`session('is_admin') === false`), bấm Xóa sẽ bị chặn và redirect kèm thông báo lỗi 403; khi là Admin (`true`), mới chạy `$item->delete()` xóa dòng khỏi bảng `research_topics` trong `db_bai48`.

---

### 9. [Vấn đáp trực tiếp trên phpMyAdmin] Thầy mở database `db_bai48` → bảng `research_topics` trong phpMyAdmin và hỏi: Dữ liệu mẫu ban đầu từ đâu mà có, và bấm 'Reset mẫu' chạy hàm gì?

**Trả lời:** Dữ liệu mẫu được nạp từ `database/seeders/DatabaseSeeder.php` (hàm `run()` gọi `ResearchTopic::create($sample)`) khi chạy `php artisan migrate --seed`. Nút 'Reset mẫu' trên web gọi `POST /reseed` → hàm `reseed()` trong `ResearchTopicController`: chạy `ResearchTopic::truncate()` để xóa sạch bảng `research_topics` trong `db_bai48` (reset `id` về 1) rồi chạy lại `DatabaseSeeder`.

---

### 10. [Vấn đáp luồng Web ↔ Database] Thầy bảo: 'Thêm hoặc sửa 1 dòng trên web rồi F5 lại phpMyAdmin bảng `research_topics` xem có thay đổi không' — luồng chạy đi qua những file nào?

**Trả lời:** Khi bấm Lưu trên form (`research_topics/create.blade.php` hoặc `edit.blade.php` có `@csrf`): trình duyệt gửi `POST`/`PUT` → `routes/web.php` điều hướng vào `ResearchTopicController@store` hoặc `update` → kiểm tra `$request->validate(...)` → gọi Eloquent `Model ResearchTopic` thực thi SQL `INSERT`/`UPDATE` xuống MySQL `db_bai48.research_topics` → redirect về `research_topics.index` kèm Flash Session `with('success', ...)` hiển thị trong `layouts/app.blade.php`.

---
