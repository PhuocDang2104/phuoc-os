# AI Engineer CV — Harvard style

CV tiếng Anh, hai trang A4, một cột, font Helvetica 10 pt theo PDF mẫu,
tiêu đề mục căn giữa, in hoa, gạch phân cách mảnh; nội dung chọn và sao chép được,
đường dẫn gạch dưới có thể bấm. Ảnh chân dung đặt bên phải phần đầu CV,
trích trực tiếp từ bản PDF chính thức được cung cấp.

- `DangNhuPhuoc_FresherAIEngineer_FPTSoftware.pdf`: PDF mới nhất; phần đầu căn trái với khoảng cách tự nhiên, giữ nội dung Deep Learning bổ sung.
- `Dang_Nhu_Phuoc_AI_Engineer_CV_Ready_v2.pdf`: bản trước khi bỏ căn đều phần đầu CV.
- `Dang_Nhu_Phuoc_AI_Engineer_CV_Ready.pdf`: bản trước lần bổ sung nội dung Deep Learning.
- `Dang_Nhu_Phuoc_AI_Engineer_CV_Orange.pdf`: bản trước khi dàn ngang header và bổ sung giải thưởng trong subtitle.
- `Dang_Nhu_Phuoc_AI_Engineer_CV_Final.pdf`: bản trước khi thêm màu nhấn cam đậm.
- `Dang_Nhu_Phuoc_AI_Engineer_CV_Updated.pdf`: bản trước lần chỉnh căn lề phần đầu.
- `Dang_Nhu_Phuoc_AI_Engineer_CV_Formatted.pdf`: bản Helvetica trước lần cập nhật nội dung mới nhất.
- `Dang_Nhu_Phuoc_AI_Engineer_CV.pdf`: bản Harvard font Times trước khi đổi mẫu.
- `cv.tex`: mã LaTeX có thể chỉnh sửa.
- `source/CV_Content_AI_Engineer_Fsoft.docx`: bản Word gốc được cung cấp.
- `source/content-original.txt`: văn bản trích nguyên văn, gồm liên kết gốc, để đối chiếu.
- `source/reference-format.pdf`: PDF mẫu định dạng do người dùng cung cấp.
- `source/hyperlinks-official.json`: liên kết và nhãn trích từ `Phuoc Official CV (2).pdf`.
- `assets/portrait.png`: ảnh chân dung từ PDF chính thức.

Giữ đủ thông tin học vấn, 6 nhóm kỹ năng theo nội dung bổ sung mới, 7 giải thưởng, 2 hướng nghiên cứu và
7 mục kinh nghiệm/dự án. Chỉ sửa lỗi ngữ pháp/đánh máy và chuẩn hóa câu chữ,
không thay đổi các số liệu, thứ hạng, mốc thời gian hoặc trạng thái nghiên cứu.
GPA được ghi rõ là GPA học kỳ gần nhất; JetODE ghi là nghiên cứu hướng tới
CVPR 2027, không phải bài đã được chấp nhận. Những mục không có tháng/năm
trong bản gốc không được bổ sung ngày suy đoán.

Giữ thứ tự các phần và điểm ngắt trang như bản trước. Từ phần Honors & Awards
trở lên đã bỏ dấu chấm kết thúc câu; dấu chấm thập phân và trong từ viết tắt
được giữ nguyên. Research và Experience giữ nguyên dấu câu.
GPA/IELTS và số liệu nghiên cứu/dự án được in đậm; khoảng cách giữa các dự án
trang hai tăng lên 11 pt. Tên ngành được cập nhật thành Electrical & Electronic Engineering.
Các liên kết tương ứng với nội dung hiện có được gắn và gạch dưới ở tiêu đề,
gồm Fall Detection, JetODE, hai dự án FPT, Minute và các hồ sơ cá nhân.

## Biên dịch lại

Máy hiện tại có TeX Live 2026 và `latexmk` trong PATH. Từ thư mục gốc repo:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\latex\build.ps1
```

Hoặc từ thư mục `latex` trên máy có TeX Live/MiKTeX đầy đủ:

```sh
latexmk -pdf -interaction=nonstopmode -halt-on-error -outdir=build cv.tex
```

Lệnh thứ hai xuất `build/cv.pdf`; script PowerShell còn sao chép PDF sang tên
phát hành ở trên. File build tạm không được đưa vào Git.
Script cũng kiểm tra PDF phải có đúng hai trang trước khi xuất bản cuối.

## MoMo Talent 2027

Bản ứng tuyển Machine Learning Engineering có CV hai trang và thư ứng tuyển một trang trong
[`momo/`](momo/), cùng mã LaTeX và script biên dịch. Chạy script từ thư mục gốc repo.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\latex\momo\build.ps1
```
