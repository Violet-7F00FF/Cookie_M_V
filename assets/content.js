/* ═══════════════════════════════════════════════
   채널 내용 불러오기 — data/*.json → 화면
   글·사진은 관리자 페이지(/admin)에서 고치면 여기로 반영돼요
═══════════════════════════════════════════════ */
(function(){
  var FILES = ['home','notice','profile','pair','gallery','dday','playlist','end','letter','banners'];

  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  /* 여러 줄 글: 줄바꿈 그대로, **굵게** 지원 */
  function para(s){ return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\r?\n/g,'<br>'); }
  function url(u){ u = String(u || '').trim(); if (/^\s*javascript:/i.test(u)) return ''; return u.replace(/^\/(?!\/)/,''); }
  function ph(src){ return '<span class="dc-ph"><img src="' + esc(url(src)) + '" alt=""></span>'; }
  function list(a){ return Array.isArray(a) ? a : []; }
  function sec(ch){ return document.querySelector('.dn-ch[data-ch="' + ch + '"]'); }
  function set(ch, html){ var s = sec(ch); if (s) s.innerHTML = html; }
  function head(t, sub){ return (t ? '<h2 class="dc-h">' + esc(t) + '</h2>' : '') + (sub ? '<p class="dc-sub">' + esc(sub) + '</p>' : ''); }
  function txt(sel, v){ var e = document.querySelector(sel); if (e && v != null && v !== '') e.textContent = v; }
  function load(name){
    return fetch('data/' + name + '.json', {cache:'no-cache'})
      .then(function(r){ return r.ok ? r.json() : {}; })
      .catch(function(){ return {}; });
  }

  var MENU = [['notice','!','공지'],['profile','✦','프로필'],['pair','♡','페어'],['gallery','◎','갤러리'],['dday','▦','디데이'],
              ['playlist','♪','플레이리스트'],['guestbook','✉','방명록'],['banner','★','배너'],['end','☾','끝인사']];

  function draw(D){
    var H = D.home || {};

    /* 처음 화면 */
    set('onair', head(H.title, H.sub) + (H.intro ? '<p class="dc-p">' + para(H.intro) + '</p>' : '') +
      '<ul class="dc-menu">' + MENU.map(function(m){ return '<li><button type="button" data-go="' + m[0] + '"><i>' + m[1] + '</i><span>' + m[2] + '</span></button></li>'; }).join('') + '</ul>');
    txt('.dn-title b', H.title); txt('.dn-title span', H.hint);
    txt('.dv[data-ch="onair"] .ui-t', H.title);
    var subs = H.subs || {};
    Object.keys(subs).forEach(function(k){ txt('[data-sub="' + k + '"]', subs[k]); });
    var scr = H.screens || {};
    Object.keys(scr).forEach(function(k){
      var im = document.querySelector('.dv[data-ch="' + k + '"] img'); if (im && scr[k]) im.src = url(scr[k]);
    });
    if (H.page_title) document.title = H.page_title;

    /* 공지 */
    var N = D.notice || {}, nItems = list(N.items).slice().sort(function(a, b){ return (b.pin ? 1 : 0) - (a.pin ? 1 : 0); });
    set('notice', head('공지', N.sub) + '<ul class="dc-nt">' + nItems.map(function(n){
      return '<li' + (n.pin ? ' class="pin"' : '') + '><div>' + (n.pin ? '<em>고정</em>' : '') + '<strong>' + esc(n.title) + '</strong></div>' +
        '<p>' + para(n.body) + '</p><time>' + esc(String(n.date || '').slice(0, 10).replace(/-/g, '.')) + '</time></li>';
    }).join('') + '</ul>');
    txt('.dv[data-ch="notice"] .ui-t', '새 공지 ' + nItems.length);

    /* 프로필 */
    set('profile', list((D.profile || {}).people).map(function(p){
      return '<div class="dc-prof">' + ph(p.photo) + '<div>' + head(p.name, p.sub) +
        '<dl class="dc-tbl">' + list(p.rows).map(function(r){ return '<dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd>'; }).join('') + '</dl></div></div>' +
        (p.note ? '<p class="dc-note">' + para(p.note) + '</p>' : '');
    }).join('<div class="dc-hr"> </div>'));

    /* 페어 */
    set('pair', list((D.pair || {}).groups).map(function(g){
      var m = list(g.members).map(function(x){
        return '<div>' + ph(x.photo) + '<div class="dc-pair-n">' + esc(x.name) + '<small>' + esc(x.sub) + '</small></div></div>';
      });
      return head(g.title, g.sub) + '<div class="dc-pair">' +
        m.join('<span class="dc-pair-x"><b>♡</b>' + (g.link ? '<small>' + esc(g.link) + '</small>' : '') + '</span>') + '</div>';
    }).join('<div class="dc-hr"> </div>'));

    /* 갤러리 */
    var G = D.gallery || {};
    set('gallery', head('갤러리', G.sub) + '<div class="dc-gal">' + list(G.items).map(function(it, i){
      return '<figure>' + ph(it.image) + '<figcaption>' + esc(it.caption || ('DSC_' + ('000' + (i + 1)).slice(-4))) + '</figcaption></figure>';
    }).join('') + '</div>');

    /* 디데이 */
    var DD = D.dday || {};
    set('dday', head('디데이', DD.sub) + '<ul class="dc-dd">' + list(DD.items).map(function(d){
      return '<li data-date="' + esc(String(d.date || '').slice(0, 10)) + '" data-mode="' + (d.mode === 'until' ? 'until' : 'since') + '">' +
        '<img src="' + esc(url(d.image)) + '" alt=""><strong>' + esc(d.title) + '</strong><b></b><span>' + esc(d.sub) + '</span></li>';
    }).join('') + '</ul>');

    /* 플레이리스트 */
    var P = D.playlist || {}, now = P.now || {};
    set('playlist', head('플레이리스트', P.sub) +
      (now.title ? '<div class="dc-now">' + ph(now.cover) + '<div style="flex:1"><b>' + esc(now.title) + '</b><small>' + esc(now.artist) + '</small><span class="prog"></span></div></div>' : '') +
      '<ol class="dc-list">' + list(P.tracks).map(function(t){
        return '<li><span>' + esc(t.title) + (t.artist ? ' <small>· ' + esc(t.artist) + '</small>' : '') + '</span><em>' + esc(t.time) + '</em></li>';
      }).join('') + '</ol>');
    txt('.dv[data-ch="playlist"] .alb .ui-t', now.title); txt('.dv[data-ch="playlist"] .alb .ui-s', now.artist);

    /* 끝인사 */
    var E = D.end || {};
    set('end', '<div class="dc-end"><big>' + esc(E.big || '통화가 종료되었습니다') + '</big><time class="dc-dur">00:00:00</time></div>' +
      '<div class="dc-credit">' + list(E.credits).map(function(c){ return '<div><small>' + esc(c.label) + '</small>' + esc(c.handle) + '</div>'; }).join('') + '</div>' +
      '<div class="dc-links">' + list(E.links).map(function(l){ return '<a href="' + esc(url(l.url)) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>'; }).join('') + '</div>');

    /* 행운의 편지 (하트 키링) */
    var L = D.letter || {};
    set('secret', '<div class="dc-end"><big>' + esc(L.title) + '</big><p class="dc-sub" style="margin:4px 0 18px">' + esc(L.to) + '</p></div>' +
      '<p class="dc-note" style="line-height:2">' + para(L.body) + '</p>' +
      '<p class="dc-p" style="text-align:right;margin-top:14px;color:#ffb6dd">' + esc(L.from) + '</p>' +
      '<div class="dc-links"><button type="button" data-go="guestbook">방명록에 한마디 남기러 가기</button></div>');

    /* 배너 */
    var B = list((D.banners || {}).items).map(function(x){ var o = {}; for (var k in x) o[k] = x[k]; o.img = url(x.img); o.url = url(x.url); return o; });
    if (window.HOME) window.HOME.banners = B;
    if (window.drawBanners) window.drawBanners();
    txt('.dv[data-ch="banner"] .ui-t', '★ 수신 ' + B.length + '건');
  }

  Promise.all(FILES.map(load)).then(function(arr){
    var D = {}; FILES.forEach(function(f, i){ D[f] = arr[i] || {}; });
    try { draw(D); } catch (e) { console.error(e); }
    if (window.initDusk) window.initDusk();
  });
})();
