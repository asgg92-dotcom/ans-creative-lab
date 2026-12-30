#target illustrator
/*
 * 초상화 갤러리 벽
 * Adobe Illustrator ExtendScript (JSX)
 *
 * 플랫 벡터 초상화 액자가 벽에 걸린 장면.
 * 참고 이미지와 같은 구성 · 색 · 실루엣으로 재구성했습니다.
 *
 * 실행: 파일 > 스크립트 > 기타 스크립트...
 *
 * 레이어 (위 → 아래)
 *   액자  프레임 / 매트
 *   인물  사진 배경 + 인물 (액자 안쪽으로 클리핑)
 *   배경  벽
 *
 * 아트보드: 1200 × 1200 px, RGB
 */

(function () {
  var C;

  function rgb(r, g, b) {
    var c = new RGBColor();
    c.red = r;
    c.green = g;
    c.blue = b;
    return c;
  }

  function makeColors() {
    return {
      wall: rgb(242, 237, 229),
      ivory: rgb(250, 247, 241),
      cream: rgb(247, 243, 236),
      black: rgb(26, 26, 26),
      white: rgb(255, 252, 249),
      pinkFrame: rgb(242, 168, 154),
      pinkFrameDeep: rgb(236, 152, 138),
      orangeFrame: rgb(232, 92, 68),
      orangeDeep: rgb(224, 78, 56),

      salmon: rgb(244, 160, 144),
      salmonDeep: rgb(236, 148, 132),
      peachBg: rgb(245, 214, 196),
      beigeBg: rgb(244, 216, 200),
      blueGray: rgb(206, 216, 226),
      orangeBg: rgb(240, 118, 72),

      skinPeach: rgb(240, 176, 154),
      skinPeachD: rgb(224, 156, 136),
      skinRed: rgb(224, 86, 66),
      skinRedD: rgb(204, 70, 54),
      skinRedL: rgb(232, 108, 90),
      skinChild: rgb(236, 184, 150),
      skinOld: rgb(244, 214, 196),

      hair: rgb(26, 26, 26),
      hairBrown: rgb(184, 112, 82),
      hairBlonde: rgb(248, 244, 236),
      hairWhite: rgb(250, 247, 242),

      mustard: rgb(236, 176, 40),
      mustardD: rgb(220, 156, 28),
      yellow: rgb(240, 196, 64),
      shirtWhite: rgb(250, 248, 244),
      shirtBlack: rgb(28, 28, 28),
      jacketTan: rgb(196, 148, 112)
    };
  }

  function applyFill(item, color) {
    item.filled = true;
    item.fillColor = color;
    item.stroked = false;
    item.strokeWidth = 0;
  }

  function ellipseAt(parent, cx, cy, rx, ry, color) {
    var e = parent.pathItems.ellipse(cy + ry, cx - rx, rx * 2, ry * 2);
    applyFill(e, color);
    return e;
  }

  function rect(parent, left, bot, w, h, color) {
    var p = parent.pathItems.rectangle(bot + h, left, w, h);
    applyFill(p, color);
    return p;
  }

  function rrect(parent, left, bot, w, h, rad, color) {
    if (rad > w / 2) rad = w / 2;
    if (rad > h / 2) rad = h / 2;
    if (rad < 0.4) rad = 0.4;
    var p = parent.pathItems.roundedRectangle(bot + h, left, w, h, rad, rad);
    applyFill(p, color);
    return p;
  }

  function poly(parent, pts, color) {
    var p = parent.pathItems.add();
    p.setEntirePath(pts);
    p.closed = true;
    applyFill(p, color);
    return p;
  }

  function strokeEllipse(parent, cx, cy, rx, ry, sw, color) {
    var e = parent.pathItems.ellipse(cy + ry, cx - rx, rx * 2, ry * 2);
    e.filled = false;
    e.stroked = true;
    e.strokeColor = color;
    e.strokeWidth = sw;
    try {
      e.strokeCap = StrokeCap.ROUNDENDCAP;
      e.strokeJoin = StrokeJoin.ROUNDENDJOIN;
    } catch (eIgnore) {}
    return e;
  }

  function strokeLine(parent, x1, y1, x2, y2, sw, color) {
    var p = parent.pathItems.add();
    p.setEntirePath([[x1, y1], [x2, y2]]);
    p.closed = false;
    p.filled = false;
    p.stroked = true;
    p.strokeColor = color;
    p.strokeWidth = sw;
    try {
      p.strokeCap = StrokeCap.ROUNDENDCAP;
    } catch (eIgnore) {}
    return p;
  }

  function arcStroke(parent, x1, y1, x2, y2, x3, y3, sw, color) {
    var p = parent.pathItems.add();
    p.setEntirePath([[x1, y1], [x2, y2], [x3, y3]]);
    p.closed = false;
    p.filled = false;
    p.stroked = true;
    p.strokeColor = color;
    p.strokeWidth = sw;
    try {
      p.strokeCap = StrokeCap.ROUNDENDCAP;
      p.pathPoints[0].rightDirection = [x1 + (x2 - x1) * 0.55, y1 + (y2 - y1) * 0.35];
      p.pathPoints[1].leftDirection = [x2 - (x3 - x1) * 0.12, y2];
      p.pathPoints[1].rightDirection = [x2 + (x3 - x1) * 0.12, y2];
      p.pathPoints[2].leftDirection = [x3 - (x3 - x2) * 0.55, y3 + (y2 - y3) * 0.35];
    } catch (eIgnore) {}
    return p;
  }

  function clipToRect(g, left, bot, w, h) {
    var mask = g.pathItems.rectangle(bot + h, left, w, h);
    applyFill(mask, C.white);
    mask.clipping = true;
    g.clipped = true;
    return mask;
  }

  function frameStroke(parent, left, bot, w, h, thickness, color) {
    var inset = thickness / 2;
    var p = parent.pathItems.rectangle(
      bot + h - inset,
      left + inset,
      w - thickness,
      h - thickness
    );
    p.filled = false;
    p.stroked = true;
    p.strokeColor = color;
    p.strokeWidth = thickness;
    try {
      p.strokeJoin = StrokeJoin.MITERENDJOIN;
    } catch (eIgnore) {}
    return p;
  }

  function uSmile(parent, cx, cy, w, skin) {
    ellipseAt(parent, cx, cy, w / 2, w * 0.22, C.white);
    ellipseAt(parent, cx, cy + w * 0.12, w / 2 + 0.8, w * 0.22, skin);
  }

  function roundGlasses(parent, cx, cy, r, sw) {
    strokeEllipse(parent, cx - r * 1.15, cy, r, r, sw, C.hair);
    strokeEllipse(parent, cx + r * 1.15, cy, r, r, sw, C.hair);
    strokeLine(parent, cx - r * 0.18, cy, cx + r * 0.18, cy, sw * 0.85, C.hair);
  }

  function closedEyes(parent, cx, cy, s, color) {
    arcStroke(parent, cx - 18 * s, cy, cx - 10 * s, cy + 3.2 * s, cx - 3 * s, cy, 2.3 * s, color);
    arcStroke(parent, cx + 3 * s, cy, cx + 10 * s, cy + 3.2 * s, cx + 18 * s, cy, 2.3 * s, color);
  }

  function bobHair(parent, hx, hy, s, color) {
    ellipseAt(parent, hx, hy + 6 * s, 46 * s, 42 * s, color);
    ellipseAt(parent, hx - 36 * s, hy - 2 * s, 14 * s, 32 * s, color);
    ellipseAt(parent, hx + 36 * s, hy - 2 * s, 14 * s, 32 * s, color);
    ellipseAt(parent, hx, hy + 28 * s, 40 * s, 18 * s, color);
  }

  function torso(parent, cx, bot, w, h, color) {
    return rrect(parent, cx - w / 2, bot, w, h, w * 0.42, color);
  }

  function neck(parent, cx, bot, w, h, color) {
    return rect(parent, cx - w / 2, bot, w, h, color);
  }

  function head(parent, hx, hy, rx, ry, color) {
    return ellipseAt(parent, hx, hy, rx, ry, color);
  }

  function ear(parent, cx, cy, s, color) {
    return ellipseAt(parent, cx, cy, 7 * s, 9 * s, color);
  }

  /* ---------- 인물 ---------- */

  function drawMotherChild(g, l, b, w, h) {
    var s = w / 290;
    var mx = l + w * 0.40;
    var my = b + h * 0.60;

    torso(g, mx, b - 20 * s, 168 * s, 210 * s, C.shirtBlack);
    neck(g, mx, my - 52 * s, 28 * s, 28 * s, C.skinPeach);

    bobHair(g, mx, my, s, C.hair);
    ear(g, mx - 40 * s, my - 4 * s, s, C.skinPeachD);
    ear(g, mx + 40 * s, my - 4 * s, s, C.skinPeachD);
    head(g, mx, my, 40 * s, 46 * s, C.skinPeach);
    ellipseAt(g, mx, my + 22 * s, 36 * s, 16 * s, C.hair);
    ellipseAt(g, mx - 34 * s, my + 4 * s, 10 * s, 26 * s, C.hair);
    ellipseAt(g, mx + 34 * s, my + 4 * s, 10 * s, 26 * s, C.hair);
    uSmile(g, mx, my - 16 * s, 22 * s, C.skinPeach);
    roundGlasses(g, mx, my + 4 * s, 11 * s, 3.2 * s);

    var cx = l + w * 0.72;
    var cy = b + h * 0.42;
    torso(g, cx + 6 * s, b - 10 * s, 110 * s, 160 * s, C.mustard);
    neck(g, cx, cy - 36 * s, 20 * s, 20 * s, C.skinChild);
    ellipseAt(g, cx, cy + 18 * s, 34 * s, 18 * s, C.hair);
    rrect(g, cx - 32 * s, cy + 2 * s, 64 * s, 22 * s, 8 * s, C.hair);
    head(g, cx, cy - 6 * s, 28 * s, 32 * s, C.skinChild);
    uSmile(g, cx - 2 * s, cy - 18 * s, 16 * s, C.skinChild);
    closedEyes(g, cx, cy - 4 * s, s * 0.85, C.hair);
  }

  function drawCouple(g, l, b, w, h) {
    var s = w / 330;
    var wx = l + w * 0.30;
    var wy = b + h * 0.52;
    var mx = l + w * 0.62;
    var my = b + h * 0.56;

    torso(g, wx, b - 30 * s, 96 * s, 240 * s, C.orangeFrame);
    neck(g, wx, wy - 44 * s, 22 * s, 22 * s, C.skinRed);
    ellipseAt(g, wx - 4 * s, wy + 8 * s, 34 * s, 32 * s, C.hair);
    ellipseAt(g, wx + 10 * s, wy + 34 * s, 15 * s, 14 * s, C.hair);
    ear(g, wx + 30 * s, wy, s, C.skinRedD);
    head(g, wx, wy, 28 * s, 34 * s, C.skinRed);
    ellipseAt(g, wx - 6 * s, wy + 16 * s, 24 * s, 14 * s, C.hair);
    uSmile(g, wx, wy - 12 * s, 16 * s, C.skinRed);
    closedEyes(g, wx, wy + 4 * s, s * 0.8, C.hair);

    torso(g, mx, b - 30 * s, 150 * s, 250 * s, C.shirtWhite);
    rrect(g, wx + 20 * s, wy - 20 * s, 70 * s, 28 * s, 12 * s, C.orangeFrame);
    neck(g, mx, my - 48 * s, 26 * s, 26 * s, C.skinRed);
    head(g, mx, my, 34 * s, 40 * s, C.skinRed);
    ellipseAt(g, mx, my - 26 * s, 26 * s, 18 * s, C.hair);
    ellipseAt(g, mx - 20 * s, my - 14 * s, 10 * s, 16 * s, C.hair);
    ellipseAt(g, mx + 20 * s, my - 14 * s, 10 * s, 16 * s, C.hair);
    uSmile(g, mx, my - 8 * s, 18 * s, C.skinRed);
    roundGlasses(g, mx, my + 6 * s, 10.5 * s, 3.1 * s);
  }

  function drawLongHair(g, l, b, w, h) {
    var s = w / 300;
    var hx = l + w * 0.40;
    var hy = b + h * 0.58;

    torso(g, hx + 8 * s, b - 40 * s, 150 * s, 220 * s, C.skinPeach);
    neck(g, hx, hy - 48 * s, 24 * s, 24 * s, C.skinPeach);

    poly(g, [
      [hx - 8 * s, hy + 52 * s],
      [hx + 36 * s, hy + 58 * s],
      [hx + 78 * s, hy + 28 * s],
      [hx + 96 * s, hy - 20 * s],
      [hx + 88 * s, hy - 90 * s],
      [hx + 70 * s, hy - 150 * s],
      [hx + 36 * s, hy - 170 * s],
      [hx + 18 * s, hy - 120 * s],
      [hx + 48 * s, hy - 40 * s],
      [hx + 28 * s, hy + 8 * s],
      [hx - 10 * s, hy + 18 * s]
    ], C.hair);
    ellipseAt(g, hx + 28 * s, hy + 10 * s, 40 * s, 44 * s, C.hair);
    ellipseAt(g, hx + 50 * s, hy - 50 * s, 36 * s, 70 * s, C.hair);
    ellipseAt(g, hx + 24 * s, hy - 110 * s, 40 * s, 50 * s, C.hair);

    ear(g, hx - 36 * s, hy - 2 * s, s, C.skinPeachD);
    head(g, hx, hy, 36 * s, 42 * s, C.skinPeach);
    ellipseAt(g, hx + 10 * s, hy + 18 * s, 28 * s, 22 * s, C.hair);
    ellipseAt(g, hx + 30 * s, hy, 18 * s, 28 * s, C.hair);
    uSmile(g, hx - 4 * s, hy - 14 * s, 16 * s, C.skinPeach);
    closedEyes(g, hx - 2 * s, hy + 4 * s, s * 0.85, C.hair);
  }

  function drawOlderMan(g, l, b, w, h) {
    var s = w / 310;
    var hx = l + w * 0.50;
    var hy = b + h * 0.58;

    torso(g, hx, b - 40 * s, 200 * s, 210 * s, C.mustard);
    neck(g, hx, hy - 50 * s, 28 * s, 26 * s, C.skinOld);

    ellipseAt(g, hx, hy + 10 * s, 42 * s, 38 * s, C.hairWhite);
    ellipseAt(g, hx - 32 * s, hy + 2 * s, 14 * s, 24 * s, C.hairWhite);
    ellipseAt(g, hx + 32 * s, hy + 2 * s, 14 * s, 24 * s, C.hairWhite);
    head(g, hx, hy, 36 * s, 40 * s, C.skinOld);
    ellipseAt(g, hx, hy - 26 * s, 28 * s, 16 * s, C.hairWhite);
    ellipseAt(g, hx - 22 * s, hy - 16 * s, 10 * s, 14 * s, C.hairWhite);
    ellipseAt(g, hx + 22 * s, hy - 16 * s, 10 * s, 14 * s, C.hairWhite);
    ellipseAt(g, hx, hy + 26 * s, 22 * s, 10 * s, C.hairWhite);
    uSmile(g, hx, hy - 10 * s, 16 * s, C.skinOld);
    roundGlasses(g, hx, hy + 6 * s, 12 * s, 3.4 * s);
  }

  function drawBlonde(g, l, b, w, h) {
    var s = w / 176;
    var hx = l + w * 0.42;
    var hy = b + h * 0.58;

    torso(g, hx, b - 30 * s, 130 * s, 180 * s, C.shirtBlack);
    neck(g, hx, hy - 44 * s, 22 * s, 22 * s, C.skinRed);

    ellipseAt(g, hx + 48 * s, hy + 8 * s, 28 * s, 40 * s, C.hair);
    ellipseAt(g, hx + 56 * s, hy - 20 * s, 22 * s, 36 * s, C.skinRedL);
    head(g, l + w * 0.88, hy + 10 * s, 26 * s, 30 * s, C.skinRed);

    ellipseAt(g, hx, hy + 8 * s, 40 * s, 40 * s, C.hairBlonde);
    ellipseAt(g, hx - 30 * s, hy - 16 * s, 16 * s, 36 * s, C.hairBlonde);
    ellipseAt(g, hx + 32 * s, hy - 8 * s, 16 * s, 32 * s, C.hairBlonde);
    ellipseAt(g, hx - 8 * s, hy - 40 * s, 18 * s, 28 * s, C.hairBlonde);
    ear(g, hx - 34 * s, hy, s, C.skinRedD);
    head(g, hx, hy, 30 * s, 36 * s, C.skinRed);
    ellipseAt(g, hx, hy + 20 * s, 28 * s, 14 * s, C.hairBlonde);
    uSmile(g, hx, hy - 12 * s, 20 * s, C.skinRed);
    closedEyes(g, hx, hy + 4 * s, s * 0.9, C.hair);
  }

  function drawBrownHair(g, l, b, w, h) {
    var s = w / 164;
    var hx = l + w * 0.50;
    var hy = b + h * 0.58;

    torso(g, hx, b - 20 * s, 120 * s, 160 * s, C.shirtBlack);
    neck(g, hx, hy - 40 * s, 20 * s, 20 * s, C.skinRed);
    ellipseAt(g, hx, hy + 10 * s, 34 * s, 32 * s, C.hairBrown);
    ellipseAt(g, hx - 24 * s, hy - 6 * s, 12 * s, 28 * s, C.hairBrown);
    ellipseAt(g, hx + 24 * s, hy - 6 * s, 12 * s, 28 * s, C.hairBrown);
    head(g, hx, hy, 26 * s, 32 * s, C.skinRed);
    ellipseAt(g, hx, hy + 16 * s, 22 * s, 12 * s, C.hairBrown);
    uSmile(g, hx, hy - 10 * s, 14 * s, C.skinRed);
    closedEyes(g, hx, hy + 4 * s, s * 0.75, C.hair);
  }

  function drawYellowShirt(g, l, b, w, h) {
    var s = w / 120;
    var hx = l + w * 0.62;
    var hy = b + h * 0.62;

    torso(g, hx, b - 20 * s, 130 * s, 200 * s, C.yellow);
    poly(g, [
      [hx - 18 * s, hy - 8 * s],
      [hx, hy - 48 * s],
      [hx + 18 * s, hy - 8 * s]
    ], C.skinRed);
    neck(g, hx, hy - 36 * s, 18 * s, 18 * s, C.skinRed);
    ellipseAt(g, hx, hy + 6 * s, 32 * s, 28 * s, C.hair);
    ellipseAt(g, hx - 26 * s, hy - 4 * s, 12 * s, 24 * s, C.hair);
    ellipseAt(g, hx + 22 * s, hy - 2 * s, 12 * s, 22 * s, C.hair);
    head(g, hx, hy, 26 * s, 30 * s, C.skinRed);
    ellipseAt(g, hx, hy + 16 * s, 22 * s, 12 * s, C.hair);
    uSmile(g, hx, hy - 10 * s, 14 * s, C.skinRed);
  }

  function drawGlassesGuy(g, l, b, w, h) {
    var s = w / 146;
    var hx = l + w * 0.50;
    var hy = b + h * 0.52;

    torso(g, hx, b - 30 * s, 120 * s, 120 * s, C.shirtBlack);
    neck(g, hx, hy - 36 * s, 20 * s, 18 * s, C.skinPeach);
    ellipseAt(g, hx, hy + 16 * s, 30 * s, 16 * s, C.hair);
    ellipseAt(g, hx - 24 * s, hy + 4 * s, 10 * s, 18 * s, C.hair);
    ellipseAt(g, hx + 24 * s, hy + 4 * s, 10 * s, 18 * s, C.hair);
    head(g, hx, hy, 28 * s, 32 * s, C.skinPeach);
    uSmile(g, hx, hy - 10 * s, 16 * s, C.skinPeach);
    roundGlasses(g, hx, hy + 4 * s, 10 * s, 2.8 * s);
  }

  function drawBaldRed(g, l, b, w, h) {
    var s = w / 106;
    var hx = l + w * 0.50;
    var hy = b + h * 0.52;

    torso(g, hx, b - 20 * s, 90 * s, 90 * s, C.shirtBlack);
    neck(g, hx, hy - 30 * s, 16 * s, 16 * s, C.skinRed);
    head(g, hx, hy, 26 * s, 30 * s, C.skinRed);
    uSmile(g, hx, hy - 8 * s, 12 * s, C.skinRed);
    roundGlasses(g, hx, hy + 4 * s, 9 * s, 2.6 * s);
  }

  function drawRedBlackShirt(g, l, b, w, h) {
    var s = w / 116;
    var hx = l + w * 0.62;
    var hy = b + h * 0.58;

    torso(g, hx, b - 20 * s, 110 * s, 140 * s, C.shirtBlack);
    neck(g, hx, hy - 32 * s, 16 * s, 16 * s, C.skinRed);
    ellipseAt(g, hx, hy + 10 * s, 28 * s, 22 * s, C.hairBrown);
    ellipseAt(g, hx - 18 * s, hy, 10 * s, 20 * s, C.hairBrown);
    head(g, hx, hy, 24 * s, 28 * s, C.skinRed);
    uSmile(g, hx, hy - 8 * s, 12 * s, C.skinRed);
    closedEyes(g, hx, hy + 4 * s, s * 0.7, C.hair);
  }

  function drawCroppedTorso(g, l, b, w, h) {
    rect(g, l, b, w * 0.46, h, C.shirtWhite);
    rect(g, l + w * 0.46, b, w * 0.22, h, C.mustard);
    rect(g, l + w * 0.68, b, w * 0.32, h, C.shirtBlack);
    ellipseAt(g, l + w * 0.30, b + h * 0.20, w * 0.22, h * 0.28, C.shirtWhite);
  }

  function drawTopRightCrop(g, l, b, w, h) {
    rrect(g, l - 10, b - 20, w + 40, h + 40, 40, C.orangeFrame);
    ellipseAt(g, l + w * 0.55, b + h * 0.20, w * 0.45, h * 0.55, C.orangeDeep);
  }

  function drawTopLeftSliver(g, l, b, w, h) {
    var s = w / 90;
    var hx = l + w * 0.70;
    var hy = b + h * 0.42;
    torso(g, hx, b - 10 * s, 80 * s, 120 * s, C.shirtBlack);
    head(g, hx, hy, 28 * s, 32 * s, C.skinRed);
    ellipseAt(g, hx, hy + 16 * s, 26 * s, 14 * s, C.hairBrown);
    uSmile(g, hx, hy - 8 * s, 12 * s, C.skinRed);
  }

  function drawBottomLeft(g, l, b, w, h) {
    var s = w / 120;
    var hx = l + w * 0.70;
    var hy = b + h * 0.38;
    torso(g, hx, b - 20 * s, 100 * s, 120 * s, C.jacketTan);
    neck(g, hx, hy - 28 * s, 16 * s, 16 * s, C.skinPeach);
    ellipseAt(g, hx, hy + 18 * s, 24 * s, 12 * s, C.hair);
    head(g, hx, hy, 26 * s, 30 * s, C.skinPeach);
    uSmile(g, hx, hy - 8 * s, 12 * s, C.skinPeach);
    roundGlasses(g, hx, hy + 4 * s, 9 * s, 2.5 * s);
  }

  function drawBottomRightPair(g, l, b, w, h) {
    var s = w / 176;
    var ax = l + w * 0.34;
    var ay = b + h * 0.42;
    var bx = l + w * 0.78;
    var by = b + h * 0.40;

    torso(g, ax, b - 20 * s, 90 * s, 120 * s, C.shirtBlack);
    neck(g, ax, ay - 28 * s, 16 * s, 14 * s, C.skinRed);
    ellipseAt(g, ax, ay + 16 * s, 24 * s, 12 * s, C.hair);
    head(g, ax, ay, 24 * s, 28 * s, C.skinRed);

    torso(g, bx, b - 20 * s, 80 * s, 110 * s, C.shirtBlack);
    ellipseAt(g, bx, by + 16 * s, 22 * s, 12 * s, C.hair);
    rrect(g, bx - 22 * s, by + 4 * s, 44 * s, 16 * s, 6 * s, C.hair);
    head(g, bx, by - 4 * s, 20 * s, 24 * s, C.skinRed);
  }

  /* ---------- 초상화 조립 ---------- */

  function addPortrait(peopleLayer, frameLayer, spec) {
    var inset = spec.outerW + (spec.matW ? spec.matW : 0);
    var pl = spec.x + inset;
    var pb = spec.y + inset;
    var pw = spec.w - inset * 2;
    var ph = spec.h - inset * 2;

    var pg = peopleLayer.groupItems.add();
    pg.name = spec.name;
    rect(pg, pl, pb, pw, ph, spec.photoBg);
    spec.draw(pg, pl, pb, pw, ph);
    clipToRect(pg, pl, pb, pw, ph);

    var fg = frameLayer.groupItems.add();
    fg.name = spec.name + " 액자";
    if (spec.matW && spec.mat) {
      frameStroke(
        fg,
        spec.x + spec.outerW,
        spec.y + spec.outerW,
        spec.w - spec.outerW * 2,
        spec.h - spec.outerW * 2,
        spec.matW,
        spec.mat
      );
    }
    frameStroke(fg, spec.x, spec.y, spec.w, spec.h, spec.outerW, spec.outer);
  }

  function main() {
    var W = 1200;
    var H = 1200;
    var doc = app.documents.add(DocumentColorSpace.RGB, W, H);
    try {
      doc.rulerOrigin = [0, 0];
    } catch (eIgnore) {}
    try {
      app.coordinateSystem = CoordinateSystem.DOCUMENTCOORDINATESYSTEM;
    } catch (eIgnore) {}

    C = makeColors();

    var bgLayer = doc.layers[0];
    bgLayer.name = "배경";
    try {
      bgLayer.color = C.wall;
    } catch (eIgnore) {}

    var peopleLayer = doc.layers.add();
    peopleLayer.name = "인물";
    try {
      peopleLayer.color = C.skinRed;
    } catch (eIgnore) {}

    var frameLayer = doc.layers.add();
    frameLayer.name = "액자";
    try {
      frameLayer.color = C.pinkFrame;
    } catch (eIgnore) {}

    rect(bgLayer, 0, 0, W, H, C.wall);

    addPortrait(peopleLayer, frameLayer, {
      name: "01 왼쪽 상단",
      x: -12,
      y: 820,
      w: 132,
      h: 300,
      outer: C.orangeFrame,
      outerW: 16,
      mat: C.salmon,
      matW: 12,
      photoBg: C.peachBg,
      draw: drawTopLeftSliver
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "02 어머니와 아이",
      x: 160,
      y: 638,
      w: 400,
      h: 562,
      outer: C.ivory,
      outerW: 42,
      photoBg: C.salmon,
      draw: drawMotherChild
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "03 상단 크롭",
      x: 578,
      y: 938,
      w: 406,
      h: 262,
      outer: C.pinkFrame,
      outerW: 24,
      photoBg: C.cream,
      draw: drawCroppedTorso
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "04 오른쪽 상단",
      x: 1002,
      y: 988,
      w: 220,
      h: 212,
      outer: C.black,
      outerW: 18,
      photoBg: C.orangeFrame,
      draw: drawTopRightCrop
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "05 왼쪽 중간",
      x: -12,
      y: 588,
      w: 150,
      h: 216,
      outer: C.ivory,
      outerW: 14,
      photoBg: C.peachBg,
      draw: drawRedBlackShirt
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "06 갈색 머리",
      x: 1002,
      y: 638,
      w: 220,
      h: 334,
      outer: C.pinkFrame,
      outerW: 16,
      mat: C.ivory,
      matW: 12,
      photoBg: C.blueGray,
      draw: drawBrownHair
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "07 커플",
      x: 578,
      y: 394,
      w: 406,
      h: 528,
      outer: C.pinkFrame,
      outerW: 22,
      mat: C.ivory,
      matW: 16,
      photoBg: C.blueGray,
      draw: drawCouple
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "08 노란 니트",
      x: -12,
      y: 244,
      w: 156,
      h: 328,
      outer: C.orangeFrame,
      outerW: 16,
      photoBg: C.orangeBg,
      draw: drawYellowShirt
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "09 긴 생머리",
      x: 142,
      y: 170,
      w: 396,
      h: 450,
      outer: C.black,
      outerW: 30,
      photoBg: C.beigeBg,
      draw: drawLongHair
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "10 금발",
      x: 1002,
      y: 238,
      w: 220,
      h: 384,
      outer: C.pinkFrame,
      outerW: 18,
      photoBg: C.salmonDeep,
      draw: drawBlonde
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "11 왼쪽 하단",
      x: -12,
      y: -24,
      w: 156,
      h: 252,
      outer: C.ivory,
      outerW: 16,
      photoBg: C.cream,
      draw: drawBottomLeft
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "12 안경 남성",
      x: 160,
      y: -24,
      w: 172,
      h: 178,
      outer: C.orangeFrame,
      outerW: 14,
      photoBg: C.orangeBg,
      draw: drawGlassesGuy
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "13 대머리 안경",
      x: 342,
      y: -24,
      w: 128,
      h: 156,
      outer: C.ivory,
      outerW: 12,
      photoBg: C.peachBg,
      draw: drawBaldRed
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "14 흰 수염",
      x: 560,
      y: -24,
      w: 426,
      h: 400,
      outer: C.black,
      outerW: 16,
      mat: C.ivory,
      matW: 30,
      photoBg: C.salmon,
      draw: drawOlderMan
    });

    addPortrait(peopleLayer, frameLayer, {
      name: "15 오른쪽 하단",
      x: 1002,
      y: -24,
      w: 220,
      h: 246,
      outer: C.ivory,
      outerW: 14,
      photoBg: C.cream,
      draw: drawBottomRightPair
    });

    doc.selection = null;
    app.redraw();
  }

  try {
    main();
  } catch (err) {
    alert("스크립트 오류:\n" + err);
  }
})();
