"""Tách tranh nét (HANG LINH/image.png) thành đám hạt cho js/intro-hat.js.
   python tools/hat-long-phung.py ../image.png js/intro-hat-data.js [anh-xem-thu.png]
   Mỗi hạt 6 byte: x, y (uint16, điểm ảnh * 128) · bộ phận (4 bit) + độ đậm nét (4 bit) · độ dày (điểm * 12)."""
import sys, base64
sys.stdout.reconfigure(encoding='utf8')
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

K, N_LINE, N_FILL = 4, 21000, 5000
im = Image.open(sys.argv[1]).convert('RGB')
W, H = im.size
B = np.asarray(im.resize((W * K, H * K), Image.BICUBIC), float)[..., 2]
ink = np.clip((212 - B) / 190, 0, 1)
paper = nd.gaussian_filter(B, K * 0.7)
solid = nd.binary_opening(paper < 249, iterations=2)
lab, n = nd.label(solid)
size = nd.sum(solid, lab, range(1, n + 1))
solid = np.isin(lab, [i + 1 for i, s in enumerate(size) if s > 60 * K * K])
ink = ink * nd.binary_dilation(solid, iterations=3)

# bộ phận; xét theo thứ tự, trúng vùng đầu tiên thì nhận
PARTS = [
    (2, [(166, 270), (188, 273), (198, 281), (198, 300), (184, 309), (168, 292)]),                                   # hàm dưới
    (3, [(202, 230), (246, 230), (246, 285), (203, 285)]),                                                           # râu
    (4, [(35, 297), (66, 300), (84, 306), (84, 318), (64, 318), (77, 330), (77, 351), (33, 351)]),                   # chân
    (5, [(97, 287), (126, 287), (128, 300), (140, 288), (167, 288), (167, 322), (150, 321), (126, 313), (112, 311), (100, 303), (92, 296)]),
    (6, [(23, 377), (60, 375), (64, 387), (75, 388), (75, 400), (60, 402), (61, 428), (23, 428)]),
    (7, [(174, 392), (180, 378), (200, 376), (216, 405), (214, 430), (174, 430), (176, 412), (168, 404)]),
    (8, [(164, 404), (176, 425), (176, 450), (165, 477), (86, 477), (86, 452), (118, 440), (137, 435), (150, 421)]), # lông đuôi
    (1, [(72, 194), (125, 194), (160, 215), (203, 235), (203, 275), (190, 300), (120, 292), (110, 281), (114, 270), (124, 268), (118, 258), (100, 248), (84, 247), (66, 250), (46, 234), (60, 225)]),
    (13, [(255, 158), (283, 153), (296, 156), (312, 157), (313, 172), (310, 190), (292, 196), (278, 190), (255, 182)]),
    (10, [(270, 112), (285, 118), (300, 112), (318, 88), (345, 76), (362, 70), (376, 50), (390, 22), (403, 45), (401, 82), (388, 106), (374, 128), (350, 134), (322, 140), (292, 137), (272, 130)]), # cánh gần
    (11, [(280, 116), (296, 102), (296, 76), (309, 46), (298, 2), (312, 1), (337, 20), (353, 50), (353, 77), (330, 80), (314, 91), (302, 110), (290, 117)]), # cánh xa
    (14, [(264, 48), (298, 46), (298, 85), (280, 86), (262, 70)]),                                                   # mào
    (12, [(296, 137), (322, 140), (350, 134), (365, 126), (455, 126), (455, 322), (285, 322), (285, 200), (313, 190), (313, 157), (300, 152)]), # đuôi
]
part = np.zeros(B.shape, np.uint8)
yy, xx = np.mgrid[0:H * K, 0:W * K] / K
part[(xx > 205) & (yy < 215)] = 9  # thân phượng
part[(xx > 243)] = 9
part[(xx > 288) & (yy < 113)] = 11  # khe giữa hai cánh thuộc cánh xa
part[(xx > 170) & (xx < 176) & (yy > 408)] = 8
for pid, poly in reversed(PARTS):
    m = Image.new('L', (W * K, H * K)); ImageDraw.Draw(m).polygon([(x * K, y * K) for x, y in poly], fill=1)
    part[np.asarray(m) > 0] = pid

dt = nd.gaussian_filter(nd.distance_transform_edt(solid) / K, K * 0.8)
Rm = 13
thick = np.sqrt(np.clip(np.minimum(dt, Rm) * (2 * Rm - np.minimum(dt, Rm)), 0, None))

rng = np.random.default_rng(8)
def diffuse(d):
    """Khuếch tán sai số: hạt rải đều theo mật độ, không vón cục như gieo ngẫu nhiên."""
    d = d.copy(); out = []; h, w = d.shape
    for y in range(h - 1):
        row, nxt, step = d[y], d[y + 1], 1 if y % 2 == 0 else -1
        nz = np.flatnonzero(row > 0)
        if not len(nz): continue
        for x in (range(max(1, nz[0]), w - 1) if step > 0 else range(min(w - 2, nz[-1]), 0, -1)):
            v = row[x]
            if v == 0: continue
            o = v > 0.5 + (rng.random() - 0.5) * 0.25
            if o: out.append((x, y))
            e = v - o
            row[x + step] += e * 7 / 16; nxt[x - step] += e * 3 / 16; nxt[x] += e * 5 / 16; nxt[x + step] += e / 16
    return np.array(out)

line = ink ** 1.15; line[ink < 0.12] = 0
fill = (solid & (ink < 0.3)) * 1.0
P1, P2 = diffuse(line * N_LINE / line.sum()), diffuse(fill * N_FILL / fill.sum())
rows = []
for P, is_line in ((P1, 1), (P2, 0)):
    for x, y in P:
        v = max(1, round(ink[y, x] * 15)) if is_line else 0
        rows.append(((x + rng.random()) / K, (y + rng.random()) / K, part[y, x], v, thick[y, x]))
rows = np.array(rows)[rng.permutation(len(rows))]  # xáo đều: máy yếu chỉ lấy phần đầu
buf = np.zeros(len(rows), dtype=[('x', '<u2'), ('y', '<u2'), ('p', 'u1'), ('t', 'u1')])
buf['x'], buf['y'] = np.round(rows[:, 0] * 128), np.round(rows[:, 1] * 128)
buf['p'] = rows[:, 2].astype(int) * 16 + rows[:, 3].astype(int)
buf['t'] = np.clip(rows[:, 4] * 12, 0, 255)
open(sys.argv[2], 'w', encoding='utf8', newline='\n').write(
    '/* Đám hạt Long – Phụng, sinh từ tranh nét bằng tools/hat-long-phung.py. Không sửa tay. */\nwindow.HAT_LONG_PHUNG = \'' + base64.b64encode(buf.tobytes()).decode() + '\';\n')
print(len(P1), len(P2), 'hạt', len(buf.tobytes()) * 4 // 3 // 1024, 'KB')
if len(sys.argv) > 3:
    pal = [(255, 200, 90), (255, 90, 90), (90, 255, 90), (90, 160, 255), (255, 90, 255), (90, 255, 255), (255, 255, 90), (255, 140, 40), (190, 120, 255), (240, 240, 240), (255, 90, 90), (90, 255, 90), (255, 190, 80), (90, 255, 255), (255, 90, 255), (0, 0, 0)]
    v = np.zeros((H * 3, W * 3, 3), np.uint8)
    for x, y, p, k, t in rows: v[int(y * 3), int(x * 3)] = np.array(pal[int(p)]) * (0.45 if k == 0 else 1)
    Image.fromarray(v).save(sys.argv[3])
