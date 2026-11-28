(function () {
  'use strict';
  var canvas = document.getElementById('c');
  var ctx = canvas.getContext('2d');
  var TAU = Math.PI * 2;
  var STAGE_W = 1280, STAGE_H = 720;
  var W, H, dpr, stageScale, offX, offY;
  var isMobile = /Android|iPhone|iPad|iPod|MicroMessenger/i.test(navigator.userAgent || '');
  var TREE_X = 848, TREE_TOP = 128, TREE_H = 470, TREE_R = 168;
  var greeting = 'Merry Christmas';
  var treePoints = [], snow = [], fireworks = [], bgStars = [];
  var codeLines = ['import turtle','import random','from math import sin, cos','','def draw_tree(t, length, depth):','    if depth == 0:','        t.color("white")','        t.dot(3)','        return','    for i in range(7):','        x = sin(i * 0.9) * length','        t.forward(x)','        draw_tree(t, length * 0.72, depth - 1)','','screen = turtle.Screen()','screen.bgcolor("#0b2c2e")','t = turtle.Turtle()','t.speed(0)','t.left(90)','t.penup()','t.goto(0, -260)','t.pendown()','draw_tree(t, 125, 5)','','for i in range(360):','    x = random.randint(-300, 300)','    y = random.randint(-80, 320)','    t.goto(x, y)','    t.dot(2, "gold")','','turtle.done()'];
  function rand(max, min) { if (min === undefined) min = 0; return min + Math.random() * (max - min); }
  function buildScene() {
    treePoints = [];
    var strands = 9, perStrand = isMobile ? 430 : 760;
    for (var s = 0; s < strands; s++) for (var i = 0; i < perStrand; i++) {
      var t = i / perStrand, a = t * 26 * TAU + s * TAU / strands, r = TREE_R * Math.pow(1 - t, 0.92) + 1.2;
      treePoints.push({ t: t, a: a, r: r, size: rand(2.1, 0.9), gold: Math.random() < 0.035, ph: rand(TAU) });
    }
    bgStars = [];
    for (var b = 0; b < 190; b++) bgStars.push({ x: rand(STAGE_W), y: rand(STAGE_H * 0.78), r: rand(1.6, 0.3), a: rand(0.7, 0.12), ph: rand(TAU) });
    snow = [];
    for (var n = 0; n < (isMobile ? 60 : 110); n++) snow.push({ x: rand(STAGE_W), y: rand(STAGE_H), r: rand(3.2, 1), sp: rand(0.9, 0.3), sw: rand(TAU), rot: rand(TAU), rs: rand(0.03, -0.03) });
    fireworks = [];
    var origins = [[1120, 180], [640, 150], [1180, 330]];
    for (var f = 0; f < origins.length; f++) {
      var particles = [];
      for (var q = 0; q < 90; q++) particles.push({ a: rand(TAU), sp: rand(1.4, 0.35), ph: rand(TAU), size: rand(2.4, 0.8) });
      fireworks.push({ x: origins[f][0], y: origins[f][1], t0: f * 2.7, dur: 2.6, particles: particles });
    }
  }
  function resize() {
    W = window.innerWidth; H = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    stageScale = Math.min(W / STAGE_W, H / STAGE_H);
    offX = (W - STAGE_W * stageScale) / 2; offY = (H - STAGE_H * stageScale) / 2;
  }
  function drawBackground(time) {
    var g = ctx.createRadialGradient(860, 300, 0, 860, 300, 820);
    g.addColorStop(0, '#123840'); g.addColorStop(0.45, '#0a252b'); g.addColorStop(1, '#03100f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < bgStars.length; i++) {
      var st = bgStars[i], tw = 0.55 + 0.45 * Math.sin(time * 1.5 + st.ph);
      ctx.globalAlpha = st.a * tw; ctx.fillStyle = '#dff2ff';
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#061c1e';
    for (var m = 0; m < 11; m++) {
      var mx = m * 130 - 40, peak = 300 + Math.sin(m * 1.8) * 55;
      ctx.beginPath(); ctx.moveTo(mx - 90, 520); ctx.lineTo(mx, peak); ctx.lineTo(mx + 100, 520); ctx.closePath(); ctx.fill();
    }
    var ground = ctx.createLinearGradient(0, 500, 0, STAGE_H);
    ground.addColorStop(0, 'rgba(10,50,52,0)'); ground.addColorStop(1, 'rgba(16,72,70,0.5)');
    ctx.fillStyle = ground; ctx.fillRect(0, 500, STAGE_W, STAGE_H - 500);
  }
  function drawTree(time, intro) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    var rot = time * 0.22, focal = 780;
    for (var i = 0; i < treePoints.length; i++) {
      var p = treePoints[i], a = p.a + rot, x = Math.cos(a) * p.r, z = Math.sin(a) * p.r, scale = focal / (focal - z);
      var px = TREE_X + x * scale, py = TREE_TOP + p.t * TREE_H;
      var cx = TREE_X + (px - TREE_X) * intro, cy = TREE_TOP - 120 + (py - (TREE_TOP - 120)) * intro;
      var tw = 0.62 + 0.38 * Math.sin(time * 3.2 + p.ph), size = p.size * scale * (0.8 + 0.4 * tw);
      ctx.globalAlpha = Math.min(1, (0.35 + 0.5 * tw) * (0.5 + 0.5 * ((z + TREE_R) / (TREE_R * 2))) * intro);
      ctx.fillStyle = p.gold ? '#ffe6a8' : (i % 5 === 0 ? '#cfeaff' : '#f4fbff');
      ctx.beginPath(); ctx.arc(cx, cy, size, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  function drawRibbons(time) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (var k = 0; k < 9; k++) {
      var t = 0.08 + k * 0.1, r = TREE_R * Math.pow(1 - t, 0.92), y = TREE_TOP + t * TREE_H, phase = time * 0.35 + k * 0.4;
      ctx.globalAlpha = 0.14 + 0.08 * Math.sin(time * 1.4 + k);
      ctx.strokeStyle = k % 3 === 0 ? '#ffe9b0' : '#d8f0ff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(TREE_X, y, r, r * 0.28, Math.sin(phase) * 0.15, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  function drawTopStar(time) {
    var x = TREE_X, y = TREE_TOP - 6, pulse = 1 + 0.12 * Math.sin(time * 3);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(pulse, pulse);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, 62);
    g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.18, 'rgba(210,238,255,0.55)'); g.addColorStop(1, 'rgba(120,190,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.fill();
    ctx.rotate(time * 0.18);
    for (var i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 8);
      var len = i % 2 === 0 ? 155 : 92, lg = ctx.createLinearGradient(0, 0, len, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0.85)'); lg.addColorStop(1, 'rgba(160,210,255,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(0, -2.4); ctx.lineTo(len, 0); ctx.lineTo(0, 2.4); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#bfe4ff'; ctx.shadowBlur = 26;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill(); ctx.restore();
  }
  function drawFireworks(time) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (var f = 0; f < fireworks.length; f++) {
      var fw = fireworks[f], k = (time + fw.t0) % 8;
      if (k > fw.dur) continue;
      var progress = k / fw.dur, alpha = Math.sin(progress * Math.PI), spread = 20 + progress * 118;
      for (var i = 0; i < fw.particles.length; i++) {
        var p = fw.particles[i], d = spread * p.sp;
        ctx.globalAlpha = alpha * (0.5 + 0.5 * Math.sin(time * 5 + p.ph));
        ctx.fillStyle = i % 4 === 0 ? '#fff2c4' : '#ffc95e';
        ctx.beginPath(); ctx.arc(fw.x + Math.cos(p.a) * d, fw.y + Math.sin(p.a) * d + progress * progress * 26, p.size, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawSnowflake(x, y, radius, rotation, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.strokeStyle = color; ctx.lineWidth = Math.max(0.8, radius * 0.2); ctx.globalAlpha = 0.6; ctx.beginPath();
    for (var arm = 0; arm < 6; arm++) {
      var angle = arm * Math.PI / 3, dx = Math.cos(angle) * radius, dy = Math.sin(angle) * radius;
      ctx.moveTo(0, 0); ctx.lineTo(dx, dy);
      ctx.moveTo(dx * 0.55, dy * 0.55); ctx.lineTo(dx * 0.72 - dy * 0.14, dy * 0.72 + dx * 0.14);
      ctx.moveTo(dx * 0.55, dy * 0.55); ctx.lineTo(dx * 0.72 + dy * 0.14, dy * 0.72 - dx * 0.14);
    }
    ctx.stroke(); ctx.restore();
  }
  function drawSnow(dt) {
    ctx.globalCompositeOperation = 'source-over';
    for (var i = 0; i < snow.length; i++) {
      var p = snow[i]; p.y += p.sp * dt * 60; p.x += Math.sin(p.sw + p.y * 0.01) * 0.4; p.rot += p.rs;
      if (p.y > STAGE_H + 8) { p.y = -8; p.x = rand(STAGE_W); }
      drawSnowflake(p.x, p.y, p.r, p.rot, 'rgba(220,240,255,0.8)');
    }
  }
  function highlight(line) {
    var tokens = [], re = /(#[^\n]*)|("[^"]*"|'[^']*')|\b(import|from|def|if|else|return|for|in|True|False|None)\b|\b(\d+)\b|([A-Za-z_]\w*)|([()\[\]{},:.=+\-*/])/g, match, last = 0;
    while ((match = re.exec(line)) !== null) {
      if (match.index > last) tokens.push({ text: line.slice(last, match.index), color: '#d4d4d4' });
      var color = '#d4d4d4';
      if (match[1]) color = '#6a9955'; else if (match[2]) color = '#ce9178'; else if (match[3]) color = '#569cd6'; else if (match[4]) color = '#b5cea8'; else if (match[5]) color = '#9cdcfe'; else if (match[6]) color = '#dcdcaa';
      tokens.push({ text: match[0], color: color }); last = re.lastIndex;
    }
    if (last < line.length) tokens.push({ text: line.slice(last), color: '#d4d4d4' });
    return tokens;
  }
  function drawCodeWindow(time) {
    var x = 18, y = 18, w = 412, h = 684;
    ctx.save(); ctx.globalAlpha = 0.96; ctx.fillStyle = '#0d1117'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(120,160,190,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    ctx.fillStyle = '#161b22'; ctx.fillRect(x, y, w, 30);
    ctx.fillStyle = '#ff5f56'; ctx.beginPath(); ctx.arc(x + 16, y + 15, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffbd2e'; ctx.beginPath(); ctx.arc(x + 34, y + 15, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#27c93f'; ctx.beginPath(); ctx.arc(x + 52, y + 15, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8b949e'; ctx.font = '12px Consolas, "Courier New", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('christmas_tree.py — Python 3.11', x + 70, y + 15);
    ctx.font = '12.5px Consolas, "Courier New", monospace';
    var lineH = 19, startY = y + 46;
    for (var i = 0; i < codeLines.length; i++) {
      var ly = startY + i * lineH;
      ctx.fillStyle = '#484f58'; ctx.textAlign = 'right'; ctx.fillText(String(i + 1), x + 34, ly); ctx.textAlign = 'left';
      var tokens = highlight(codeLines[i]), tx = x + 46;
      for (var j = 0; j < tokens.length; j++) { ctx.fillStyle = tokens[j].color; ctx.fillText(tokens[j].text, tx, ly); tx += ctx.measureText(tokens[j].text).width; }
      if (i === Math.floor((time * 0.7) % codeLines.length)) { ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(tx + 1, ly - 7, 6, 14); }
    }
    ctx.restore();
  }
  function drawGreeting(time) {
    ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'italic bold 46px "Brush Script MT","Segoe Script","Snell Roundhand",cursive';
    var y = 628, g = ctx.createLinearGradient(0, y - 30, 0, y + 30);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#eaf6ff'); g.addColorStop(1, '#a9d6ff');
    ctx.fillStyle = g; ctx.shadowColor = 'rgba(160,215,255,0.85)'; ctx.shadowBlur = 22 + 6 * Math.sin(time * 1.6);
    ctx.fillText(greeting, TREE_X, y, 620); ctx.restore();
  }
  var last = 0, startTime = 0;
  function render() {
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    if (!startTime) startTime = now;
    var time = (now - startTime) / 1000, dt = last ? Math.min(0.05, time - last) : 0.016;
    last = time;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(offX, offY); ctx.scale(stageScale, stageScale);
    ctx.beginPath(); ctx.rect(0, 0, STAGE_W, STAGE_H); ctx.clip();
    var intro = Math.min(1, time / 2.6); intro = 1 - Math.pow(1 - intro, 3);
    drawBackground(time); drawFireworks(time); drawTree(time, intro); drawRibbons(time); drawTopStar(time); drawSnow(dt); drawCodeWindow(time); drawGreeting(time);
    ctx.restore();
  }
  function rafLoop() { render(); requestAnimationFrame(rafLoop); }
  var editBtn = document.getElementById('editBtn'), panel = document.getElementById('panel'), msgInput = document.getElementById('msgInput'), applyBtn = document.getElementById('applyBtn'), copyBtn = document.getElementById('copyBtn'), closeBtn = document.getElementById('closeBtn'), toast = document.getElementById('toast'), toastTimer;
  function showToast(text) { toast.textContent = text; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800); }
  function readGreeting() {
    var fromHash = '', fromQuery = '', saved = '';
    try { fromHash = new URLSearchParams(location.hash.replace(/^#/, '')).get('msg') || ''; } catch (error) {}
    try { fromQuery = new URLSearchParams(location.search).get('msg') || ''; } catch (error) {}
    try { saved = localStorage.getItem('xmas-greeting') || ''; } catch (error) {}
    return fromHash || fromQuery || saved || greeting;
  }
  function setGreeting(text, updateHash) {
    greeting = (text || '').trim() || 'Merry Christmas'; msgInput.value = greeting;
    try { localStorage.setItem('xmas-greeting', greeting); } catch (error) {}
    if (updateHash) { try { history.replaceState(null, '', location.pathname + location.search + '#msg=' + encodeURIComponent(greeting)); } catch (error) {} }
  }
  function shareUrl() { return location.href.split('#')[0] + '#msg=' + encodeURIComponent(greeting); }
  function fallbackCopy(text) {
    var input = document.createElement('textarea'); input.value = text; input.setAttribute('readonly', ''); input.style.position = 'fixed'; input.style.opacity = '0';
    document.body.appendChild(input); input.select(); input.setSelectionRange(0, input.value.length);
    try { document.execCommand('copy'); showToast('链接已复制，可以发给好友了'); } catch (error) { showToast('复制失败，请手动复制地址栏链接'); }
    document.body.removeChild(input);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { showToast('链接已复制，可以发给好友了'); }).catch(function () { fallbackCopy(text); }); }
    else fallbackCopy(text);
  }
  editBtn.addEventListener('click', function () { panel.hidden = false; msgInput.focus(); });
  closeBtn.addEventListener('click', function () { panel.hidden = true; });
  applyBtn.addEventListener('click', function () { setGreeting(msgInput.value, true); showToast('祝福语已更新'); });
  copyBtn.addEventListener('click', function () { setGreeting(msgInput.value, true); copyText(shareUrl()); });
  msgInput.addEventListener('keydown', function (event) { if (event.key === 'Enter') { setGreeting(msgInput.value, true); panel.hidden = true; showToast('祝福语已更新'); } });
  var musicBtn = document.getElementById('musicBtn'), bgm = new Audio('jingle-pop.mp3?v=3'), isPlaying = false;
  function startMusic() {
    bgm.currentTime = 0; var playPromise = bgm.play();
    if (playPromise && playPromise.catch) { playPromise.then(function () { isPlaying = true; musicBtn.textContent = '♫ 音乐'; musicBtn.classList.add('on'); }).catch(function () { showToast('点一下按钮再播放音乐'); }); }
    else { isPlaying = true; musicBtn.textContent = '♫ 音乐'; musicBtn.classList.add('on'); }
  }
  function stopMusic() { bgm.pause(); bgm.currentTime = 0; isPlaying = false; musicBtn.textContent = '♪ 音乐'; musicBtn.classList.remove('on'); }
  bgm.addEventListener('ended', function () { isPlaying = false; musicBtn.textContent = '♪ 音乐'; musicBtn.classList.remove('on'); });
  musicBtn.addEventListener('click', function () { if (isPlaying) stopMusic(); else startMusic(); });
  window.addEventListener('hashchange', function () { setGreeting(readGreeting(), false); });
  window.addEventListener('resize', resize);
  buildScene(); setGreeting(readGreeting(), false); resize(); requestAnimationFrame(rafLoop);
})();