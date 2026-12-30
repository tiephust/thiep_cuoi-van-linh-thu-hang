/* =====================================================================
   CONFIG.JS — NỘI DUNG THIỆP THU HẰNG & VĂN LINH
   Sửa chữ, ảnh, thời gian, hiệu ứng ở đây rồi tải lại trang (F5).
   Thời gian theo giờ Việt Nam.
   ===================================================================== */
window.CONFIG = {
  /* ---------- Cô dâu chú rể ---------- */
  bride: 'Thu Hằng',
  groom: 'Văn Linh',
  nameOrder: 'groom', // 'groom' = Văn Linh trước, Thu Hằng sau · 'bride' = ngược lại
  monogram: ['L', 'H'], // chữ lồng trên logo. Con dấu là ảnh: vẽ lại bằng tools/con-dau.html
  pageTitle: 'THIỆP MỜI CƯỚI VĂN LINH & THU HẰNG',

  /* ---------- Màn đầu ---------- */
  hero: {
    image: 'assets/images/hl-7043-hero.jpg',
    title: "We're getting married",
    tagline: '', // câu này đã có ở màn mở; để trống cho chữ không đè ảnh
  },

  /* ---------- Đếm ngược: YYYY-MM-DD, HH:mm ---------- */
  countdown: {
    date: '2027-01-08',
    time: '13:15',
    heading: 'Our wedding begins in',
    envelopeImages: ['assets/images/hl-7317.jpg', 'assets/images/hl-7564.jpg'], // [ảnh phải nằm trên, ảnh trái]
  },
  saveTheDate: { image: 'assets/images/hl-7280.jpg', title: 'Save the Date' },

  /* ---------- Hai gia đình ----------
     map: link Google Maps. '' = tự tìm theo địa chỉ. false = không hiện nút chỉ đường. */
  family: {
    bride: {
      label: 'Nhà gái', father: 'Nguyễn Duy Kiên', mother: 'Nguyễn Thị Ý',
      address: 'TDP Đỉnh, P. Quế Võ, TP Bắc Ninh',
      map: 'https://www.google.com/maps?q=21.1512567,106.1588309', // toạ độ tư gia nhà gái
    },
    groom: {
      label: 'Nhà trai', father: 'Nguyễn Văn Xuân', mother: 'Nguyễn Thị Vinh',
      address: 'TDP Lựa, P. Quế Võ, TP Bắc Ninh',
      map: 'https://www.google.com/maps?q=21.1439380,106.1744330', // toạ độ tư gia nhà trai
    },
  },

  /* ---------- Lời mời + sự kiện ----------
     Tên khách riêng: thêm ?khach=Anh+Nam vào link. Bên nào không có lịch thì ẩn nút chuyển bên. */
  invitation: {
    prefix: 'Trân trọng kính mời',
    guest: 'Quý vị',
    message: 'Tới dự bữa cơm thân mật\nvà chung vui cùng gia đình chúng tôi',
    firstSide: 'bride',
    // hai nhà đều có lịch: có nút chọn Nhà trai / Nhà gái; link trai/ mở sẵn nhà trai, gai/ mở sẵn nhà gái
    events: {
      bride: [
        { name: 'Bữa cơm thân mật', date: '2027-01-07', time: '16:00', featured: false,
          location: 'Tư gia nhà gái\nTDP Đỉnh, P. Quế Võ, TP Bắc Ninh',
          map: 'https://www.google.com/maps?q=21.1512567,106.1588309' },
        { name: 'Lễ Vu Quy', date: '2027-01-08', time: '13:15', featured: true,
          location: 'Tư gia nhà gái\nTDP Đỉnh, P. Quế Võ, TP Bắc Ninh',
          map: 'https://www.google.com/maps?q=21.1512567,106.1588309' },
      ],
      // nhà trai: cùng giờ với nhà gái (theo xác nhận 29/12), đổi giờ ở đây nếu khác
      groom: [
        { name: 'Bữa cơm thân mật', date: '2027-01-07', time: '16:00', featured: false,
          location: 'Tư gia nhà trai\nTDP Lựa, P. Quế Võ, TP Bắc Ninh',
          map: 'https://www.google.com/maps?q=21.1439380,106.1744330' },
        { name: 'Lễ Thành Hôn', date: '2027-01-08', time: '13:15', featured: true,
          location: 'Tư gia nhà trai\nTDP Lựa, P. Quế Võ, TP Bắc Ninh',
          map: 'https://www.google.com/maps?q=21.1439380,106.1744330' },
      ],
    },
  },

  /* ---------- Lời ngỏ + cô dâu chú rể ---------- */
  couple: {
    title: 'Ngày vui thêm trọn vẹn\nhạnh phúc thêm đong đầy',
    message: 'Sự hiện diện và những lời chúc tốt đẹp của Quý vị là món quà ý nghĩa trong ngày đặc biệt của chúng tôi.',
    brideImage: 'assets/images/hl-7767.jpg',
    groomImage: 'assets/images/hl-7526-chu-re.jpg',
  },

  /* ---------- Album ---------- (cách ghi xem README.md) */
  album: {
    // Mạch ảnh, mỗi ảnh một lần (trừ ảnh bìa dùng lại ở sổ lưu bút), hết bộ vest đen mới sang bộ vest xám:
    // VEST ĐEN  bìa (7043, nền trắng) -> phong thư nắm tay (7564) + tóc xoã (7317) -> Save the date (7280)
    //           -> chú rể (7526 cắt riêng) / cô dâu (7767) -> album hoa đỏ (7461, 7681) -> khoác tay (7662)
    // VEST XÁM  sau cầu Ô Thước: rèm voan (8131) -> sau đèn trời: cận mặt (8076)
    //           -> sổ lưu bút dùng lại ảnh bìa nền trắng (7043) -> lời cảm ơn, vẫy tay chào (8398)
    // Chưa dùng: hl-7848.jpg (nền xám), hl-8460.jpg (nắm tay giữa vườn hoa).
    cover: ['assets/images/hl-7461.jpg', 'assets/images/hl-7681.jpg'],
    chapters: [
      { tone: 'light', photos: [
        ['arch', 'assets/images/hl-7662.jpg', 1, 'hoa'],
      ] },
      { tone: 'light', scene: 'cau', photos: [
        ['full', 'assets/images/hl-8131.jpg', 1, 'lat'],
      ] },
      { tone: 'red', scene: 'den', photos: [
        ['arch', 'assets/images/hl-8076.jpg', 1, 'quat'],
      ] },
    ],
    film: [], // chỉ có 13 ảnh: không lặp ảnh trong băng phim
  },

  /* ---------- Nơi lưu lời chúc ----------
     '' = lời chúc chỉ lưu trên máy khách (hoặc data/ khi chạy chay.bat). Dán link Apps Script khi có. */
  backend: { googleSheet: 'https://script.google.com/macros/s/AKfycbwB3rrvWVY7o0RlKWNhUZgWm_39B1eYvZPe3YjXYDJgjO-T2jU48fZdvg3xaFCnNv3W/exec' },

  /* ---------- Sổ lưu bút / Xác nhận / Mừng cưới / Kết ---------- */
  guestbook: {
    enabled: true,
    title: 'Sổ lưu bút',
    subtitle: 'Ký tên và gửi những lời chúc tốt đẹp nhất\nđến cô dâu chú rể trong ngày trọng đại.',
    boardImage: 'assets/images/hl-7043.jpg',
    signatureColor: '#0f3a2a',
    pageSize: 5,
  },
  rsvp: { enabled: false, eyebrow: 'Xác nhận tham dự', title: 'Trân trọng đón tiếp!' },
  bus: { groom: { enabled: false }, bride: { enabled: false } },
  gift: {
    enabled: true,
    title: 'Mừng cưới',
    message: 'Sự hiện diện của Quý vị là niềm hạnh phúc của chúng tôi.',
    groomQr: 'assets/images/qr-chu-re.png', // để '' nếu muốn ẩn
    brideQr: 'assets/images/qr-co-dau.png',
    // [chủ tài khoản, ngân hàng, số tài khoản] hiện dưới mã QR
    groomBank: ['NGUYEN VAN LINH', 'Techcombank', '4471686868'],
    brideBank: ['NGUYEN THI THU HANG', 'VietinBank', '107875288061'],
  },
  footer: {
    image: 'assets/images/hl-8398.jpg',
    title: 'Thank you',
    message: '', // đã có Thank you nên bỏ đoạn cảm ơn; điền chữ vào đây nếu muốn hiện lại
  },

  /* ---------- Nhạc ---------- */
  music: { enabled: true, src: 'assets/audio/ngay-tuyet-voi-nhat-diep-khuc.mp3', volume: 0.3, autoPlay: true, startAt: 0 },

  /* ---------- HIỆU ỨNG & CHUYỂN CẢNH ---------- */
  effects: {
    // Màn mở: Long – Phụng 3D -> cửa kéo đóng dấu L&H -> tự mở sau autoOpenAfter ms (khách chạm thì mở ngay)
    //   style: 'long-phung' (khối vàng 3D) | 'long-phung-2d' (tranh ép kim 2D) | 'long-phung-hat' (hạt vàng 3D) | 'chim' | 'cay' | 'tim'. Xem thử: ?mo=long-phung-2d
    //   tone (nền cảnh Long – Phụng): 'luc-bao' xanh ngọc hợp tông thiệp | 'xanh' xanh da trời
    opening: {
      enabled: true, style: 'long-phung', tone: 'luc-bao', sceneSpeed: 1, autoOpenAfter: 2500, doorMs: 1900,
      words: ['Duyên lành hội ngộ', 'Tình yêu kết trái\nHạnh phúc đơm hoa', 'Trăm năm hạnh phúc'],
    },
    reveal: { enabled: true, speed: 1, threshold: 0.08, rootMargin: '0px 0px -8% 0px' },
    scenes: {
      cau: { enabled: true, words: 'Ngàn năm một nhịp cầu duyên' },
      den: { enabled: true, words: 'Chạm để thả đèn chúc phúc', wishes: ['Trăm năm hạnh phúc', 'Bình an bên nhau', 'Sớm có tin vui', 'Đầu bạc răng long', 'Mãi yêu như ngày đầu', 'Vạn sự như ý'] },
      buom: true,
      phaoHoa: true,
    },
    toss: { enabled: true, doubleTap: true, everySeconds: 25 },
    filmSeconds: 3,
    falling: { type: 'tulips', colors: ['#ffffff', '#e4f1e8', '#b9d8c4', '#7fae94'], count: null },
    autoScroll: { enabled: true, pxPerSecond: 50, startAfter: 1200, resumeAfter: 2000 },
  },

  /* ---------- Điểm lấy nét [ngang, dọc] ---------- */
  focus: {
    'hl-7043-hero.jpg': [0.5, 0.5], 'hl-7043.jpg': [0.5, 0.42],
    'hl-7280.jpg': [0.5, 0.3],
    'hl-7317.jpg': [0.45, 0.3],
    'hl-7461.jpg': [0.5, 0.32],
    'hl-7526-chu-re.jpg': [0.5, 0.3],
    'hl-7564.jpg': [0.5, 0.42],
    'hl-7662.jpg': [0.5, 0.3],
    'hl-7681.jpg': [0.5, 0.3],
    'hl-7767.jpg': [0.42, 0.28],
    'hl-7848.jpg': [0.5, 0.4],
    'hl-8076.jpg': [0.5, 0.4],
    'hl-8131.jpg': [0.55, 0.28],
    'hl-8398.jpg': [0.5, 0.35],
    'hl-8460.jpg': [0.5, 0.35],
  },
};
