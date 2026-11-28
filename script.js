(function () {
 'use strict';

 var canvas = document.getElementById('c');
 var ctx = canvas.getContext('2d');
 var TAU = Math.PI * 2;
 var W, H, dpr, focal, bgCanvas;
 var CAM_D = 34;
 var CAM_Y = -1;
 var isMobile = /Android|iPhone|iPad|iPod|MicroMessenger/i.test(navigator.userAgent || '');

 var treePoints = [], orbitPoints = [], sparkles = [], petals = [], ringPoints = [];
 var sprites = [], glowSprite, raySprite;
 var PALETTE = [
  [255, 255, 255], [207, 235, 255], [164, 214, 255],
  [125, 190, 245], [90, 165, 230], [240, 248, 255]
 ];
 var greeting = 'Merry Christmas';

 function rand(max, min) {
  if (min === undefined) min = 0;
  return min + Math.random() * (max - min);
 }

 function edgePos() {
  var side = Math.random();
  if (side < 0.5) return [rand(-W * 0.25, W * 1.25), rand(-H * 0.1, -H * 0.02)];
  return [side < 0.75 ? rand(-W * 0.15, -W * 0.02) : rand(W * 1.02, W * 1.15), rand(H * 1.15, -H * 0.25)];
 }

 function makeSprite(rgb, size) {
  var s = size || 48;
  var cv = document.createElement('canvas');
  cv.width = cv.height = s;
  var g = cv.getContext('2d');
  var grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.13, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.95)');
  grad.addColorStop(0.38, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.22)');
  grad.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  return cv;
 }

 function makeGlowSprite() {
  var s = 256;
  var cv = document.createElement('canvas');
  cv.width = cv.height = s;
  var g = cv.getContext('2d');
  var grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.12, 'rgba(215,240,255,0.75)');
  grad.addColorStop(0.36, 'rgba(95,175,240,0.2)');
  grad.addColorStop(1, 'rgba(20,70,130,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, s, s);
  return cv;
 }

 function makeRaySprite() {
  var w = 128, h = 10;
  var cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  var g = cv.getContext('2d');
  var grad = g.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(245,252,255,0.95)');
  grad.addColorStop(1, 'rgba(125,190,245,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(w, h / 2);
  g.lineTo(0, h);
  g.closePath();
  g.fill();
  return cv;
 }

 function makeBackground() {
  bgCanvas = document.createElement('canvas');
  bgCanvas.width = Math.max(1, Math.floor(W));
  bgCanvas.height = Math.max(1, Math.floor(H));
  var g = bgCanvas.getContext('2d');
  var grad = g.createRadialGradient(W * 0.58, H * 0.36, 0, W * 0.58, H * 0.36, Math.max(W, H) * 0.85);
  grad.addColorStop(0, '#153a52');
  grad.addColorStop(0.42, '#0b2134');
  grad.addColorStop(1, '#020811');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  var mist = g.createLinearGradient(0, H * 0.45, 0, H);
  mist.addColorStop(0, 'rgba(24,74,105,0)');
  mist.addColorStop(1, 'rgba(38,105,140,0.28)');
  g.fillStyle = mist;
  g.fillRect(0, H * 0.45, W, H * 0.55);

  g.globalAlpha = 0.52;
  g.fillStyle = '#041320';
  for (var i = 0; i < 9; i++) {
   var x = W * (0.06 + i * 0.115);
   var peak = H * (0.31 + Math.sin(i * 1.7) * 0.045);
   g.beginPath();
   g.moveTo(x - W * 0.06, H * 0.68);
   g.lineTo(x, peak);
   g.lineTo(x + W * 0.07, H * 0.68);
   g.closePath();
   g.fill();
  }
  g.globalAlpha = 1;
}

 function buildScene() {
  treePoints = [];
  var total = isMobile ? 3400 : 7600;
  var strings = 5, turns = isMobile ? 22 : 28;
  for (var i = 0; i < total; i++) {
   var st = i % strings;
   var t = Math.floor(i / strings) / (total / strings);
   var radius = 8.2 * Math.pow(1 - t, 0.88) + 0.15;
   var ang = t * turns * TAU + st * TAU / strings;
   var j = 0.1;
   var ep = edgePos();
   treePoints.push({
    x: Math.cos(ang) * radius + rand(j, -j),
    y: -9.5 + t * 16.3 + rand(j, -j),
    z: Math.sin(ang) * radius + rand(j, -j),
    t: t,
    c: Math.floor(Math.random() * PALETTE.length),
    base: rand(0.13, 0.45),
    phase: rand(TAU),
    fade: t > 0.92 ? 1 - (t - 0.92) / 0.08 * 0.35 : 1,
    sx: ep[0],
    sy: ep[1]
   });
  }

  ringPoints = [];
  var ringCount = isMobile ? 180 : 360;
  for (var r = 0; r < ringCount; r++) {
   ringPoints.push({
    t: rand(0.94, 0.04),
    a0: rand(TAU),
    spd: rand(0.45, 0.16) * (Math.random() < 0.5 ? -1 : 1),
    ph: rand(TAU),
    c: Math.floor(Math.random() * PALETTE.length),
    size: rand(0.38, 0.16)
   });
  }

  orbitPoints = [];
  var orbitCount = isMobile ? 150 : 300;
  for (var o = 0; o < orbitCount; o++) {
   orbitPoints.push({
    a0: rand(TAU),
    r: rand(11, 3),
    y: rand(6, -8.5),
    spd: rand(0.8, 0.25) * (Math.random() < 0.5 ? -1 : 1),
    ws: rand(1.2, 0.3),
    ph: rand(TAU),
    c: Math.floor(Math.random() * PALETTE.length),
    size: rand(0.26, 0.1)
   });
  }

  sparkles = [];
  var sparkleCount = isMobile ? 90 : 180;
  for (var s = 0; s < sparkleCount; s++) {
   sparkles.push({
    x: rand(W, -W * 0.1), y: rand(H, -H * 0.2),
    r: rand(28, 5), speed: rand(0.45, 0.08),
    drift: rand(TAU), alpha: rand(0.22, 0.04)
   });
  }

  petals = [];
  var petalCount = isMobile ? 44 : 90;
  for (var p = 0; p < petalCount; p++) {
   petals.push({
    x: rand(W), y: rand(H),
    r: rand(3.8, 1.4), sp: rand(1.1, 0.32),
    sw: rand(TAU), rot: rand(TAU), rs: rand(0.035, -0.035)
   });
  }
}

 function resize() {
  W = window.innerWidth;
  H = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = W + 'px';
  canvas.style.height = H + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  focal = Math.max(760, H * 1.3);
  if (isMobile && W > H) focal = Math.max(620, H * 1.15);
  makeBackground();
  buildScene();
}

 function project(x, y, z, angle) {
  var ca = Math.cos(angle), sa = Math.sin(angle);
  var xr = x * ca - z * sa;
  var zr = x * sa + z * ca;
  var scale = focal / (CAM_D - zr);
  return {
   x: W / 2 + xr * scale,
   y: H / 2 - (y - CAM_Y) * scale,
   scale: scale,
   z: zr
  };
}

 function drawBackground(time, dt) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.drawImage(bgCanvas, 0, 0, W, H);

  ctx.globalCompositeOperation = 'lighter';
  for (var i = 0; i < sparkles.length; i++) {
   var f = sparkles[i];
   f.y -= f.speed * dt * 60;
   f.x += Math.sin(f.drift + f.y * 0.008) * 0.35;
   if (f.y < -f.r) { f.y = H + f.r; f.x = rand(W, -W * 0.1); }
   var size = f.r * 2;
   var flick = 0.65 + 0.35 * Math.sin(time * 1.1 + f.drift);
   ctx.globalAlpha = Math.min(1, f.alpha * flick);
   ctx.drawImage(sprites[0], f.x - size / 2, f.y - size / 2, size, size);
  }
}

 function drawFireworks(time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  var cycles = [[0.45, W * 0.83, H * 0.24], [3.5, W * 0.22, H * 0.19], [6.3, W * 0.72, H * 0.16]];
  for (var c = 0; c < cycles.length; c++) {
   var item = cycles[c];
   var k = (time + c * 1.7) % 8;
   if (k > 1.8) continue;
   var phase = k / 1.8;
   var radius = 18 + phase * Math.min(W * 0.13, 150);
   var alpha = Math.pow(1 - phase, 1.5) * 0.8;
   ctx.globalAlpha = alpha;
   for (var i = 0; i < 28; i++) {
    var a = i * TAU / 28 + c * 0.3;
    var len = radius * (0.72 + (i % 3) * 0.12);
    ctx.drawImage(sprites[3], item[0] + Math.cos(a) * len - 3, item[1] + Math.sin(a) * len - 3, 6, 6);
   }
  }
  ctx.restore();
}

 function drawGroundGlow(time) {
  var p = project(0, -10.2, 0, 0);
  var pulse = 1 + 0.12 * Math.sin(time * 1.4);
  var R = focal * 0.42 * pulse;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.55;
  ctx.drawImage(glowSprite, W / 2 - R, p.y - R * 0.13, R * 2, R * 0.26);
  ctx.restore();
}

 function drawTree(time, angle, intro) {
  ctx.globalCompositeOperation = 'lighter';
  var pts = treePoints;
  var breathe = 1 + 0.04 * Math.sin(time * 0.8);
  for (var i = 0; i < pts.length; i++) {
   var pt = pts[i];
   var p = project(pt.x * breathe, pt.y, pt.z * breathe, angle);
   var px = W / 2 + (p.x - W / 2) * intro;
   var py = H / 2 + (p.y - H / 2) * intro;
   var cx = pt.sx + (px - pt.sx) * intro;
   var cy = pt.sy + (py - pt.sy) * intro;
   var drift = (1 - intro) * 7;
   cx += Math.sin(time * 2 + pt.phase) * drift;
   cy += Math.cos(time * 1.8 + pt.phase) * drift;

   var depth = (p.z + 8) / 16;
   if (depth < 0) depth = 0;
   if (depth > 1) depth = 1;
   var twinkle = 0.5 + 0.5 * Math.sin(time * 3.6 + pt.phase);
   var wave = 0.5 + 0.5 * Math.sin(time * 2.8 - pt.t * 32);
   var size = pt.base * p.scale * (0.72 + 0.45 * twinkle + 0.25 * wave);
   if (size < 0.8) size = 0.8;
   ctx.globalAlpha = Math.min(1, (0.18 + 0.5 * twinkle) * (0.35 + 0.65 * depth) * pt.fade * (0.25 + 0.75 * intro));
   ctx.drawImage(sprites[pt.c], cx - size / 2, cy - size / 2, size, size);
  }
}

 function drawRings(time, angle) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (var i = 0; i < ringPoints.length; i++) {
   var rp = ringPoints[i];
   var t = rp.t;
   var radius = 8.2 * Math.pow(1 - t, 0.88) + 0.2;
   var a = rp.a0 + time * rp.spd;
   var p = project(Math.cos(a) * radius, -9.5 + t * 16.3, Math.sin(a) * radius, angle);
   var tw = 0.5 + 0.5 * Math.sin(time * 2.4 + rp.ph);
   var size = rp.size * p.scale * (0.7 + 0.6 * tw);
   ctx.globalAlpha = (0.25 + 0.5 * tw) * 0.75;
   ctx.drawImage(sprites[rp.c], p.x - size / 2, p.y - size / 2, size, size);
  }
  ctx.restore();
}

 function drawOrbits(time, angle) {
  ctx.globalCompositeOperation = 'lighter';
  for (var i = 0; i < orbitPoints.length; i++) {
   var o = orbitPoints[i];
   var a = o.a0 + time * o.spd;
   var yy = o.y + Math.sin(time * o.ws + o.ph) * 0.5;
   var p = project(Math.cos(a) * o.r, yy, Math.sin(a) * o.r, angle);
   var tw = 0.5 + 0.5 * Math.sin(time * 2.6 + o.ph);
   var size = o.size * p.scale * (0.7 + 0.5 * tw);
   ctx.globalAlpha = (0.2 + 0.45 * tw) * 0.7;
   ctx.drawImage(sprites[o.c], p.x - size / 2, p.y - size / 2, size, size);
  }
}

 function drawSnowflake(x, y, radius, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, radius * 0.22);
  ctx.globalAlpha = 0.6;
  ctx.beginPath();
  for (var arm = 0; arm < 6; arm++) {
   var angle = arm * Math.PI / 3;
   var dx = Math.cos(angle) * radius;
   var dy = Math.sin(angle) * radius;
   ctx.moveTo(0, 0);
   ctx.lineTo(dx, dy);
   ctx.moveTo(dx * 0.55, dy * 0.55);
   ctx.lineTo(dx * 0.72 - dy * 0.14, dy * 0.72 + dx * 0.14);
   ctx.moveTo(dx * 0.55, dy * 0.55);
   ctx.lineTo(dx * 0.72 + dy * 0.14, dy * 0.72 - dx * 0.14);
  }
  ctx.stroke();
  ctx.restore();
}

 function drawSnow(dt) {
  ctx.globalCompositeOperation = 'source-over';
  for (var i = 0; i < petals.length; i++) {
   var p = petals[i];
   p.y += p.sp * dt * 60;
   p.x += Math.sin(p.sw + p.y * 0.01) * 0.45;
   p.rot += p.rs;
   if (p.y > H + 10) { p.y = -10; p.x = rand(W); }
   drawSnowflake(p.x, p.y, p.r, p.rot, 'rgba(220,240,255,0.78)');
  }
}

 function drawStar(time, angle) {
  var p = project(0, 7.7, 0, angle);
  var pulse = 1 + 0.14 * Math.sin(time * 3);
  var R = focal * 0.2;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(p.x, p.y);
  ctx.scale(pulse, pulse);
  ctx.globalAlpha = 1;
  ctx.drawImage(glowSprite, -R, -R, R * 2, R * 2);

  var rayLen = focal * 0.3;
  for (var i = 0; i < 12; i++) {
   ctx.save();
   ctx.rotate(i * Math.PI / 6 + time * 0.4);
   var len = rayLen * (i % 2 === 0 ? 1 : 0.55);
   ctx.globalAlpha = 0.75;
   ctx.drawImage(raySprite, 0, -4, len, 8);
   ctx.restore();
  }

  ctx.rotate(-time * 0.25);
  var sr = focal * 0.038;
  ctx.beginPath();
  for (var k = 0; k < 10; k++) {
   var r = k % 2 === 0 ? sr : sr * 0.4;
   var a = k * Math.PI / 5 - Math.PI / 2;
   var x = Math.cos(a) * r, y = Math.sin(a) * r;
   if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(250,253,255,1)';
  ctx.shadowColor = 'rgba(140,205,255,1)';
  ctx.shadowBlur = 45;
  ctx.fill();
  ctx.restore();
}

 function drawGreeting(time) {
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  var size = Math.max(36, Math.min(86, W * 0.075));
  ctx.font = 'italic bold ' + size + 'px "Brush Script MT","Segoe Script","Snell Roundhand",cursive';
  var y = H * 0.9;
  var shift = 0.5 + 0.5 * Math.sin(time * 0.8);
  var g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35 + shift * 0.2, '#e8f5ff');
  g.addColorStop(0.7, '#9fd3ff');
  g.addColorStop(1, '#4aa3df');
  ctx.fillStyle = g;
  ctx.shadowColor = 'rgba(125,190,245,0.75)';
  ctx.shadowBlur = 22 + 10 * Math.sin(time * 1.6);
  ctx.fillText(greeting, W / 2, y, W * 0.92);
  ctx.shadowBlur = 0;
}

 var last = 0;
 var startTime = 0;

 function render() {
  var now = (window.performance && performance.now) ? performance.now() : Date.now();
  if (!startTime) startTime = now;
  var time = (now - startTime) / 1000;
  var dt = last ? Math.min(0.05, time - last) : 0.016;
  last = time;

  var intro = Math.min(1, time / 2.4);
  intro = 1 - Math.pow(1 - intro, 3);
  var angle = time * 0.28 + Math.sin(time * 0.35) * 0.08;

  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  drawBackground(time, dt);
  drawFireworks(time);
  drawGroundGlow(time);
  drawTree(time, angle, intro);
  drawRings(time, angle);
  drawOrbits(time, angle);
  drawSnow(dt);
  drawStar(time, angle);
  drawGreeting(time);
}

 function rafLoop() {
  render();
  requestAnimationFrame(rafLoop);
}

 var editBtn = document.getElementById('editBtn');
 var panel = document.getElementById('panel');
 var msgInput = document.getElementById('msgInput');
 var applyBtn = document.getElementById('applyBtn');
 var copyBtn = document.getElementById('copyBtn');
 var closeBtn = document.getElementById('closeBtn');
 var toast = document.getElementById('toast');
 var toastTimer;

 function showToast(text) {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
}

 function readGreeting() {
  var fromHash = '';
  var fromQuery = '';
  var saved = '';
  try { fromHash = new URLSearchParams(location.hash.replace(/^#/, '')).get('msg') || ''; } catch (error) {}
  try { fromQuery = new URLSearchParams(location.search).get('msg') || ''; } catch (error) {}
  try { saved = localStorage.getItem('xmas-greeting') || ''; } catch (error) {}
  return fromHash || fromQuery || saved || greeting;
}

 function setGreeting(text, updateHash) {
  greeting = (text || '').trim() || 'Merry Christmas';
  msgInput.value = greeting;
  try { localStorage.setItem('xmas-greeting', greeting); } catch (error) {}
  if (updateHash) {
   try {
    history.replaceState(null, '', location.pathname + location.search + '#msg=' + encodeURIComponent(greeting));
   } catch (error) {}
  }
}

 function shareUrl() {
  return location.href.split('#')[0] + '#msg=' + encodeURIComponent(greeting);
}

 function fallbackCopy(text) {
  var input = document.createElement('textarea');
  input.value = text;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  input.setSelectionRange(0, input.value.length);
  try {
   document.execCommand('copy');
   showToast('链接已复制，可以发给好友了');
  } catch (error) {
   showToast('复制失败，请手动复制地址栏链接');
  }
  document.body.removeChild(input);
}

 function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
   navigator.clipboard.writeText(text).then(function () {
    showToast('链接已复制，可以发给好友了');
   }).catch(function () {
    fallbackCopy(text);
   });
  } else {
   fallbackCopy(text);
  }
}

 editBtn.addEventListener('click', function () { panel.hidden = false; msgInput.focus(); });
 closeBtn.addEventListener('click', function () { panel.hidden = true; });
 applyBtn.addEventListener('click', function () {
  setGreeting(msgInput.value, true);
  showToast('祝福语已更新');
 });
 copyBtn.addEventListener('click', function () {
  setGreeting(msgInput.value, true);
  copyText(shareUrl());
 });
 msgInput.addEventListener('keydown', function (event) {
  if (event.key === 'Enter') {
   setGreeting(msgInput.value, true);
   panel.hidden = true;
   showToast('祝福语已更新');
  }
 });

 var musicBtn = document.getElementById('musicBtn');
 var bgm = new Audio('jingle-pop.mp3?v=3');
 var isPlaying = false;

 function startMusic() {
  bgm.currentTime = 0;
  var playPromise = bgm.play();
  if (playPromise && playPromise.catch) {
   playPromise.then(function () {
    isPlaying = true;
    musicBtn.textContent = '♫ 音乐';
    musicBtn.classList.add('on');
   }).catch(function () {
    showToast('点一下按钮再播放音乐');
   });
  } else {
   isPlaying = true;
   musicBtn.textContent = '♫ 音乐';
   musicBtn.classList.add('on');
  }
}

 function stopMusic() {
  bgm.pause();
  bgm.currentTime = 0;
  isPlaying = false;
  musicBtn.textContent = '♪ 音乐';
  musicBtn.classList.remove('on');
}

 bgm.addEventListener('ended', function () {
  isPlaying = false;
  musicBtn.textContent = '♪ 音乐';
  musicBtn.classList.remove('on');
 });

 musicBtn.addEventListener('click', function () {
  if (isPlaying) stopMusic(); else startMusic();
 });

 window.addEventListener('hashchange', function () { setGreeting(readGreeting(), false); });
 window.addEventListener('resize', resize);

 for (var i = 0; i < PALETTE.length; i++) sprites.push(makeSprite(PALETTE[i]));
 glowSprite = makeGlowSprite();
 raySprite = makeRaySprite();
 setGreeting(readGreeting(), false);
 resize();
 requestAnimationFrame(rafLoop);
})();
