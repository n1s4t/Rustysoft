// A fixed pixel grid keeps the mountain ridges and the railway aligned at any width.
export function landscape() {
  let seed = 126;
  const random = n => Math.floor(((seed = seed * 16807 % 2147483647) / 2147483647) * n);
  const layers = [];
  function layer(fill, paint) {
    let d = '';
    paint((x, y, w = 1, h = 1) => {
      if (h > 0 && w > 0) d += `M${x} ${y}h${w}v${h}h-${w}Z`;
    });
    layers.push(`<path fill="${fill}" d="${d}"/>`);
  }
  const sky = ['#162a45','#24385b','#394672','#575786','#82638d','#ab6f8c','#d68083','#f49b7c','#ffc58b'];
  sky.forEach((color, i) => layer(color, rect => {
    const y = i * 8;
    rect(0, y, 400, 116 - y);
    if (i) for (let x = 0; x < 400; x += 2) rect(x, y - 1);
  }));
  layer('#ffdbb1', rect => {
    for (let i = 0; i < 110; i++) rect(random(400), random(47));
    for (const [x,y] of [[52,19],[90,31],[136,8],[267,10],[315,25],[366,13]]) {
      rect(x - 1,y,3); rect(x,y - 1,1,3);
    }
    for (const [x,y] of [[12,36],[64,42],[310,42],[356,31],[143,53],[235,49]]) {
      rect(x,y,27); rect(x + 7,y - 2,13,2); rect(x + 11,y - 3,5); rect(x + 31,y,6);
    }
  });
  layer('#fff1bb', rect => {
    for (let y = -13; y <= 13; y++) {
      const radius = Math.round(Math.sqrt(182 - y * y));
      if (y !== 5 && y !== 9) rect(279 - radius, 62 + y, radius * 2);
    }
  });

  const letters = {
    R:[30,17,17,30,20,18,17], U:[17,17,17,17,17,17,14],
    S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], Y:[17,17,10,4,4,4,4],
    O:[14,17,17,17,17,17,14], F:[31,16,16,30,16,16,16]
  };
  for (const [dy,color] of [[2,'#483856'],[0,'#fff2cf']]) {
    layer(color, rect => {
      [...'RUSTYSOFT'].forEach((letter, i) => letters[letter].forEach((row, y) => {
        for (let x = 0; x < 5; x++) {
          if (row & (16 >> x)) rect(93 + i * 24 + x * 4, 14 + y * 4 + dy, 4, 4);
        }
      }));
    });
  }

  function ridge(points, color, snow) {
    const heights = [];
    for (let i = 1; i < points.length; i++) {
      const [start, a] = points[i - 1], [end, b] = points[i];
      for (let x = start; x < end; x++) {
        heights[x] = Math.round(a + (b - a) * (x - start) / (end - start)) + random(2);
      }
    }
    layer(color, rect => heights.forEach((y,x) => rect(x, y, 1, 116 - y)));
    if (snow) layer(snow, rect => heights.forEach((y,x) => {
      const lit = heights[x + 4] > y;
      rect(x, y, 1, Math.min(68 - y, (lit ? 6 : 1) + random(4) + Math.round(2 * Math.sin(x))));
    }));
  }
  ridge([[0,47],[31,65],[66,39],[99,68],[123,51],[155,69],[175,58],[207,76],[236,55],
    [255,69],[271,72],[303,58],[320,62],[351,37],[380,55],[400,46]], '#685578', '#ffb394');
  ridge([[0,58],[23,47],[55,66],[74,57],[127,76],[157,67],[217,84],[253,69],[281,80],
    [323,54],[341,66],[378,45],[400,57]], '#414865', '#a97d94');
  layer('#ef9c80', rect => {
    rect(0,82,400,34);
    for (let i=0; i<50; i++) rect(random(400),80+random(3),random(12));
  });
  layer('#ffdb9b', rect => {
    for (let i=0; i<36; i++) rect(256+random(38),82+random(31),3+random(12));
  });
  layer('#a26e85', rect => {
    for (let i=0; i<100; i++) rect(random(400),83+random(32),3+random(24));
  });
  function forest(color, base, size) {
    layer(color, rect => {
      for (let x=0; x<400; x++) {
        const edge = Math.abs(x - 209) / 200;
        const y = Math.round(base - 41 * edge * edge + 3 * Math.sin(x / 22));
        rect(x,y,1,116-y);
        if (x % 6 || y > 113) continue;
        const h = 6 + random(size);
        for (let j=0; j<h; j++) {
          const r = Math.floor(j * .24 + (j % 5) * .43);
          rect(x-r, y-h+j, 2*r+1);
        }
      }
    });
  }
  forest('#2b4655',106,12);
  const ink = '#0d252e';
  layer(ink, rect => {
    rect(0,93,400,4);
    for (let x=0; x<=400; x+=32) {
      rect(x-3,97,6,19); rect(x-5,97,10,7); rect(x-7,97,14,4); rect(x-10,97,20,2);
    }
    rect(0,113,400,3);
  });
  layer('#c77159', rect => {
    rect(0,94,400);
    for (let x=0; x<=400; x+=32) rect(x+3,101,1,11);
  });
  forest(ink,122,20);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 116" shape-rendering="crispEdges">${layers.join('')}</svg>`;
}
