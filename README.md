# 집보러GO (ZipBoRuGo)

동네 경험·투어 플랫폼 MVP — 모바일 웹 PWA 기반. **동네가이드**와 **미래주민**이 함께하는 라이프 체험 투어입니다.

## 기술 스택

- **Next.js 16** (App Router)
- **Tailwind CSS v4**
- **PWA**: [@ducanh2912/next-pwa](https://github.com/DuCanh2952/next-pwa)

## 시작하기

```bash
npm install
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 을 엽니다.

### PWA / 서비스 워커 확인

개발 모드(`npm run dev`)에서는 SW가 **비활성화**됩니다. 홈 화면 추가·오프라인 캐시를 확인하려면:

```bash
npm run build
npm run start
```

Chrome DevTools → **Application** → Service Workers / Manifest 에서 등록 여부를 확인하세요.

## 라우팅

| 경로 | 설명 |
|------|------|
| `/` | 메인 (Layout-3) |
| `/detail` | 투어 상세 |
| `/apply` | → `/apply/payment` 직행 |
| `/apply/payment` | Layout-5.2 티켓 발급 |
| `/mypage` | Layout-6 마이페이지 |
| `/host/add` | 동네가이드 투어 등록 |

## 폴더 구조

```
app/                    # App Router 페이지
  manifest.ts           # PWA manifest (Next.js Metadata API)
components/
  layout/               # Header, BottomTabBar, AppShell
  main/                 # 메인 화면 UI
  experience/           # 경험 카드·히어로·타임라인
  providers/            # 전역 상태 (미래주민/동네가이드, 투어 목록)
  ui/                   # 공통 UI
lib/                    # 상수, storage, pop-ui 토큰
types/                  # Property, UserRole 등
public/
  icons/                # PWA 아이콘
  images/               # 정적 이미지
```

## 참여자 플로우 (Layout-4 → 6)

1. `/detail` — 투어 상세·참여 가능 일정
2. **GO** → `/apply/payment` — 보딩패스·티켓 발급
3. `/mypage?view=schedule` — 신청한 투어

## 메인 화면 동작 (MVP)

1. **미래주민** (기본): 투어가 없으면 Layout-3.1처럼 빈 리스트 + CTA.
2. **동네가이드** 모드 → **투어 일정 만들기**로 경험 투어 등록.
3. **미래주민**으로 돌아가면 등록된 투어 카드 확인 (Layout-3.2).

데이터는 `localStorage`에 저장되어 새로고침 후에도 유지됩니다.

## 프로젝트 생성 참고

폴더명 `ZipBoRuGo`는 npm 패키지명 규칙상 `zipborugo`로 등록되었습니다. 루트 디렉터리에 직접 설치되었습니다.
