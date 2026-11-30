<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Đề Số 50: Hệ thống quản lý bán hàng tổng hợp</title>
    <!-- Bootstrap 5 CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- Bootstrap Icons -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <style>
        body {
            background-color: #f8fafc;
            color: #1e293b;
            font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
        }
        .navbar-custom {
            background: linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%);
            box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);
        }
        .badge-db {
            background-color: #0284c7;
            color: white;
            font-family: monospace;
            padding: 5px 10px;
            border-radius: 6px;
        }
        .nav-btn {
            font-weight: 500;
            border-radius: 8px;
        }
    </style>
</head>
<body class="d-flex flex-column min-vh-100">

    <!-- Top Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark navbar-custom sticky-top py-2">
        <div class="container-fluid px-4">
            <a class="navbar-brand fw-bold d-flex align-items-center" href="/baitap/">
                <i class="bi bi-mortarboard-fill me-2 fs-4 text-warning"></i>
                <span>Đề Số 50: Hệ thống quản lý bán hàng tổng hợp</span>
            </a>

            <div class="d-flex align-items-center mx-auto my-2 my-lg-0 gap-2">
                <!-- Nút Bài trước -->
                <a href="/baitap/Bai49/public" class="btn btn-sm btn-outline-light nav-btn">
                    <i class="bi bi-chevron-left me-1"></i> Bài 49
                </a>

                <!-- Dropdown Chọn nhanh 50 bài -->
                <div class="dropdown">
                    <button class="btn btn-sm btn-warning dropdown-toggle fw-bold nav-btn" type="button" data-bs-toggle="dropdown">
                        <i class="bi bi-grid-3x3-gap-fill me-1"></i> Đang ở Bài 50
                    </button>
                    <ul class="dropdown-menu dropdown-menu-dark dropdown-menu-center shadow" style="max-height: 400px; overflow-y: auto;">
                        <li><h6 class="dropdown-header text-warning">Chọn bài để chuyển đến:</h6></li>
                        <li><a class="dropdown-item py-1 " href="/baitap/Bai01/public"><span class="badge bg-secondary me-2">#01</span> Hệ thống quản lý bài viết tin tứ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai02/public"><span class="badge bg-secondary me-2">#02</span> Hệ thống quản lý sản phẩm</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai03/public"><span class="badge bg-secondary me-2">#03</span> Hệ thống quản lý sinh viên</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai04/public"><span class="badge bg-secondary me-2">#04</span> Hệ thống quản lý thư viện</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai05/public"><span class="badge bg-secondary me-2">#05</span> Hệ thống quản lý đơn hàng</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai06/public"><span class="badge bg-secondary me-2">#06</span> Hệ thống quản lý khóa học</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai07/public"><span class="badge bg-secondary me-2">#07</span> Hệ thống quản lý nhân viên</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai08/public"><span class="badge bg-secondary me-2">#08</span> Hệ thống quản lý phòng trọ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai09/public"><span class="badge bg-secondary me-2">#09</span> Hệ thống quản lý nhà hàng</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai10/public"><span class="badge bg-secondary me-2">#10</span> Hệ thống quản lý phòng khám</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai11/public"><span class="badge bg-secondary me-2">#11</span> Hệ thống quản lý công việc</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai12/public"><span class="badge bg-secondary me-2">#12</span> Hệ thống quản lý sự kiện</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai13/public"><span class="badge bg-secondary me-2">#13</span> Hệ thống quản lý bài tập trực tu</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai14/public"><span class="badge bg-secondary me-2">#14</span> Hệ thống quản lý kho hàng</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai15/public"><span class="badge bg-secondary me-2">#15</span> Hệ thống quản lý phản hồi khách </a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai16/public"><span class="badge bg-secondary me-2">#16</span> Hệ thống quản lý danh mục sản ph</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai17/public"><span class="badge bg-secondary me-2">#17</span> Hệ thống quản lý nhà cung cấp</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai18/public"><span class="badge bg-secondary me-2">#18</span> Hệ thống quản lý phiếu bảo hành</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai19/public"><span class="badge bg-secondary me-2">#19</span> Hệ thống quản lý tuyển dụng</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai20/public"><span class="badge bg-secondary me-2">#20</span> Hệ thống quản lý hóa đơn</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai21/public"><span class="badge bg-secondary me-2">#21</span> Hệ thống quản lý bài đăng tuyển </a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai22/public"><span class="badge bg-secondary me-2">#22</span> Hệ thống quản lý tài liệu nội bộ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai23/public"><span class="badge bg-secondary me-2">#23</span> Hệ thống quản lý lịch làm việc</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai24/public"><span class="badge bg-secondary me-2">#24</span> Hệ thống quản lý thiết bị</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai25/public"><span class="badge bg-secondary me-2">#25</span> Hệ thống quản lý yêu cầu hỗ trợ </a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai26/public"><span class="badge bg-secondary me-2">#26</span> Hệ thống quản lý cửa hàng điện t</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai27/public"><span class="badge bg-secondary me-2">#27</span> Hệ thống quản lý cửa hàng thời t</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai28/public"><span class="badge bg-secondary me-2">#28</span> Hệ thống quản lý dịch vụ sửa chữ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai29/public"><span class="badge bg-secondary me-2">#29</span> Hệ thống quản lý đăng ký học phầ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai30/public"><span class="badge bg-secondary me-2">#30</span> Hệ thống quản lý đăng ký hội thả</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai31/public"><span class="badge bg-secondary me-2">#31</span> Hệ thống quản lý công thức nấu ă</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai32/public"><span class="badge bg-secondary me-2">#32</span> Hệ thống quản lý câu hỏi trắc ng</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai33/public"><span class="badge bg-secondary me-2">#33</span> Hệ thống quản lý dự án phần mềm</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai34/public"><span class="badge bg-secondary me-2">#34</span> Hệ thống quản lý khách hàng</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai35/public"><span class="badge bg-secondary me-2">#35</span> Hệ thống quản lý phiếu nhập kho</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai36/public"><span class="badge bg-secondary me-2">#36</span> Hệ thống quản lý bài đánh giá sả</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai37/public"><span class="badge bg-secondary me-2">#37</span> Hệ thống quản lý chương trình kh</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai38/public"><span class="badge bg-secondary me-2">#38</span> Hệ thống quản lý đặt phòng khách</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai39/public"><span class="badge bg-secondary me-2">#39</span> Hệ thống quản lý phương tiện</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai40/public"><span class="badge bg-secondary me-2">#40</span> Hệ thống quản lý lịch hẹn</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai41/public"><span class="badge bg-secondary me-2">#41</span> Hệ thống quản lý chi phí dự án</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai42/public"><span class="badge bg-secondary me-2">#42</span> Hệ thống quản lý đăng ký thành v</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai43/public"><span class="badge bg-secondary me-2">#43</span> Hệ thống quản lý tin bất động sả</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai44/public"><span class="badge bg-secondary me-2">#44</span> Hệ thống quản lý yêu cầu mua hàn</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai45/public"><span class="badge bg-secondary me-2">#45</span> Hệ thống quản lý tài sản doanh n</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai46/public"><span class="badge bg-secondary me-2">#46</span> Hệ thống quản lý bài đăng diễn đ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai47/public"><span class="badge bg-secondary me-2">#47</span> Hệ thống quản lý đăng ký dịch vụ</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai48/public"><span class="badge bg-secondary me-2">#48</span> Hệ thống quản lý đề tài nghiên c</a></li>
<li><a class="dropdown-item py-1 " href="/baitap/Bai49/public"><span class="badge bg-secondary me-2">#49</span> Hệ thống quản lý đăng ký thực tậ</a></li>
<li><a class="dropdown-item py-1 active fw-bold" href="/baitap/Bai50/public"><span class="badge bg-secondary me-2">#50</span> Hệ thống quản lý bán hàng tổng h</a></li>
                    </ul>
                </div>

                <!-- Nút Bài tiếp theo -->
                <button class="btn btn-sm btn-outline-light nav-btn disabled" disabled>
                    Cuối cùng <i class="bi bi-chevron-right ms-1"></i>
                </button>
            </div>

            <div class="d-flex align-items-center ms-auto gap-2">
                <!-- Về UI Tổng -->
                <a href="/baitap/" class="btn btn-sm btn-light text-primary fw-bold nav-btn">
                    <i class="bi bi-house-door-fill me-1"></i> UI Tổng (50 Bài)
                </a>

                <!-- Toggle Admin (Câu 8) -->
                <form action="{{ route('toggle_admin') }}" method="POST" class="d-inline">
                    @csrf
                    @if(session('is_admin', true))
                        <button type="submit" class="btn btn-sm btn-success nav-btn shadow-sm" title="Click để test phân quyền Khách">
                            <i class="bi bi-shield-lock-fill me-1"></i> Role: Admin <i class="bi bi-arrow-repeat ms-1"></i>
                        </button>
                    @else
                        <button type="submit" class="btn btn-sm btn-secondary nav-btn shadow-sm" title="Click để bật quyền Admin">
                            <i class="bi bi-person-fill me-1"></i> Role: Khách <i class="bi bi-arrow-repeat ms-1"></i>
                        </button>
                    @endif
                </form>

                <!-- Link phpMyAdmin -->
                <a href="http://localhost:8080/phpmyadmin/index.php?route=/database/structure&db=db_bai50" target="_blank" class="btn btn-sm btn-outline-light nav-btn" title="Xem CSDL db_bai50 trong phpMyAdmin">
                    <i class="bi bi-database me-1"></i> phpMyAdmin
                </a>
            </div>
        </div>
    </nav>

    <!-- Main Container -->
    <main class="container-fluid px-4 py-4 flex-grow-1">
        <!-- Flash Alerts -->
        @if(session('success'))
            <div class="alert alert-success alert-dismissible fade show shadow-sm" role="alert">
                <i class="bi bi-check-circle-fill me-2 fs-5 align-middle"></i>
                <strong>Thành công:</strong> {{ session('success') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        @endif

        @if(session('error'))
            <div class="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
                <i class="bi bi-exclamation-triangle-fill me-2 fs-5 align-middle"></i>
                <strong>Thông báo:</strong> {{ session('error') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        @endif

        @if(session('info'))
            <div class="alert alert-info alert-dismissible fade show shadow-sm" role="alert">
                <i class="bi bi-info-circle-fill me-2 fs-5 align-middle"></i>
                {{ session('info') }}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        @endif

        @if($errors->any())
            <div class="alert alert-warning alert-dismissible fade show shadow-sm" role="alert">
                <div class="fw-bold mb-1"><i class="bi bi-exclamation-octagon-fill me-2"></i> Lỗi Validation (Câu 5):</div>
                <ul class="mb-0 ps-3">
                    @foreach($errors->all() as $err)
                        <li>{{ $err }}</li>
                    @endforeach
                </ul>
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        @endif

        <!-- Accordion Mô tả đề bài & 8 câu hỏi -->
        <div class="accordion mb-4 shadow-sm" id="accordionExam">
            <div class="accordion-item border-0">
                <h2 class="accordion-header">
                    <button class="accordion-button collapsed bg-white fw-bold text-primary py-2" type="button" data-bs-toggle="collapse" data-bs-target="#collapseExam">
                        <i class="bi bi-journal-text me-2"></i> [ĐỀ SỐ 50] Hệ thống quản lý bán hàng tổng hợp - Bấm để xem đề bài & 8 câu hỏi chi tiết
                    </button>
                </h2>
                <div id="collapseExam" class="accordion-collapse collapse" data-bs-parent="#accordionExam">
                    <div class="accordion-body bg-light border-top">
                        <div class="mb-2"><strong>Mô tả tình huống:</strong> Một cửa hàng cần xây dựng ứng dụng quản lý sản phẩm, danh mục  và đơn hàng. Mỗi sản phẩm thuộc một danh mục; mỗi đơn hàng có thông tin khách  hàng và trạng thái xử lý. Nhân viên quản lý toàn bộ nghiệp vụ; khách chỉ được xem sản  phẩm đang kinh doanh.</div>
                        <div class="mb-2"><strong>CSDL riêng biệt (phpMyAdmin):</strong> <code>db_bai50</code> | <strong>Bảng:</strong> <code>sales_products</code> | <strong>Model:</strong> <code>SaleProduct</code></div>
                        <div class="card p-3 bg-white border">
                            <h6 class="fw-bold text-dark mb-2">Toàn văn đề bài từ PDF:</h6>
                            <pre class="mb-0 text-secondary small" style="white-space: pre-wrap; font-family: inherit;">ĐỀ SỐ 50. Hệ thống quản lý bán hàng tổng hợp 
- Mô tả tình huống: Một cửa hàng cần xây dựng ứng dụng quản lý sản phẩm, danh mục 
và đơn hàng. Mỗi sản phẩm thuộc một danh mục; mỗi đơn hàng có thông tin khách 
hàng và trạng thái xử lý. Nhân viên quản lý toàn bộ nghiệp vụ; khách chỉ được xem sản 
phẩm đang kinh doanh. 
- Yêu cầu: 
Câu 1. Khởi tạo dự án Laravel, cấu hình kết nối cơ sở dữ liệu, khởi chạy ứng dụng và xác 
định các thành phần mã nguồn cần thiết. 
Câu 2. Khai báo các Route cho danh sách sản phẩm, chi tiết sản phẩm, danh sách đơn hàng 
và cập nhật đơn hàng. 
Câu 3. Tạo ProductController và OrderController, triển khai chức năng hiển thị danh sách 
và chi tiết sản phẩm, đơn hàng. 
Câu 4. Xây dựng giao diện Blade dùng layout chung; hiển thị danh sách sản phẩm, thông 
tin đơn hàng và thông báo kết quả xử lý. 
Câu 5. Validation thông tin sản phẩm và đơn hàng: tên sản phẩm bắt buộc, giá không âm, 
số lượng hợp lệ, thông tin khách hàng bắt buộc và trạng thái đơn hàng hợp lệ. 
Câu 6. Tạo Migration và Model cho Category, Product, Order; xây dựng quan hệ danh 
mục–sản phẩm và triển khai CRUD bằng Eloquent. 
Câu 7. Sử dụng Query Builder lọc sản phẩm theo danh mục, lọc đơn hàng theo trạng thái; 
sử dụng Collection để xử lý hoặc tổng hợp dữ liệu lấy từ Eloquent. 
Câu 8. Áp dụng Middleware xác thực và phân quyền nhân viên quản trị; kiểm thử luồng 
quản lý sản phẩm, đơn hàng, dữ liệu không hợp lệ và truy cập trái phép. 
--- HẾT --- 
 </pre>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        @yield('content')
    </main>

    <!-- Footer -->
    <footer class="bg-white border-top py-3 mt-auto">
        <div class="container-fluid px-4 d-flex flex-wrap justify-content-between align-items-center">
            <span class="text-muted small">
                <strong>Bài 50: Hệ thống quản lý bán hàng tổng hợp</strong> &copy; 2026. Dự án độc lập có thể nộp và tải riêng biệt.
            </span>
            <div class="text-muted small">
                <span>Database: <code>db_bai50</code> (MySQL / phpMyAdmin)</span>
            </div>
        </div>
    </footer>

    <!-- Bootstrap 5 JS -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    @stack('scripts')
</body>
</html>
