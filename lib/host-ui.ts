// Page: Layout-7.1.x — 호스트 등록 폼 공통 스타일 (메인 scoop 톤과 맞춤)

/** 섹션 타이틀 — 큰 텍스트 (박스 아님) */
export const hostSectionTitle =
  "font-display text-[1.35rem] leading-snug tracking-tight text-primary";

/** 예전 별칭 — 큰 텍스트와 동일 */
export const hostTitleBox = hostSectionTitle;

/** 섹션 서브타이틀 (박스 안) */
export const hostSectionSubtitle =
  "text-[13px] font-medium leading-relaxed text-muted";

/** 내용 박스 */
export const hostSoftPanel =
  "rounded-[1.5rem] bg-gradient-to-br from-sky-soft via-white to-mint-soft shadow-[0_8px_24px_rgba(255,90,31,0.08)]";

export const hostSoftPanelPadded = `${hostSoftPanel} p-4`;

/** 선택 가능 칩 (메인 sticker 톤) */
export const hostChip =
  "rounded-full bg-white px-3 py-2 text-[12px] font-semibold text-primary shadow-[0_2px_8px_rgba(255,90,31,0.10)] ring-1 ring-primary/10";

/** 입력 필드 (메인 popInput 톤) */
export const hostInput =
  "w-full rounded-2xl border border-primary/15 bg-white px-4 py-3.5 text-[15px] font-medium text-soft-black shadow-[0_4px_14px_rgba(255,90,31,0.06)] outline-none placeholder:text-muted focus:border-primary/40 focus:ring-2 focus:ring-primary/15";

/** 보조 CTA */
export const hostSecondaryBtn =
  "rounded-full border border-primary/20 bg-white px-5 py-3 text-sm font-bold tracking-wide text-primary shadow-[0_4px_14px_rgba(255,90,31,0.08)] transition-transform active:scale-[0.98]";

export const hostActiveTab =
  "rounded-full bg-primary font-bold text-white shadow-[0_4px_12px_rgba(255,90,31,0.28)]";

export const hostInactiveTab =
  "rounded-full bg-white font-bold text-muted shadow-[0_2px_8px_rgba(255,90,31,0.06)] ring-1 ring-primary/10";
