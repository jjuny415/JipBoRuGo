// Page: Admin / Layout-3~7 — 단지(kaptCode) 단위 관리자 포토

export interface ApartmentPhotoRecord {
  kaptCode: string;
  name: string;
  district: string;
  /** 캐러셀·카드 기본 커버 */
  coverUrl: string;
  /** 상세 갤러리 (선택) */
  galleryUrls: string[];
  note?: string;
  updatedAt: string;
  updatedBy?: string;
}

/** kaptCode → coverUrl */
export type ApartmentCoverMap = Record<string, string>;

/** kaptCode → 커버 다음에 보여줄 추가 사진 */
export type ApartmentGalleryMap = Record<string, string[]>;
