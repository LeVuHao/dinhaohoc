Chủ đề: Hệ thống quản lý khóa học tiếng anh trực tuyến clone UDEMY

1. Chức năng cho USER( teacher)
   Quản lý khoá học: Thêm, sửa, xóa, xem danh sách khóa học, thời gian kết thúc của khóa học tính từ lúc mua
   Quản lý nội dung: chương, bài học, video, PDF, danh mục, tag, level
   Quản lý trạng thái: Draft (bản nháp) / Pending (đang chờ phê duyệt từ admin) / Published (đã xuất bản) / Rejected (bị admin từ chối) / Locked (Không còn bán nữa nhưng học viên đã mua thì vẫn được học tiếp tục) / Banned (trong lúc xuất bản bị admin ban nếu vi phạm)
   Quản lý bài tập (reading, listening, writing): trong mỗi bài học (nằm trong nội dung), bài tập có thể bao gồm chức năng trắc nghiệm, điều vào ô trống, chọn nhiều câu đúng,...
   Chấm điểm bài tập: chấm điểm theo đáp án có sẵn
   Quản lý học viên: cấm khỏi khóa học, thêm học viên bằng cách mời theo tên để học miễn phí
   Thống kê số liệu: Số bài học, số quiz, số học viên, tiến độ xuất bản,... của cá nhân
   status khoá học / tự tạo để làm

2. Chức năng cho User (Student)
   Quản lý khóa học cá nhân đã đăng ký: xem chi tiết khóa học của giảng viên
   Quản lý giỏ hàng: Thêm, xóa khóa học khỏi giỏ hàng
   Học bài: Xem video/ Tài liệu PDF, lưu ghi chú trong video
   Làm bài tập: Làm các bài tập mà giáo viên cho sẵn
   Theo dõi tiến độ: Theo dõi tiến độ học tập cá nhân, đánh dấu các bài học đã hoàn thành
   Quản lý bài tập: giống với quản lý bài tập của giảng viên, và có thể dùng AI hỗ trợ tạo bài tập (Sử dụng API Key)

3. Chức năng hệ thống
   Xác thực: Đăng ký, đăng nhập, OAuth, đăng xuất
   Tìm kiếm và lọc : Theo tên, danh mục, level, trạng thái,...
   Recommend: gợi ý theo danh mục / level / lịch sử xem
   Thanh toán: Thanh toán online (VNPay)
   Cung cấp chứng chỉ khi hoàn thành khoá học

4. Quản trị viên
   Quản lý khoá học: duyệt, ban khoá học
   Quản lý tài khoản
   Thống kế số liệu tổng quan

5. Công nghệ sử dụng

Front-end: nextjs, tailwind
backend: nodejs(express)
Db: mongodb
Cache: redis
Payment: VNPay Sanbox
Auth: JWT + OAuth
