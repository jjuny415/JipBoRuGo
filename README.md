# 집보러GO (ZipBoRuGo)

주거 임장 플랫폼 MVP — 모바일 웹 PWA 기반. **호스트(Host)** 와 **참여자(Participant)** 가 임장 매물을 공유합니다.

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
| `/detail` | 매물 상세 (추후) |
| `/apply` | Layout-5 신청 설문 |
| `/apply/terms` | Layout-5.1 약관·결제 |
| `/mypage` | Layout-6 마이페이지 |
| `/host/register` | 호스트 등록 (추후) |

## 폴더 구조

```
app/                    # App Router 페이지
  manifest.ts           # PWA manifest (Next.js Metadata API)
components/
  layout/               # Header, BottomTabBar, AppShell
  main/                 # 메인 화면 UI
  providers/            # 전역 상태 (호스트/참여자, 매물 목록)
  ui/                   # 공통 UI
lib/                    # 상수, storage, 샘플 데이터
types/                  # Property, UserRole 등
public/
  icons/                # PWA 아이콘
  images/               # 정적 이미지
```

## 참여자 플로우 (Layout-4 → 6)

1. `/detail` — 아파트 상세·임장 일정 (0/5명 선착순)
2. **집보러 GO** → `/apply` — 설문 4문항 (ApplicationContext 저장)
3. **다음** → `/apply/terms` — 약관 동의 후 2,900원 결제
4. `/mypage` — 프로필·신청 일정 실시간 반영

```bash
npm install framer-motion
```

## 메인 화면 동작 (MVP)

1. **참여자 모드** (기본): 매물이 없으면 기획안 Layout-3.1처럼 빈 리스트.
2. **호스트 모드** 토글 → **매물 Add (샘플)** 으로 마포프레스티지자이 카드 추가.
3. **참여자 모드**로 돌아가면 추가된 카드를 확인 (Layout-3.2).

데이터는 `localStorage`에 저장되어 새로고침 후에도 유지됩니다.

## 프로젝트 생성 참고

폴더명 `ZipBoRuGo`는 npm 패키지명 규칙상 `zipborugo`로 등록되었습니다. 루트 디렉터리에 직접 설치되었습니다.
