<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Layout 관리

- 레이아웃 목록: `lib/layouts.ts` (`LAYOUT_REGISTRY`)
- Cursor rule: `.cursor/rules/zipborugo-layouts.mdc`
- 신규 Layout 추가 시 위 두 곳 + 관련 파일 `// Page: Layout-X` 주석을 함께 갱신
