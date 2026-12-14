/* 방명록 · 배너 — 러브인포 블록을 대신하는 코드 */
(function(){
  var H = window.HOME || {};
  function $(s, el){ return (el || document).querySelector(s); }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function tplOf(id){ var t = document.getElementById(id); return t ? t.innerHTML : ''; }

  /* 러브인포 틀 문법({{x}}, {{#x}}…{{/x}}, {{^x}}…{{/x}})을 그대로 읽어요 */
  function render(tpl, v){
    tpl = tpl.replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, function(_, m, k, inner){
      var on = !!v[k]; return (m === '#' ? on : !on) ? inner : '';
    });
    return tpl.replace(/\{\{(\w+)\}\}/g, function(_, k){ return v[k] == null ? '' : v[k]; });
  }
  function ymd(iso){ var d = new Date(iso); if (isNaN(d)) return ''; return d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2); }

  /* ───────── 방명록 ───────── */
  var gb = document.getElementById('gb');
  if (gb) {
    var ready = !!(H.supabaseUrl && H.supabaseKey);
    var base = ready ? H.supabaseUrl.replace(/\/+$/, '') + '/rest/v1/' : '';
    var hdr = !ready ? {} : /^sb_/.test(H.supabaseKey) ? { apikey: H.supabaseKey } : { apikey: H.supabaseKey, Authorization: 'Bearer ' + H.supabaseKey };
    var TPL = tplOf('gb-tpl'), PAGE = 20, offset = 0;

    gb.innerHTML =
      '<div class="gb-foot">' +
        '<input class="gb-name" maxlength="20" placeholder="이름" autocomplete="nickname">' +
        '<input class="gb-hp" tabindex="-1" autocomplete="off" aria-hidden="true">' +
        '<textarea class="gb-msg" maxlength="500" placeholder="다녀간 흔적을 남겨 주세요"></textarea>' +
        '<div class="gb-bar"><span class="gb-cnt">0 / 500</span><label class="gb-sec"><input type="checkbox"> 비밀글</label><button type="button" class="gb-send">보내기</button></div>' +
        '<p class="gb-note"></p>' +
      '</div>' +
      '<div class="gb-list"></div>';

    var name = $('.gb-name', gb), hp = $('.gb-hp', gb), msg = $('.gb-msg', gb), cnt = $('.gb-cnt', gb),
        sec = $('.gb-sec input', gb), send = $('.gb-send', gb), note = $('.gb-note', gb), list = $('.gb-list', gb);
    try { name.value = localStorage.getItem('gb-name') || ''; } catch (e) {}
    msg.addEventListener('input', function(){ cnt.textContent = msg.value.length + ' / 500'; });

    function item(r){
      var secret = !!r.is_secret;
      return '<div class="gb-item gb-tpl">' + render(TPL, {
        who: esc(r.name),
        secret: secret ? '<span class="gb-badge">🔒 비밀글</span>' : '',
        date: ymd(r.created_at),
        text: secret ? '<span class="gb-lock">주인만 볼 수 있는 글이에요</span>' : esc(r.message),
        reply: r.reply ? esc(r.reply) : '',
        owner: esc(H.owner || '주인'),
        tools: ''
      }) + '</div>';
    }
    function load(more){
      if (!ready) { list.innerHTML = '<div class="gb-empty">방명록을 준비하고 있어요<br>조금만 기다려 주세요</div>'; send.disabled = true; return; }
      if (!more) offset = 0;
      fetch(base + 'guestbook_public?select=*&order=created_at.desc&limit=' + (PAGE + 1) + '&offset=' + offset, { headers: hdr })
        .then(function(r){ if (!r.ok) throw r; return r.json(); })
        .then(function(rows){
          var has = rows.length > PAGE; rows = rows.slice(0, PAGE);
          var html = rows.map(item).join('');
          var old = $('.gb-more', list); if (old) old.remove();
          if (!more) list.innerHTML = rows.length ? html : '<div class="gb-empty">아직 남겨진 글이 없어요<br>첫 번째로 남겨 주세요</div>';
          else list.insertAdjacentHTML('beforeend', html);
          offset += rows.length;
          if (has) { list.insertAdjacentHTML('beforeend', '<button type="button" class="gb-more">더 보기</button>'); $('.gb-more', list).onclick = function(){ load(true); }; }
        })
        .catch(function(){ if (!more) list.innerHTML = '<div class="gb-empty">방명록을 불러오지 못했어요<br>잠시 후 다시 열어 주세요</div>'; });
    }
    send.addEventListener('click', function(){
      var n = name.value.trim(), m = msg.value.trim();
      if (hp.value) return;
      if (!n) { note.textContent = '이름을 적어 주세요'; name.focus(); return; }
      if (!m) { note.textContent = '내용을 적어 주세요'; msg.focus(); return; }
      var last = 0; try { last = +localStorage.getItem('gb-last') || 0; } catch (e) {}
      if (Date.now() - last < 30000) { note.textContent = '잠시 후에 다시 남겨 주세요'; return; }
      send.disabled = true; note.textContent = '보내는 중…';
      fetch(base + 'guestbook', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }, hdr),
        body: JSON.stringify({ name: n, message: m, is_secret: sec.checked })
      }).then(function(r){
        if (!r.ok) throw r;
        try { localStorage.setItem('gb-name', n); localStorage.setItem('gb-last', String(Date.now())); } catch (e) {}
        msg.value = ''; sec.checked = false; cnt.textContent = '0 / 500'; note.textContent = '남겨 줘서 고마워요!';
        load(false);
      }).catch(function(){ note.textContent = '보내지 못했어요. 다시 눌러 주세요'; })
        .then(function(){ send.disabled = false; });
    });
    load(false);
  }

  /* ───────── 배너 ───────── */
  window.drawBanners = function(){
  var bn = document.getElementById('bn');
  if (bn) {
    var BT = tplOf('bn-tpl'), here = location.href.replace(/[#?].*$/, '').replace(/index\.html$/, '');
    var myImg = new URL(H.myBanner || 'assets/banner.png', here).href;
    var code = '<a href="' + here + '" target="_blank"><img src="' + myImg + '" width="220" height="60" alt="VIOLET"></a>';
    var items = (H.banners || []).map(function(b, i){
      return '<div class="bn-it">' + render(BT, {
        url: esc(b.url || '#'), img: esc(b.img || ''), title: esc(b.title || ''), handle: esc(b.handle || ''), mut: !!b.mut, n: i + 1
      }) + '</div>';
    }).join('');
    bn.innerHTML =
      '<div class="mybn"><p class="mybn-h">✦ 내 배너 가져가기</p><div class="mybn-row">' +
        '<img src="' + esc(myImg) + '" alt="VIOLET 배너">' +
        '<div class="mybn-code"><textarea readonly>' + esc(code) + '</textarea><button type="button">코드 복사</button></div>' +
      '</div></div>' +
      (items ? '<div class="banners">' + items + '</div>' : '<div class="bn-empty">아직 걸린 배너가 없어요</div>');
    var ta = $('.mybn textarea', bn), cp = $('.mybn button', bn);
    cp.addEventListener('click', function(){
      ta.select();
      var done = function(){ cp.textContent = '복사했어요!'; setTimeout(function(){ cp.textContent = '코드 복사'; }, 1500); };
      if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(done, function(){ document.execCommand('copy'); done(); });
      else { document.execCommand('copy'); done(); }
    });
    Array.prototype.forEach.call(bn.querySelectorAll('.pg'), function(a){
      if (a.getAttribute('href') === '#') a.addEventListener('click', function(e){ e.preventDefault(); });
      else { a.target = '_blank'; a.rel = 'noopener'; }
    });
  }
  };
})();
