# VIOLET — 러브인포에서 이사 온 홈

러브인포 백업(2026-12-14)을 그대로 옮긴 개인 홈페이지예요. 사진 32장도 모두 `assets/img/` 안에 들어 있어서 러브인포 서버가 닫혀도 깨지지 않아요.

## 파일
| 파일 | 하는 일 |
|---|---|
| `index.html` | 홈 (주파수 스킨) |
| `assets/config.js` | **설정** — 방명록 연결, 이웃 배너 목록 |
| `assets/img/` | 홈에 쓰인 사진 |
| `assets/banner.png` | 내 배너 (220×60) |
| `bg.html` | 별이 반짝이는 배경 |
| `supabase.sql` | 방명록 만들 때 한 번 쓰는 코드 |

## 1. 깃허브에 올리기
1. github.com 오른쪽 위 **＋ → New repository**
2. 이름을 정하고(예: `violet-home`) **Public**으로 만들기
3. **uploading an existing file** 을 눌러, 압축을 푼 폴더 안의 내용물을 **전부** 끌어다 놓고 **Commit changes**
4. **Settings → Pages → Branch: main / (root) → Save**
5. 1~2분 뒤 `https://내아이디.github.io/저장소이름/` 에서 열려요

## 2. 방명록 연결 (Supabase)
1. supabase.com 로그인 → **New project** (이름·비밀번호 아무거나, 지역은 Seoul)
2. 왼쪽 **SQL Editor** → `supabase.sql` 내용을 통째로 붙여넣고 **Run**
3. 왼쪽 **Project Settings → API** 에서 두 가지를 복사
   - **Project URL**
   - **anon public** 키
4. 깃허브에서 `assets/config.js` 열기 → 연필(✎) → `supabaseUrl`, `supabaseKey` 따옴표 안에 붙여넣고 **Commit**

### 답글 · 삭제 · 비밀글 읽기
Supabase **Table Editor → guestbook** 에서 해요.
- **답글**: 그 글의 `reply` 칸에 적으면 분홍 말풍선으로 떠요
- **삭제**: 줄 왼쪽 체크 → Delete
- **비밀글**: 방문자에겐 「주인만 볼 수 있는 글이에요」로 보이고, 여기서는 내용이 다 보여요

## 3. 이웃 배너
`assets/config.js` 의 `banners` 목록을 고쳐요. 러브인포 이웃 주소는 닫히니까, 이웃이 새로 옮긴 주소(`url`)와 배너 이미지 주소(`img`)를 받아 채워 주세요.
배너 채널 맨 위 「내 배너 가져가기」에서 이웃에게 줄 코드를 바로 복사할 수 있어요.

## 4. 글 · 사진 고치기
`index.html` 에서 고치고 싶은 글자를 찾아(Ctrl+F) 바꾸면 돼요. 새 사진은 `assets/img/` 에 올리고 `<img src="assets/img/파일이름">` 으로 쓰면 돼요.

## 글·사진 고치기 (관리자 페이지)

`https://violet-7f00ff.github.io/Cookie_M_V/admin/` 에서 VIOLET OS 관리자와 똑같이 로그인하면 돼요.
공지·프로필·페어·갤러리·디데이·플레이리스트·이웃 배너·끝인사·행운의 편지·기기 화면 사진을 고칠 수 있어요.
저장하면 `data/*.json` 이 바뀌고, 1~5분 뒤 사이트에 반영돼요. 올린 사진은 `assets/uploads/` 에 들어가요.
