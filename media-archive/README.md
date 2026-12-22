# 사진·동영상 아카이브 웹사이트

Next.js + Supabase 기반의 공개 갤러리입니다. 누구나 열람할 수 있고, Supabase에 로그인한 관리자만 업로드/삭제할 수 있습니다.

## 준비물
- GitHub 계정
- Vercel 계정
- Supabase 프로젝트 및 이메일 로그인 설정

## 설치
1. Supabase 프로젝트를 만들고 SQL Editor에서 `supabase-setup.sql`을 실행합니다.
2. Supabase Authentication > Providers에서 Email을 활성화합니다.
3. `supabase-setup.sql`의 `ADMIN_EMAIL@example.com` 두 곳을 실제 관리자 이메일로 바꾼 뒤 SQL을 실행합니다.
4. Supabase Authentication > URL Configuration에 배포할 Vercel URL을 등록합니다.
5. 프로젝트 루트에 `.env.local`을 만들고 다음 값을 입력합니다.
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. `npm install` 후 `npm run dev`로 로컬 실행하거나 GitHub에 올려 Vercel에 연결합니다.
7. Vercel Project Settings > Environment Variables에도 동일한 환경변수를 등록합니다.

## 관리자 보안 주의
SQL 정책은 지정한 관리자 이메일에만 업로드/삭제를 허용합니다. 일반 방문자는 공개 갤러리만 볼 수 있습니다. 관리자 이메일을 정확히 바꾸지 않으면 업로드/삭제가 작동하지 않습니다.

## 촬영 날짜
이미지는 EXIF의 DateTimeOriginal을 우선 사용하고, 메타데이터가 없으면 파일 수정일을 사용합니다. 동영상은 현재 파일 수정일을 기준으로 저장합니다. 다양한 동영상의 촬영일 메타데이터는 별도 서버 처리 추가가 필요합니다.

## 용량
100GB는 무료 플랜으로 보장되지 않습니다. Supabase 요금제/저장공간 및 트래픽 요금을 확인하고 업그레이드해야 합니다. 업로드 파일 최대 크기는 예시로 500MB로 설정했습니다.
