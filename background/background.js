// a floating island made of cubes
(function () {
  const canvas = document.getElementById('scene');
  const g = canvas.getContext('2d');

  g.fillStyle = '#9fc9d6';
  g.fillRect(0, 0, 960, 540);

  g.fillStyle = '#eef5f2';
  [[180, 80], [690, 130], [620, 450], [230, 420]].forEach(([x, y]) => {
    g.fillRect(x, y, 110, 22);
    g.fillRect(x + 25, y - 16, 55, 16);
  });

  const W = 34, H = 17, TALL = 30;

  function face(points, color) {
    g.fillStyle = g.strokeStyle = color;
    g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.closePath();
    g.fill();
    g.stroke();
  }

  // col and row are the ground position, z is the height
  function block(col, row, z, [top, left, right]) {
    const x = 480 + (col - row) * W;
    const y = 270 + (col + row) * H - z * TALL;
    face([[x, y - H], [x + W, y], [x, y + H], [x - W, y]], top);
    face([[x - W, y], [x, y + H], [x, y + H + TALL], [x - W, y + TALL]], left);
    face([[x + W, y], [x, y + H], [x, y + H + TALL], [x + W, y + TALL]], right);
  }

  const GRASS = ['#86ad52', '#8a6442', '#6f4f34'];
  const DIRT  = ['#9a7250', '#8a6442', '#6f4f34'];
  const STONE = ['#a3a19b', '#85837e', '#6b6964'];
  const WATER = ['#4f93b0', '#3f7c98', '#336780'];
  const WOOD  = ['#a07c50', '#755836', '#5c4429'];
  const LEAF  = ['#5f8f45', '#4a7536', '#3a5e2a'];

  // each column hangs lower the closer it is to the middle
  for (let col = -5; col <= 5; col++) {
    for (let row = -5; row <= 5; row++) {
      const dist = Math.hypot(col, row);
      if (dist > 4.6) continue;
      const depth = Math.max(0, Math.round((4.6 - dist) * 1.5) + (col * 3 + row * 5) % 2);
      for (let z = -depth; z <= 0; z++) {
        const pond = z === 0 && col >= 1 && col <= 2 && row >= 0 && row <= 2;
        block(col, row, z, pond ? WATER : z === 0 ? GRASS : z === -1 ? DIRT : STONE);
      }
    }
  }

  // one tree
  for (let z = 1; z <= 3; z++) block(-2, -1, z, WOOD);
  for (let z = 4; z <= 5; z++) {
    const r = z === 4 ? 1 : 0;
    for (let c = -r; c <= r; c++) {
      for (let d = -r; d <= r; d++) block(-2 + c, -1 + d, z, LEAF);
    }
  }
  block(-2, -1, 6, LEAF);
})();
