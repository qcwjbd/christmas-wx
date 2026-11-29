(function () {
 "use strict";
 var video = document.getElementById("bgVideo");
 var canvas = document.getElementById("overlay");
 var ctx = canvas.getContext("2d");
 var W, H, dpr;
 var greeting = "";
 function mediaForViewport() {
  return window.innerWidth / window.innerHeight < 0.85;
 }

 var portraitMode = null;
 function applyResponsiveMedia(force) {
  var portrait = mediaForViewport();
  if (!force && portrait === portraitMode) return;
  portraitMode = portrait;
  var posterSrc = portrait ? "reference-portrait.jpg?v=21" : "reference.jpg?v=21";
  var videoSrc = portrait ? "reference-portrait.mp4?v=21" : "reference.mp4?v=21";
  var poster = document.getElementById("poster");
  var muted = video.muted;
  if (poster.getAttribute("src") !== posterSrc) poster.src = posterSrc;
  if (video.getAttribute("src") !== videoSrc) {
   video.src = videoSrc;
   video.muted = muted;
   video.load();
   video.play().catch(function () {});
  }
 }

 function resize() { W = window.innerWidth; H = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2); canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr); canvas.style.width = W + "px"; canvas.style.height = H + "px"; }
 function drawOverlay() { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); if (greeting) { var y = H * 0.83; var size = Math.max(28, Math.min(64, W * 0.045)); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "italic bold " + size + "px \"Brush Script MT\",\"Segoe Script\",\"Snell Roundhand\",cursive"; var gradient = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2); gradient.addColorStop(0, "#ffffff"); gradient.addColorStop(0.5, "#edf7ff"); gradient.addColorStop(1, "#9fd3ff"); ctx.fillStyle = gradient; ctx.shadowColor = "rgba(150,210,255,0.9)"; ctx.shadowBlur = 20; ctx.fillText(greeting, W / 2, y, W * 0.8); } requestAnimationFrame(drawOverlay); }
 function unlockVideo() { video.muted = false; video.play().then(function () { document.getElementById("poster").style.display = "none"; }).catch(function () {}); }
 var editBtn = document.getElementById("editBtn"); var panel = document.getElementById("panel"); var msgInput = document.getElementById("msgInput"); var applyBtn = document.getElementById("applyBtn"); var copyBtn = document.getElementById("copyBtn"); var closeBtn = document.getElementById("closeBtn"); var toast = document.getElementById("toast"); var musicBtn = document.getElementById("musicBtn"); var toastTimer;
 function showToast(text) { toast.textContent = text; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800); }
 function readGreeting() { var fromHash = "", fromQuery = "", saved = ""; try { fromHash = new URLSearchParams(location.hash.replace(/^#/, "")).get("msg") || ""; } catch (error) {} try { fromQuery = new URLSearchParams(location.search).get("msg") || ""; } catch (error) {} try { saved = localStorage.getItem("xmas-greeting") || ""; } catch (error) {} return fromHash || fromQuery || saved || ""; }
 function setGreeting(text, updateHash) { greeting = (text || "").trim(); msgInput.value = greeting; try { if (greeting) localStorage.setItem("xmas-greeting", greeting); else localStorage.removeItem("xmas-greeting"); } catch (error) {} if (updateHash) { var hash = greeting ? "#msg=" + encodeURIComponent(greeting) : ""; try { history.replaceState(null, "", location.pathname + location.search + hash); } catch (error) {} } }
 function shareUrl() { var base = location.href.split("#")[0]; return greeting ? base + "#msg=" + encodeURIComponent(greeting) : base; }
 function fallbackCopy(text) { var input = document.createElement("textarea"); input.value = text; input.setAttribute("readonly", ""); input.style.position = "fixed"; input.style.opacity = "0"; document.body.appendChild(input); input.select(); input.setSelectionRange(0, input.value.length); try { document.execCommand("copy"); showToast("链接已复制，可以发给好友了"); } catch (error) { showToast("复制失败，请手动复制地址栏链接"); } document.body.removeChild(input); }
 function copyText(text) { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { showToast("链接已复制，可以发给好友了"); }).catch(function () { fallbackCopy(text); }); } else { fallbackCopy(text); } }
 editBtn.addEventListener("click", function () { panel.hidden = false; msgInput.focus(); });
 closeBtn.addEventListener("click", function () { panel.hidden = true; });
 applyBtn.addEventListener("click", function () { setGreeting(msgInput.value, true); panel.hidden = true; showToast(greeting ? "祝福语已更新" : "已恢复原视频文字"); });
 copyBtn.addEventListener("click", function () { setGreeting(msgInput.value, true); copyText(shareUrl()); });
 msgInput.addEventListener("keydown", function (event) { if (event.key === "Enter") { setGreeting(msgInput.value, true); panel.hidden = true; showToast("祝福语已更新"); } });
 musicBtn.addEventListener("click", function () { if (video.muted) { unlockVideo(); musicBtn.textContent = "♫ 声音已开"; musicBtn.classList.add("on"); showToast("视频声音已打开"); } else { video.muted = true; musicBtn.textContent = "♪ 打开声音"; musicBtn.classList.remove("on"); showToast("视频声音已关闭"); } });
 video.addEventListener("loadeddata", function () { video.play().then(function () { document.getElementById("poster").style.display = "none"; }).catch(function () {}); });
 window.addEventListener("resize", function () { resize(); applyResponsiveMedia(false); });
 window.addEventListener("orientationchange", function () { setTimeout(function () { resize(); applyResponsiveMedia(false); }, 120); });
 window.addEventListener("hashchange", function () { setGreeting(readGreeting(), false); });
 resize(); applyResponsiveMedia(true); setGreeting(readGreeting(), false); video.play().catch(function () {}); drawOverlay();
})();
