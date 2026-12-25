#!/usr/bin/env python3
"""Cut the scanned Komix (2×3 square panels per A4 page) into individual square pages.

    pdfimages -j -f 1 -l 8 komix.pdf /tmp/komix/pg     # lossless page JPEGs (page 9 is empty)
    python3 -I scripts/split-komix.py /tmp/komix src/assets/komix [contact-sheet.jpg]

Each panel's hand-drawn frame is found, straightened, everything drawn in its grid cell that
sticks out of the frame is kept, and the result is centred on a white square with the same
margin on every side. Files are named by scan position (p01-1 … p08-6, row by row), the reading
order lives in src/data/books.ts.
"""
import glob
import os
import sys

import cv2
import numpy as np

FRAME = 1500   # output size of the frame's longer side, px
MARGIN = 60    # white margin around the frame (or around ink sticking out of it), px
QUALITY = 88


def ink_mask(gray):
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    return cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)[1]


def find_frames(gray):
    """The six panel frames as rotated rects, sorted row by row."""
    h, w = gray.shape
    mask = cv2.morphologyEx(ink_mask(gray), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (9, 9)))
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    frames = []
    for c in contours:
        x, y, bw, bh = cv2.boundingRect(c)
        if 0.3 * w < bw < 0.55 * w and 0.3 * w < bh < 0.55 * w:
            frames.append((cv2.minAreaRect(c), (x, y, bw, bh)))
    # a frame not closed by the pen shows up twice (its line + the area inside): keep the outer one
    frames.sort(key=lambda f: -f[1][2] * f[1][3])
    kept = []
    for f in frames:
        cx, cy = f[0][0]
        if not any(k[1][0] < cx < k[1][0] + k[1][2] and k[1][1] < cy < k[1][1] + k[1][3] for k in kept):
            kept.append(f)
    frames = kept
    if len(frames) != 6:
        raise SystemExit(f'expected 6 frames, found {len(frames)}')
    frames.sort(key=lambda f: f[1][1])
    rows = [sorted(frames[i:i + 2], key=lambda f: f[1][0]) for i in (0, 2, 4)]
    return [f for row in rows for f in row]


def levels(img):
    """Paper → white, ink → black, per channel (removes the scanner's tint)."""
    out = np.empty_like(img)
    for ch in range(3):
        c = img[:, :, ch].astype(np.float32)
        white = np.percentile(c, 75)  # most of a panel is paper
        black = min(np.percentile(c, 1), white - 60)
        out[:, :, ch] = np.clip((c - black) / (white - black) * 255, 0, 255).astype(np.uint8)
    return out


def cut(img, rect, cell):
    (cx, cy), (rw, rh), angle = rect
    # the reported angle range differs between OpenCV versions; bring it to (-45°, 45°]
    while angle > 45:
        angle -= 90
        rw, rh = rh, rw
    while angle <= -45:
        angle += 90
        rw, rh = rh, rw
    # straighten the page around the frame centre
    m = cv2.getRotationMatrix2D((cx, cy), angle, 1.0)
    rot = cv2.warpAffine(img, m, (img.shape[1], img.shape[0]), flags=cv2.INTER_CUBIC, borderValue=(255, 255, 255))
    x0, y0, x1, y1 = cx - rw / 2, cy - rh / 2, cx + rw / 2, cy + rh / 2
    fx0, fy0, fx1, fy1 = x0, y0, x1, y1
    # ink of this cell that sticks out of the frame (ignore specks and stuff far away)
    cxa, cya, cxb, cyb = cell
    mask = ink_mask(cv2.cvtColor(rot, cv2.COLOR_BGR2GRAY))[cya:cyb, cxa:cxb]
    n, _, stats, _ = cv2.connectedComponentsWithStats(mask)
    for i in range(1, n):
        x, y, bw, bh, area = stats[i]
        x, y = x + cxa, y + cya
        if area < 150:
            continue  # specks
        ix = max(0, min(x + bw, fx1) - max(x, fx0))
        iy = max(0, min(y + bh, fy1) - max(y, fy0))
        if ix * iy == 0 and max(bw, bh) > 8 * min(bw, bh):
            continue  # a stray straight line just outside the frame: edge of a neighbouring frame
        if max(bw, bh) > 0.6 * max(rw, rh):
            # a long line: this panel's own frame (with whatever is drawn onto it) lies mostly
            # inside the frame box, an edge of a neighbouring frame lies outside it
            if ix * iy < 0.5 * bw * bh:
                continue
        near = x < x1 + 40 and x + bw > x0 - 40 and y < y1 + 40 and y + bh > y0 - 40
        if near:
            x0, y0, x1, y1 = min(x0, x), min(y0, y), max(x1, x + bw), max(y1, y + bh)
    # blank everything outside the kept area, so nothing of the neighbouring panels shows
    keep = np.zeros(rot.shape[:2], np.uint8)
    keep[max(int(y0) - 8, 0):int(y1) + 9, max(int(x0) - 8, 0):int(x1) + 9] = 1
    rot[keep == 0] = 255
    # square, centred on the frame, big enough for everything + equal margin
    scale = FRAME / max(rw, rh)
    half = max(cx - x0, x1 - cx, cy - y0, y1 - cy) + MARGIN / scale
    side = int(round(2 * half * scale))
    m2 = np.array([[scale, 0, side / 2 - cx * scale], [0, scale, side / 2 - cy * scale]], np.float32)
    out = cv2.warpAffine(rot, m2, (side, side), flags=cv2.INTER_AREA, borderValue=(255, 255, 255))
    return out


def main():
    src, dst = sys.argv[1], sys.argv[2]
    sheet_path = sys.argv[3] if len(sys.argv) > 3 else None
    os.makedirs(dst, exist_ok=True)
    thumbs = []
    for p, f in enumerate(sorted(glob.glob(os.path.join(src, 'pg-*.jpg'))), 1):
        img = cv2.imread(f)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        frames = find_frames(gray)
        h, w = gray.shape
        # grid cells: halfway between neighbouring frames
        xs = [f[1] for f in frames]
        midx = (xs[0][0] + xs[0][2] + xs[1][0]) // 2
        midy = [(xs[0][1] + xs[0][3] + xs[2][1]) // 2, (xs[2][1] + xs[2][3] + xs[4][1]) // 2]
        cols = [(0, midx), (midx, w)]
        rws = [(0, midy[0]), (midy[0], midy[1]), (midy[1], h)]
        for i, (rect, _) in enumerate(frames):
            (ca, cb), (ra, rb) = cols[i % 2], rws[i // 2]
            panel = levels(cut(img, rect, (ca, ra, cb, rb)))
            name = f'p{p:02d}-{i + 1}.jpg'
            cv2.imwrite(os.path.join(dst, name), panel, [cv2.IMWRITE_JPEG_QUALITY, QUALITY, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
            print(name, panel.shape[:2])
            t = cv2.resize(panel, (240, 240), interpolation=cv2.INTER_AREA)
            cv2.putText(t, name[:-4], (6, 232), cv2.FONT_HERSHEY_SIMPLEX, .5, (0, 0, 255), 1)
            thumbs.append(t)
    if sheet_path:
        rows = [np.hstack([cv2.copyMakeBorder(t, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=(150, 150, 150)) for t in thumbs[i:i + 8]]) for i in range(0, len(thumbs), 8)]
        cv2.imwrite(sheet_path, np.vstack(rows))


if __name__ == '__main__':
    main()
