/* ═══════════════════════════════════════════════
   VIOLET 홈 설정 — 이 파일만 고치면 돼요
═══════════════════════════════════════════════ */
window.HOME = {
  /* 방명록 답글에 표시될 주인 이름 */
  owner: 'VIOLET',

  /* 방명록 (Supabase) — README의 순서대로 만든 뒤 두 값을 붙여넣으세요.
     비어 있으면 방명록 채널에 "준비 중" 안내가 떠요. */
  supabaseUrl: 'https://mxssrvvgfdqsznmmsbhw.supabase.co',      // 예: 'https://abcdefgh.supabase.co'
  supabaseKey: 'sb_publishable_BYs6jDIouD7PZ6-GDpUDmw_BnO-Tk94',      // 'anon public' 키 (긴 문자열)

  /* 내 배너 이미지 (이웃에게 나눠 줄 220×60 배너) */
  myBanner: 'assets/banner.png',

  /* 이웃 배너 — 한 줄에 하나씩
     title : 홈 이름 (이미지가 없을 때 화면에 글자로 떠요)
     url   : 홈 주소 (https://로 시작)
     img   : 배너 이미지 주소 (없으면 '' )
     handle: @표시할 이름 (없으면 '' → title이 대신 떠요)
     mut   : 서로 건 배너면 true → ♥ 표시                        */
  banners: [
    { title: 'hugo',       url: '', img: '', handle: 'hugo',       mut: true },
    { title: 'nacho',      url: '', img: '', handle: 'nacho',      mut: true },
    { title: 'feather',    url: '', img: '', handle: 'feather',    mut: true },
    { title: 'syndrome27', url: '', img: '', handle: 'syndrome27', mut: true }
  ]
};
