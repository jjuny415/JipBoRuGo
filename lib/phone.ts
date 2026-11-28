// Page: Layout-1 — 전화번호 정규화·검증

/** 숫자만 추출 */
export function digitsOnlyPhone(value: string): string {
  return value.replace(/\D/g, "");
}

/** 한국 휴대폰 번호 형식 (010/011/016/017/018/019) */
export function isValidMobilePhone(value: string): boolean {
  const digits = digitsOnlyPhone(value);
  return /^01[016789]\d{7,8}$/.test(digits);
}

/** 입력값을 010-1234-5678 형태로 맞춤 (유효할 때만) */
export function formatMobilePhone(value: string): string {
  const digits = digitsOnlyPhone(value);
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return value.trim();
}

/** 입력 중 자동 하이픈 (최대 11자리) */
export function maskMobilePhoneInput(value: string): string {
  const digits = digitsOnlyPhone(value).slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}
