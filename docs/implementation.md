# Phase 1 — Repo foundation & Home

## Home overview — December 2026

Home now continues below the OS workspace with a dark overview, in this order:
tagline and four contextual KPIs, About, Selected Projects, Experience Journey,
Achievement, and Contact. Edit the curated content in `frontend/lib/overview.ts`.
Project details retain their evaluation context; the Estagent and PILLARS drawings
are original explanatory SVGs, while portraits, banners, logos and certificates use
the existing portfolio assets.

`HomeExperience` uses native document scrolling. On wide screens, the workspace
recedes slightly and a lavender-edged dark circle reveals the introduction. Below
1200px, on short screens, and with reduced motion, the same content stays in ordinary
document flow. There is no wheel interception or additional animation dependency.
The existing window manager, resume reader and persistent NAV.AI window remain active.

The hero publishes `phuoc:hero-visibility` for Milo and `phuoc:scene-visibility` for
rendering. Milo moves freely in the visible hero, morphs from 3D to a pixel sprite
along a jump into the bottom-right corner, and remains a small guide below the hero.
Returning to the workspace restores roaming. The city and Journey canvas stop
rendering while hidden. Chat follows PALM's corner-dialog composition and retains
the existing FastAPI/Groq client, shortcuts and conversation history.

Reference material reviewed was the local `PALM-Dynamic-Landing-UI-Skill.zip` and
installed `dynamic-product-landing` kit, plus PALM's `ProductGuide.tsx` in the local
Procurement repository. No directory literally named `Desktop/dynamic-ui` was found.
Visual references were [Miqdad's projects](https://miqdadbadjuber.id/),
[Aditya's journey and contact](https://aditya-sai.vercel.app/), and
[Rishit's museum](https://portfolio.rishit.site/). Their media were not copied.

Overview dialogs use native modal focus management and Escape dismissal. Certificates
retain their original proportions and support pointer or keyboard rotation. Project
carousel controls support touch, buttons and arrow keys. Essential text and media
remain visible without JavaScript; scroll reveals are added only after hydration.
The lower overview deliberately remains near-black when the OS is in light mode.

Regression coverage lives in `frontend/tests/home-overview.spec.ts`, alongside the
existing resume, workspace and Milo tests. Browser review included 390×844,
901×651, 1024×768, 1200×651 and 1440×900. Chat transport was checked with mocked API
responses; this does not validate a live Groq key or model response.

## Visual direction

Nền graphite/đen, accent lavender, Geist + Geist Mono self-host, border mảnh,
cửa sổ có hierarchy rõ. Navbar mảnh và file launcher hai cột ở góc trái trên.
Home dùng thành phố 3D đồng bộ dark/light, Segmentation mặc định. 3D & Object đứng thứ hai và hiện vật liệu RGB tự nhiên khi hover, bỏ box/nhãn của nhà; landmark point cloud chỉ còn trong Control & SLAM. Hai bảng trái có độ đục khoảng 66%, tăng lên 96% khi hover/focus bàn phím. Có 40 xe bo mềm thuộc sáu kiểu và 32 người. Milo chuyển 2D sang mô hình 3D có khớp trong thành phố, rồi dissolve về 2D theo cùng quỹ đạo khi nhảy ra. Journey 9:16 bỏ khoảng trống trên, đường phía sau đốm sáng được thắp sáng cùng wave pixel isometric. Focus scene tạm thu gọn popup, Return to desk khôi phục. NAV.AI giữ nguyên vị trí qua các trang. Xem [spatial-intelligence.md](spatial-intelligence.md).

Home chỉ giữ Profile Desk; tab 2/3 và chuyển workspace bằng swipe/keyboard đã bỏ. Stack, research và experiments vẫn mở từ command palette.

Work / Research có archive bài viết, dự án thật và bài paper cùng asset đã chuyển từ portfolio cũ; Blog chờ nội dung thật. Social ghi lại SAVINA/HumanLog và để ngỏ hoạt động từ thiện, CLB khi có bằng chứng. Awards dùng ảnh chứng nhận thật, inspector kéo xoay 3D và tỷ lệ ảnh tự nhiên.

## Các lựa chọn triển khai

About bỏ hàng Personal Identification / số ID để cửa sổ co theo nội dung. Awards chỉ hiển thị certificate giữ tỉ lệ ảnh gốc, không có box, viền hay nền bọc. Certificate lơ lửng, kéo chuột xoay đủ 360° nhiều vòng; click mở native dialog trong suốt để inspect, zoom và chuyển giải trước/sau. Nền dùng hai lớp repeating gradient, difference blend, blur, radial mask và chu kỳ aurora 60 giây theo mẫu được cung cấp, với palette lavender–blue theo dark/light. Chuyển động nền dừng khi tab ẩn hoặc bật reduced motion.

- **Next.js App Router / React / TypeScript**; CSS được tách theo shell, desktop,
  app. Spatial Home load Three.js theo chunk riêng; fallback SVG khi WebGL không khả dụng.
- **Window manager nhẹ:** state trong Shell, z-order theo focus, state giữ khi
  điều hướng sang trang khác; không lưu session vào localStorage ngoài motion preference.
- **Native dialog** cho command palette và popup mèo, hỗ trợ focus trap/Escape.
- **Milo:** smart shortcuts, hints theo workspace và chat nhiều lượt qua Groq/FastAPI
  khi backend có khóa. UI cho biết trạng thái kết nối khi chưa bật backend.
  Pixel art SVG nhiều lớp được tạo trong code; locomotion bằng requestAnimationFrame,
  pose bằng CSS. Đi/chạy, duỗi người, nhảy lên title bar, leo tường và đáp xuống.
  Click nền đổi động tác; click mèo để nằm/ngủ. Bong bóng đổi theo hành động, assistant
  mở qua navbar/bong bóng. Dừng chuyển động khi tab ẩn hoặc bật reduced motion.
- **Gallery:** hai nhóm thumbnail lặp với số bản sao thích ứng chiều rộng màn hình,
  autoplay dừng khi hover/focus, có kéo/vuốt, nút tiến/lùi, pause và minimize/restore.
  Các ảnh SVG là minh họa demo/hướng nghiên cứu, không phải case study khách hàng.
- **MNIST CNN pretrained** từ Microsoft, input 28×28 float32. Preprocessing crop
  vùng mực, giữ aspect ratio, fit trong 20×20, cân giữa theo center of mass. Softmax
  từ logits; tự điều hướng khi số 1–6 đạt confidence >=65%, không cần xác nhận. Confidence
  là score của model, không phải bảo đảm đúng. Không gửi ảnh tới API.
- **Lazy WASM:** single thread để không cần cross-origin isolation. Runtime assets
  cùng origin; không phụ thuộc CDN. Model và runtime chưa tải ở Home first paint.
- **Backend:** chưa có CRUD/contact form nên không tạo schema giả. CORS cho GET và POST,
  vì chat dùng `POST /ai/chat`. Khóa Groq lưu trong biến môi trường backend.
- **Compose:** API chỉ bind loopback, database có volume và healthcheck. Caddy do
  host quản lý. Không chạy thêm frontend hoặc Caddy trong Docker.

## Dữ liệu cần hoàn thiện ở phase sau

- CV chính thức đã cập nhật tại `frontend/public/resume.pdf`; Work, Research, Gallery và Awards đã đối chiếu theo CV.
- Học vấn, kinh nghiệm, mốc Journey có ngày tháng.
- Selected projects: ảnh/video, role, stack, contribution, kết quả, code/demo.
- Publications: tác giả, venue, năm, DOI/PDF, code và research figures.
- Awards/certificates đã xác thực.
- Bài blog hoặc build notes thực tế.
- Domain Vercel/API; cấu hình Caddy host và secrets khi deploy.

## Giới hạn có chủ ý

Milo có các hành trình được phối hợp, chưa có physics/collision engine cho mọi
cửa sổ; mobile ưu tiên đi/chạy/nhảy thấp. Core dùng toán học 3D và Canvas 2D, chưa dùng Three.js/WebGL. Không có
resize tự do cho cửa sổ. Các trang phụ mới là khung nội dung, không phải case
study hoàn chỉnh. Các phần này có thể mở rộng độc lập, không thay kiến trúc.

## Backup database

Chạy pg_dump định kỳ trên VM rồi copy bản dump sang nơi lưu độc lập. Ví dụ:

```sh
docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > portfolio-backup.sql
```

Không commit dump vào Git. Docker volume không thay thế backup; định kỳ kiểm tra restore.

## Kiểm chứng bản đầu (2026-09-30)

- Production build: thành công, Home và bốn trang nội dung được prerender.
- ESLint, TypeScript và Prettier: đạt.
- Playwright: 15 test đạt, 1 test drag desktop bỏ qua có chủ ý ở mobile.
- Touch drawing: đã kiểm tra thêm bằng Chromium touch events, nhận diện và điều hướng đúng.
- API: 6 test đạt; Ruff đạt. TestClient có cảnh báo deprecation của dependency httpx,
  không ảnh hưởng kết quả test.
- Docker Compose: cấu hình hợp lệ. Chưa chạy container/database thật vì Docker engine
  trên máy chưa hoạt động; chưa xác nhận database readiness hoặc migration trên PostgreSQL.
- Production browser: nhận diện số 1 bằng CNN thật; không có page error; không tải
  model/WASM ở first paint; không tràn ngang ở 1366, 768 và 390 px.
- Browser tests sử dụng Chrome/Chromium với viewport và touch emulation; chưa kiểm tra
  trên thiết bị iOS/Safari vật lý.
- Chưa push remote hoặc deploy lên Vercel/VM.

## Nâng cấp Home / NAV.AI / Milo (2026-09-30)

- Navbar 38px trên desktop, file launcher hai cột; bỏ toàn bộ chữ trang trí trên nền.
- NAV.AI mở ngay trong Profile Desk, có canvas dùng toàn bộ diện tích khung vẽ;
  Projects mở carousel. Trên mobile popup nằm trên Milo để không cản thao tác vẽ.
- Carousel lặp thích ứng cả màn hình rộng, có hover/focus pause và kéo/vuốt.
- Milo lớn hơn, SVG nhiều lớp, có locomotion và phản ứng click. Đã quan sát trực tiếp
  chuỗi walk/run/stretch/jump/climb trong trình duyệt và kiểm tra pose lie khi click.
- Playwright: 25 test đạt trên desktop/mobile; 1 test drag desktop bỏ qua ở mobile.
  Bao gồm nhận diện CNN thật với chuột/cảm ứng, fallback và reduced motion.
- Production build, ESLint, TypeScript và Prettier: đạt. Kiểm tra thêm trên production
  server: CNN nhận diện nét vẽ sát mép trái khung; gallery lifecycle đạt ở cả desktop/mobile.
- Kiểm tra hình ảnh ở 390, 1440 và 2560px: không tràn ngang; NAV.AI và gallery có
  giới hạn chiều cao riêng. Các phần nội dung dài cuộn trong popup.

## Mở rộng tương tác và archive

- Milo hỗ trợ kéo/thả bằng chuột hoặc chạm, có pose lúc được nhấc và chuyển động đáp
  xuống. Click ngắn vẫn làm mèo nằm. Popup chat lưu lịch sử trong phiên và gửi từng
  lượt qua FastAPI tới Groq; khi chưa có backend/khóa, trạng thái được báo rõ.
- `GET /ai/status` chỉ trả trạng thái sẵn sàng; `POST /ai/chat` kiểm tra độ dài và vai
  trò tin nhắn, ghép system prompt từ các dữ kiện đã xác nhận. Backend giữ khóa,
  giới hạn số lượt ngữ cảnh và xử lý lỗi provider mà không trả khóa về trình duyệt.
- NAV.AI tự mở đích sau nhận diện số 1–6 đủ tự tin. State cửa sổ giữ trong Shell,
  nên trở lại Home vẫn thấy popup. Các nút chọn đích vẫn hoạt động khi model lỗi.
- Theme sáng/tối lưu trong localStorage. View Transition dùng bước pixel; reduced motion
  bỏ hiệu ứng. GitHub/LinkedIn hiện trên navbar cả mobile.
- Work/Research dùng dữ liệu trong `frontend/lib/editorial.ts`: thư mục chủ đề, search, index và bài đọc. Dự án, chứng chỉ và paper lấy từ portfolio cũ và thư mục paper do chủ website cung cấp.
- Playwright kiểm tra desktop/mobile, cửa sổ, carousel, NAV.AI, Contact, Social và paper; backend có 9 kiểm thử. Groq cần khóa backend để gọi model trực tiếp.
