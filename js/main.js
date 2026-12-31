(() => {
const $ = (s, g = document) => g.querySelector(s), $$ = (s, g = document) => [...g.querySelectorAll(s)];
const html = document.documentElement, giam = matchMedia('(prefers-reduced-motion:reduce)').matches, TINH = giam && !html.classList.contains('bat');
const ng = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => Math.min(b, Math.max(a, v));

/* màn mở đầu: tự hết bằng CSS, chạm hoặc bấm phím thì bỏ qua */
const moDau = $('#mo-dau'); if (html.classList.contains('mo')) { const boQua = () => { html.classList.remove('mo'); moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); }; ['pointerdown', 'keydown', 'wheel'].forEach(k => addEventListener(k, boQua, { passive: true })); moDau.addEventListener('animationend', e => { if (e.target === moDau) { moDau.remove(); ['pointerdown', 'keydown', 'wheel'].forEach(k => removeEventListener(k, boQua)); } }); }

/* hiệu ứng luôn chạy; máy đang tắt hoạt ảnh thì có thêm nút để tắt */
if (giam) { const n = $('#hieuUng'); n.hidden = false; n.textContent = TINH ? 'Bật hiệu ứng' : 'Tắt hiệu ứng';
  n.onclick = () => { try { localStorage.setItem('hieu-ung', TINH ? '1' : '0') } catch (e) {} const u = new URL(location.href); u.searchParams.delete('hieuung'); if (TINH) u.searchParams.set('hieuung', '1'); u.hash = ''; location.href = u.href; }; }

/* đọc báo cáo ngay trong trang */
const hop = $('#hop'), kho = $('#hopTrang'); let nho = null, quaVT = false;
const tenTep = TEN.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/ /g, '-');
const moBai = (n, tr = 1) => { const [, ten, so] = BAI[n - 1]; $('#hopTen').textContent = `Bài ${n}. ${ten}`; const p = $('#hopPdf'); p.href = `assets/pdf/bai-${n}.pdf`; p.setAttribute('download', `${tenTep}-Bai-${n}.pdf`);
  $$('.hop-bai button').forEach(b => { const d = +b.dataset.bai === n; b.classList.toggle('dang', d); b.setAttribute('aria-pressed', d); });
  kho.replaceChildren(...Array.from({ length: so }, (_, i) => { const m = new Image(1240, 1754); m.loading = Math.abs(i + 1 - tr) < 2 ? 'eager' : 'lazy'; m.src = `assets/trang/b${n}-${i + 1}.webp`; m.alt = `Bài ${n}, trang ${i + 1} trên ${so}`; return m; }));
  if (!hop.open) { hop.showModal(); html.style.overflow = 'hidden'; if (!TINH && !quaVT) hop.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.8,.2,1)' }); }
  kho.scrollTop = tr > 1 ? kho.children[tr - 1].offsetTop - kho.offsetTop - 6 : 0; };
document.addEventListener('click', e => { const b = e.target.closest('[data-bai]'); if (!b) return; if (!hop.contains(b)) nho = b; const mo = () => moBai(+b.dataset.bai, +(b.dataset.trang || 1));
  if (TINH || hop.open || !document.startViewTransition) return mo();
  /* trang nhỏ lớn dần thành báo cáo */
  const o = b.closest('.bai'), tu = b.matches('.nho') ? b : o && $('.nho', o); if (!tu) return mo(); quaVT = true; tu.style.viewTransitionName = 'bao-cao';
  const t = document.startViewTransition(() => { tu.style.viewTransitionName = ''; hop.style.viewTransitionName = 'bao-cao'; mo(); }); t.finished.finally(() => { hop.style.viewTransitionName = tu.style.viewTransitionName = ''; quaVT = false; }); });
$('#hopDong').onclick = () => hop.close(); hop.addEventListener('close', () => { html.style.overflow = ''; kho.replaceChildren(); nho && nho.focus({ preventScroll: true }); });
hop.addEventListener('click', e => { if (e.target === hop) hop.close(); });
const xem = $('#xem'); $$('[data-anh]').forEach(b => b.onclick = () => { const m = $('img', xem); m.src = b.dataset.anh; m.alt = $('img', b).alt; xem.showModal(); }); $('#xemDong').onclick = () => xem.close(); xem.addEventListener('click', e => { if (e.target === xem) xem.close(); });

/* mục đang xem */
const muc = $$('#nav nav a'), phan = muc.map(a => $(a.hash)), ket = $('#ket'); let DO = null, cho = false, cuV = -2;
const doc = () => { cho = false; if (!DO) DO = [...phan, ket].map(e => e.getBoundingClientRect().top + scrollY); const g = scrollY + innerHeight * .5, v = g > DO[3] ? -1 : g > DO[2] ? 2 : g > DO[1] ? 1 : g > DO[0] ? 0 : -1; html.classList.toggle('da-cuon', scrollY > 40);
  if (v !== cuV) { cuV = v; muc.forEach((a, k) => a.classList.toggle('dang', k === v)); } };
const goi = () => { if (!cho) { cho = true; requestAnimationFrame(doc); } }; addEventListener('scroll', goi, { passive: true }); new ResizeObserver(() => { DO = null; goi(); }).observe(document.body); addEventListener('resize', () => { DO = null; goi(); }); doc();
$$('[data-tre] > *').forEach(e => e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)));

if (TINH) return;

/* chuyển động chỉ chạy ở phần đang trên màn hình */
html.classList.add('cd');
const xemVung = new IntersectionObserver(ds => ds.forEach(d => { d.target.classList.toggle('song', d.isIntersecting); if (d.intersectionRatio > .2 || d.intersectionRect.height > innerHeight * .34) d.target.classList.add('da'); }), { threshold: [0, .1, .21, .35] });
const vung = $$('.vung'); vung.forEach(e => xemVung.observe(e));
/* chuột: --mx --my của phần đang xem, từ -1 tới 1 */
let choC = false, mx = 0, my = 0; const theoChuot = []; addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; if (!choC && theoChuot.length) { choC = true; requestAnimationFrame(() => { choC = false; theoChuot.forEach(f => f(mx, my)); }); } }, { passive: true });
/* nghiêng theo chuột: đặt --rx --ry --px --py */
const nghieng = (e, q, k) => { e.addEventListener('pointermove', v => { if (v.pointerType === 'touch') return; const r = e.getBoundingClientRect(), x = (v.clientX - r.left) / r.width * 2 - 1, y = (v.clientY - r.top) / r.height * 2 - 1, s = q.style; s.setProperty('--ry', (x * k).toFixed(2) + 'deg'); s.setProperty('--rx', (-y * k).toFixed(2) + 'deg'); s.setProperty('--px', x.toFixed(3)); s.setProperty('--py', y.toFixed(3)); }); e.addEventListener('pointerleave', () => ['--rx', '--ry', '--px', '--py'].forEach(n => q.style.removeProperty(n))); };

/* hiệu ứng thêm: thanh tiến độ, chữ tiêu đề nhảy từng từ */
document.body.insertAdjacentHTML("beforeend", "<i class=\"tien\" aria-hidden=\"true\"></i>");
$$("main h2").forEach(h => { h.innerHTML = h.textContent.trim().split(/\s+/).map((t, k) => `<span class="tu" style="--k:${k}">${t}</span>`).join(" "); });
let soHat = 0; const ban = (html, x, y, kf, ms, ease = "ease-out") => { if (soHat > 46) return; soHat++; const e = document.createElement("i"); e.setAttribute("aria-hidden", "true"); e.innerHTML = html; e.style.cssText = `position:fixed;left:0;top:0;pointer-events:none;z-index:60;will-change:transform`; document.body.append(e); const g = s => `translate(${x}px,${y}px) ${s}`; e.animate(kf.map(f => ({ ...f, transform: g(f.transform) })), { duration: ms, easing: ease, fill: "both" }).onfinish = () => { e.remove(); soHat--; }; };
let vx = -99, vy = 0; addEventListener("pointermove", e => { if (e.pointerType === "touch" || Math.hypot(e.clientX - vx, e.clientY - vy) < 46 || document.querySelector("dialog[open]")) return; vx = e.clientX; vy = e.clientY; vet(vx, vy); }, { passive: true });
document.addEventListener("click", e => { if (!document.querySelector("dialog[open]") && e.clientX) no(e.clientX, e.clientY); });
/* pháo hoa bằng phần tử nhỏ, tối đa ba quả một lúc */
let soPhao = 0;
const phaoHoa = (cha, x, y, mauP, hinh, tam) => {
  if (soPhao > 2) return; soPhao++;
  const N = 26, chon = () => mauP[Math.random() * mauP.length | 0], c = chon(), c2 = chon(), q = document.createElement('i');
  q.className = 'qua-phao'; q.style.cssText = `left:${x}px;top:${y}px;background:${c}`; cha.append(q);
  q.animate([{ transform: `translateY(${cha.offsetHeight * .45}px) scaleY(5)`, opacity: .2 }, { transform: 'scaleY(1)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.1,.6,.3,1)' }).onfinish = () => {
    q.style.background = 'none'; let con = 0;
    q.insertAdjacentHTML('beforeend', `<b class="chop" style="background:radial-gradient(closest-side,${c}aa,${c}00)"></b>`);
    q.firstChild.animate([{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }], { duration: 900, fill: 'both' });
    for (let i = 0; i < N; i++) for (const vong of i % 2 ? [1] : [1, .55]) {
      const t = i / N * 6.2832; let dx = Math.cos(t), dy = Math.sin(t);
      if (hinh === 'tim') { dx = Math.sin(t) ** 3; dy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16; }
      const s = tam * vong, e = document.createElement('b'); e.style.background = vong < 1 ? c2 : c; q.append(e); con++;
      e.animate([{ transform: 'scale(1.6)', opacity: 1, easing: 'cubic-bezier(.1,.7,.2,1)' }, { transform: `translate(${(dx * s).toFixed(1)}px,${(dy * s).toFixed(1)}px) scale(1)`, opacity: 1, offset: .55, easing: 'ease-in' }, { transform: `translate(${(dx * s * 1.08).toFixed(1)}px,${(dy * s + tam * .4).toFixed(1)}px) scale(.2)`, opacity: 0 }], { duration: ng(2100, 2800), easing: 'linear', fill: 'both' }).onfinish = () => { if (!--con) { q.remove(); soPhao--; } };
    }
  };
};
const ANH = (n, s, r = 1) => `<img src="assets/img/${n}.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2 * r}px 0 0 ${-s / 2}px">`, MQ = ['#f3c6cd', '#ffffff', '#e3a5b1', '#f6dfae', '#a9707e'], CH = s => `<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;background:${MQ[Math.random() * 5 | 0]};box-shadow:0 0 0 1.5px #7d4f5b"></b>`, VONG = s => `<b style="display:block;width:${s}px;height:${s}px;margin:${-s / 2}px;border-radius:50%;border:3px dashed #a9606f"></b>`;
/* chuột để lại vụn lấp lánh và chấm bi */
let lanV = 0; const vet = (x, y) => { const k = lanV++ % 3, s = k ? ng(6, 11) : ng(16, 24); ban(k ? CH(s) : ANH('lanh', s), x + ng(-6, 6), y + ng(-6, 6), [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: `translate(${ng(-16, 16)}px,${ng(22, 46)}px) rotate(${ng(-60, 60)}deg) scale(.4)`, opacity: 0 }], ng(700, 1100), 'ease-out'); };
const toe = (x, y, n = 14, k = 1) => { const T = ['nhac', 'nhac2', 'lanh', 'no']; for (let i = 0; i < n; i++) { const g = -1.57 + (i / n - .5) * 5 + ng(-.2, .2), r = ng(70, 170) * k; ban(i % 2 ? CH(ng(7, 14) * k) : ANH(T[i / 2 % 4 | 0], ng(24, 42) * k), x, y, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(g) * r}px,${Math.sin(g) * r}px) rotate(${ng(-50, 50)}deg)`, opacity: 1, offset: .45, easing: 'ease-in-out' }, { transform: `translate(${Math.cos(g) * r * 1.2 + ng(-30, 30)}px,${Math.sin(g) * r - 60 * k}px) rotate(${ng(-90, 90)}deg)`, opacity: 0 }], ng(1100, 1800), 'cubic-bezier(.2,.7,.5,1)'); } };
const no = (x, y) => { ban(VONG(96), x, y, [{ transform: 'scale(.1)', opacity: 1 }, { transform: 'scale(1) rotate(40deg)', opacity: 1, offset: .5 }, { transform: 'scale(1.25) rotate(70deg)', opacity: 0 }], 700); toe(x, y, 8, .75); };
$$('.tranh').forEach(t => nghieng(t, $('.mon', t), 6));
const giua = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };

/* bạn thỏ: chạm thì nhảy, sáu mục từ nhún lần lượt */
{
  const t = $('.tho');
  t.addEventListener('click', () => { t.animate([{ transform: 'none' }, { transform: 'scale(1.1,.86)', offset: .15 }, { transform: 'translateY(-30%) rotate(6deg)', offset: .45 }, { transform: 'scale(1.08,.9)', offset: .8 }, { transform: 'none' }], { duration: 850, easing: 'ease-out' }); const [x, , r] = giua(t); toe(x, r.top + 20, 14); $$('.phai a').forEach((a, i) => a.animate([{ translate: '0 0' }, { translate: '0 -14%', background: '#fbdfe3' }, { translate: '0 0' }], { duration: 520, delay: 200 + i * 130, easing: 'ease-out' })); });
}
$$('.st-hinh').forEach(b => b.addEventListener('click', () => { b.animate([{ transform: 'none' }, { transform: 'translateY(-24px) rotate(-8deg) scale(1.07)' }, { transform: 'scale(1.08,.9)' }, { transform: 'none' }], { duration: 700, easing: 'ease-out' }); const [x, y] = giua(b); toe(x, y, 14); }));

/* ghép thành ngữ */
{
  const B = $('.gh-ban'), tin = $('.gh-tin'); let mo = [], xong = 0, khoa = false;
  const chia = () => { mo = []; xong = 0; khoa = false; tin.textContent = 'Đã ghép được 0 trên 5 cặp.'; const T = IDI.flatMap(([a, b], i) => [[i, a, 0], [i, b, 1]]); for (let i = T.length - 1; i; i--) { const j = Math.random() * (i + 1) | 0;[T[i], T[j]] = [T[j], T[i]]; } B.innerHTML = T.map(([i, t, n], k) => `<button type="button" class="gh-t${n ? ' nghia' : ''}" data-c="${i}" aria-label="Thẻ ${k + 1}, đang úp"><span><i><img src="assets/img/no.webp" alt=""></i><b>${t}</b></span></button>`).join(''); };
  B.addEventListener('click', e => {
    const t = e.target.closest('.gh-t'); if (!t || khoa || t.classList.contains('mo-the')) return;
    t.classList.add('mo-the'); t.setAttribute('aria-label', $('b', t).textContent); mo.push(t); if (mo.length < 2) return;
    const [a, b] = mo; mo = []; khoa = true;
    if (a.dataset.c === b.dataset.c) setTimeout(() => { khoa = false; [a, b].forEach(x => { x.classList.add('xong-the'); x.animate([{ scale: 1 }, { scale: 1.1 }, { scale: 1 }], { duration: 480 }); const [p, q] = giua(x); toe(p, q, 8, .8); }); tin.textContent = ++xong < 5 ? `Đã ghép được ${xong} trên 5 cặp.` : 'Đủ cả năm cặp. A piece of cake!'; if (xong > 4) { const [p, q] = giua(B); toe(p, q, 24, 1.8); } }, 520);
    else setTimeout(() => { khoa = false; [a, b].forEach((x, i) => { x.classList.remove('mo-the'); x.setAttribute('aria-label', 'Thẻ đang úp'); }); }, 1300);
  });
  $('#ghMoi').addEventListener('click', chia); chia();
}
const CA_TU = false, LINH_VAT = '<img src="assets/img/lv.webp" alt="">';
/* phần nào hiện lần đầu: thỏ nhảy ngang, hoặc một dải nốt nhạc lượn qua */
let lanG = 0; const GIO = () => { const w = innerWidth, H = innerHeight, d = lanG % 4 < 2 ? 1 : -1; if (lanG++ % 2) { const y0 = H * ng(.35, .6), n = 15; for (let i = 0; i < n; i++) setTimeout(() => ban(ANH(['nhac', 'nhac2', 'lanh'][i % 3], i % 3 > 1 ? 24 : 42), d > 0 ? i / n * w * 1.06 : w - i / n * w * 1.06, y0 - Math.sin(i / n * 6.3) * H * .14, [{ transform: 'translateY(26px) scale(.2)', opacity: 0 }, { transform: 'none', opacity: 1, offset: .25 }, { transform: 'translateY(-14px) rotate(9deg)', opacity: 1, offset: .7 }, { transform: 'translateY(-54px) rotate(-6deg)', opacity: 0 }], 1700, 'ease-out'), i * 85); return; } const s = kep(w * .11, 90, 240), y = H * .72, N = 25; ban(`<img src="assets/img/bay.webp" alt="" style="display:block;width:${s}px;max-width:none;margin:${-s / 2}px 0 0 ${-s / 2}px">`, d > 0 ? -s : w + s, y, Array.from({ length: N }, (_, i) => { const t = i / (N - 1), h = Math.abs(Math.sin(t * 3.1416 * 4)); return { transform: `translate(${d * (w + 2 * s) * t}px,${-h * H * .2}px) scaleX(${d}) rotate(${(h - .5) * -14}deg) scale(1,${h < .15 ? .86 : 1})` }; }), 2600, 'linear'); for (let i = 1; i < 4; i++) setTimeout(() => toe(d > 0 ? -s + (w + 2 * s) * i / 4 : w + s - (w + 2 * s) * i / 4, y + s * .3, 5, .6), 2600 * i / 4); };
{
  const san = $('#ket'), troi = $('.troi-dem'), co = () => kep(innerWidth * .07, 60, 170); let h = 0;
  const bay = (x, y) => { const c = san.offsetHeight, x0 = innerWidth * .5, y0 = c * .72, s = ng(38, 60) * kep(innerWidth / 1440, .7, 1.7), e = document.createElement('img'); e.src = `assets/img/${h++ % 2 ? 'nhac2' : 'nhac'}.webp`; e.alt = ''; e.className = 'not-bay'; e.style.cssText = `left:${x0 - s / 2}px;top:${y0 - s / 2}px;width:${s}px`; troi.append(e); const dx = x - x0, dy = y - y0; e.animate(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return { transform: `translate(${dx * t + Math.sin(t * 9.4) * 34}px,${dy * t}px) rotate(${Math.sin(t * 9.4) * 16}deg) scale(${.4 + t * .8})` }; }), { duration: 1500, easing: 'ease-out', fill: 'both' }).onfinish = () => { e.remove(); phaoHoa(troi, x, y, ['#ffffff', '#f3c6cd', '#f6dfae', '#e3a5b1'], h % 2 ? 'tim' : 'tron', co()); }; };
  san.addEventListener('click', e => { if (e.target.closest('a')) return; const r = san.getBoundingClientRect(); bay(e.clientX, kep(e.clientY - r.top, r.height * .08, r.height * .6)); $('.k-be').animate([{ scale: '1' }, { scale: '1.08 .92' }, { scale: '1' }], { duration: 420 }); });
  const hoi = () => { if (san.classList.contains('song') && !document.hidden && !$('dialog[open]') && san.getBoundingClientRect().top < innerHeight * .5) bay((Math.random() < .5 ? ng(.08, .28) : ng(.72, .92)) * innerWidth, ng(.12, .5) * san.offsetHeight); setTimeout(hoi, ng(1700, 2900)); }; hoi();
}
/* lớp hiệu ứng thứ hai */
{
  /* tên: từng chữ nhún, rê chuột vào thì bật lên */
  const h = $('h1'); let k = 0; h.setAttribute('aria-label', h.textContent.trim().normalize('NFC').replace(/\s+/g, ' '));
  const tach = n => [...n.childNodes].forEach(c => {
    if (c.nodeType !== 3) return tach(c);
    const f = document.createDocumentFragment();
    c.textContent.normalize('NFC').split(/(\s+)/).forEach(t => {
      if (!t) return; if (!t.trim()) return f.append(' ');
      const w = document.createElement('span'); w.className = 'tu-ten'; w.setAttribute('aria-hidden', 'true');
      (CA_TU ? [t] : [...t]).forEach(x => { const s = document.createElement('i'); s.className = 'kt'; s.style.setProperty('--k', k++); s.textContent = x; w.append(s); });
      f.append(w);
    });
    c.replaceWith(f);
  });
  tach(h);
  $$('.kt').forEach(s => s.addEventListener('pointerenter', () => s.animate([{ translate: '0 0', rotate: '0deg' }, { translate: '0 -.2em', rotate: ng(-14, 14) + 'deg', offset: .35 }, { translate: '0 .04em', rotate: '0deg', offset: .72 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, easing: 'ease-out' })));

  /* nút hút nhẹ theo chuột */
  $$('main .nut').forEach(n => {
    n.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = n.getBoundingClientRect(); n.style.translate = `${((e.clientX - r.left - r.width / 2) * .22).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * .3).toFixed(1)}px`; });
    n.addEventListener('pointerleave', () => { n.style.translate = ''; });
  });

  /* thẻ tổng kết nghiêng 3D */
  $$('.bon article').forEach(a => nghieng(a, a, 5));

  /* lộ trình sáu bài ở mép phải */
  document.body.insertAdjacentHTML('beforeend', `<nav class="lo-trinh" aria-label="Sáu bài tập"><i class="ray"></i>${BAI.map(([n, t], i) => `<a href="#bai-${n}" style="top:${i * 20}%" aria-label="Bài ${n}: ${t}"><b>${n}</b><span>Bài ${n}</span></a>`).join('')}<i class="linh-vat">${LINH_VAT}</i></nav>`);
  const lo = $('.lo-trinh'), lv = $('.linh-vat'), cham = $$('.lo-trinh a'), bai = $$('.bai'), ten = $('.ten'), canh1 = $('#dau .canh');
  let moc = null, choL = false, cuP = -1, H = innerHeight;
  const chay = () => {
    choL = false; const y = scrollY;
    if (!moc) { H = innerHeight; moc = bai.map(b => b.getBoundingClientRect().top + scrollY); }
    const g = y + H * .35; let p = 0;
    for (let i = 0; i < 6; i++) if (g >= moc[i]) p = i + (i < 5 ? kep((g - moc[i]) / (moc[i + 1] - moc[i]), 0, 1) : 0);
    lo.classList.toggle('hien-lo', y > H * .6);
    if (Math.abs(p - cuP) > .002) { lv.style.transform = `translateY(${(p / 5 * lo.offsetHeight).toFixed(1)}px)`; const d = g >= moc[0] ? Math.floor(p + .001) : -1; cham.forEach((a, i) => a.classList.toggle('qua', i <= d)); cuP = p; }
    /* màn đầu lùi dần khi cuộn */
    if (y < H * 1.1) { const c = y / H; ten.style.translate = `0 ${(y * .3).toFixed(1)}px`; ten.style.opacity = kep(1.15 - c * 1.5, 0, 1); canh1.style.scale = (1 + c * .1).toFixed(4); }
  };
  const goiL = () => { if (!choL) { choL = true; requestAnimationFrame(chay); } }, lamMoi = () => { moc = null; cuP = -1; goiL(); };
  addEventListener('scroll', goiL, { passive: true }); addEventListener('resize', lamMoi); new ResizeObserver(lamMoi).observe(document.body); chay();

  /* phần nào hiện lần đầu thì có một đợt gió */
  new MutationObserver(ds => ds.forEach(d => { const v = d.target; if (v.matches('.vung.da') && v.id !== 'dau' && !v.dataset.gio) { v.dataset.gio = 1; if (!$('dialog[open]')) GIO(); } })).observe($('main'), { subtree: true, attributes: true, attributeFilter: ['class'] });
}

})();
