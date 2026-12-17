export function paint(c: CanvasRenderingContext2D, t: number, level: number, eye: number, closed: boolean, fake: boolean, prop: number, result: number, read: number) {
  const W = 360,
    H = 340,
    ink = '#342b38';
  const oval = (x: number, y: number, a: number, b: number, fill: string, outline = true) => {
    c.beginPath();
    c.ellipse(x, y, Math.max(.5, a), Math.max(.5, b), 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
    if (outline) {
      c.strokeStyle = ink;
      c.lineWidth = 2.3;
      c.stroke()
    }
  };
  const poly = (p: number[][], fill: string) => {
    c.beginPath();
    p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = ink;
    c.lineWidth = 2;
    c.stroke()
  };
  const line = (p: number[][], color = ink, w = 3) => {
    c.beginPath();
    p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke()
  };
  const label = (s: string, x: number, y: number, size = 14, color = ink) => {
    c.font = `900 ${size}px system-ui`;
    c.textAlign = 'center';
    c.fillStyle = color;
    c.fillText(s, x, y)
  };
  c.fillStyle = ['#bce5dc', '#f8d4a2', '#b9cbdc', '#535575'][level];
  c.fillRect(0, 0, W, H);
  oval(304, 38, 22, 22, level === 3 ? '#eee9ba' : '#ffe99b', false);
  for (let i = 0; i < 4; i++) {
    let x = 12 + i * 108;
    poly([
      [x, 156],
      [x + 9, 54],
      [x + 22, 54],
      [x + 30, 156]
    ], '#92705b');
    oval(x + 16, 56, 48, 40, level === 3 ? '#526b69' : '#77b88a', false)
  }
  c.fillStyle = level === 3 ? '#536e65' : '#a7ce83';
  c.fillRect(0, 148, W, 192);
  poly([
    [-20, 272],
    [280, 150],
    [380, 187],
    [120, 340]
  ], '#e6c6a0');
  oval(180, 265, 145, 25, '#a69b79', false);
  // bench, diagonal seat and back
  poly([
    [38, 206],
    [281, 154],
    [321, 179],
    [78, 236]
  ], '#bd7950');
  poly([
    [38, 206],
    [78, 236],
    [78, 247],
    [38, 217]
  ], '#82513d');
  line([
    [70, 230],
    [65, 277]
  ], ink, 7);
  line([
    [299, 182],
    [296, 227]
  ], ink, 7);
  poly([
    [33, 149],
    [277, 100],
    [281, 143],
    [38, 195]
  ], '#d9965c');
  line([
    [37, 171],
    [279, 122]
  ], '#85543c', 3);
  // rival, far side
  c.save();
  c.translate(246, 153);
  let shake = level > 0 ? Math.sin(t * 1.9) * level : 0;
  c.translate(shake, result === 1 ? 8 : 0);
  oval(-3, 57, 44, 43, '#df775b');
  line([
    [-24, 80],
    [-30, 109],
    [-48, 113]
  ], ink, 12);
  line([
    [17, 80],
    [25, 100],
    [43, 101]
  ], ink, 12);
  oval(-45, 50, 13, 19, '#e8ad78');
  oval(42, 45, 12, 17, '#e8ad78');
  oval(0, -17, 55, 62, '#f0bc86');
  poly([
    [-54, -32],
    [-60, -72],
    [-34, -61],
    [-23, -86],
    [-5, -65],
    [15, -87],
    [25, -63],
    [52, -70],
    [55, -31]
  ], '#493340');
  if (level === 2) poly([
    [-57, -54],
    [-10, -107],
    [52, -54]
  ], '#d7e4e7');
  for (const x of [-23, 23]) {
    let h = closed ? 2 : fake ? 8 : 24;
    oval(x, -20, 21, h, '#fff9e9');
    if (!closed) {
      oval(x - 5, -20, 8, Math.min(14, h - 1), '#332d3b');
      oval(x - 7, -25, 2, 2, 'white', false)
    }
    line([
      [x - 17, -49],
      [x + 15, -45 + (fake ? 8 : 0)]
    ], ink, 5);
    if (level === 3) poly([
      [x - 19, -47],
      [x + 19, -47],
      [x + 17, -39],
      [x - 17, -39]
    ], '#e8d6a0')
  }
  oval(0, 5, 9, 7, '#e7a16f');
  oval(0, 26, result === 1 ? 28 : 22, result === 1 ? 24 : 9, '#713c48');
  if (level === 0 && !result) oval(19, 27, 11 + Math.sin(t / 12) * 3, 12, '#f6a2c1');
  c.restore();
  if (level > 0)
    for (let i = 0; i < level + 1; i++) {
      let x = 305 - i * 13,
        y = 223 + i * 5;
      poly([
        [x - 7, y - 14],
        [x + 7, y - 14],
        [x + 5, y],
        [x - 5, y]
      ], '#fff0d4');
      line([
        [x - 8, y - 14],
        [x + 8, y - 14]
      ], ink, 3)
    }
  // foreground player, back and right profile
  c.save();
  c.translate(104, 210);
  c.rotate(eye < 2500 ? Math.sin(t * 2) * .035 : 0);
  oval(-9, 40, 54, 43, '#548cba');
  line([
    [-35, 62],
    [-42, 88],
    [-15, 92]
  ], ink, 13);
  line([
    [20, 62],
    [34, 81],
    [54, 80]
  ], ink, 13);
  oval(-4, -24, 48, 57, '#b87953');
  oval(-30, -22, 36, 53, '#50383b');
  poly([
    [-49, -43],
    [-57, -70],
    [-35, -64],
    [-24, -83],
    [-8, -65],
    [12, -74],
    [27, -50]
  ], '#50383b');
  oval(12, -12, 12, 16, '#c78c62');
  poly([
    [32, -30],
    [52, -16],
    [34, -10]
  ], '#b87953');
  oval(31, -32, 13, Math.max(1, 17 * eye / 10000), '#fff8e7');
  if (eye > 700) oval(36, -32, 4, Math.max(1, 9 * eye / 10000), ink);
  line([
    [20, -52],
    [40, -49]
  ], ink, 4);
  line([
    [34, 3],
    [43, 5]
  ], ink, 3);
  if (eye < 3500) oval(12, -52, 4, 8, '#b9efff');
  c.restore();
  if (prop) {
    let x = 185 + Math.sin(t * .12) * 36,
      y = 95 + Math.cos(t * .12) * 12;
    if (prop === 1) {
      oval(x, y, 19, 13, '#ffd04f');
      oval(x + 13, y - 13, 11, 11, '#ffd04f');
      poly([
        [x + 20, y - 14],
        [x + 34, y - 10],
        [x + 20, y - 6]
      ], '#ef8848');
      oval(x + 16, y - 16, 2, 2, ink, false)
    } else {
      oval(x, y, 22, 17, '#e96360');
      oval(x - 14, y + 9, 10, 9, '#e96360')
    }
    label('SWAT!', 180, 66, 19, '#a52d43')
  }
  c.fillStyle = '#fff5d9';
  c.fillRect(8, 8, 344, 31);
  label(['SMUG ROOKIE', 'TRIPLE ESPRESSO', 'MIND READER', 'FINAL GREMLIN'][level], 180, 29, 17);
  c.fillStyle = '#fff5d9';
  c.fillRect(10, 278, 340, 54);
  label(result === 1 ? 'MY EYES!!' : result ? 'CHICKEN!' : prop ? 'Incoming!' : read ? 'I know your rhythm.' : fake ? '...gotcha?' : 'You look nervous.', 180, 296, 14);
  c.fillStyle = ink;
  c.fillRect(22, 305, 316, 13);
  c.fillStyle = eye < 2500 ? '#ed6570' : '#6bbd87';
  c.fillRect(24, 307, 312 * eye / 10000, 9);
  label('YOUR EYELIDS', 180, 330, 10);
}