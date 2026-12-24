# Skill Replay

**[세 화면 중 어느 쪽을 출시하시겠어요?](https://innosquadcorp.github.io/skill-replay/agents/?lang=ko)** Codex, Claude Code, Antigravity CLI의 Gemini에 같은 과제를 줬습니다. 디자인 스킬 10개와 스킬 없는 대조군을 하나씩 비교합니다. A·B·C 중 하나를 선택하면 모델과 스킬이 공개됩니다.

[![같은 과제로 완성한 세 화면을 비교하는 블라인드 대결](docs/agents/preview.png)](https://innosquadcorp.github.io/skill-replay/agents/?match=a210&lang=ko)

667×375 가로 화면에서 33개 페이지 모두 클릭하면 영상 위치로 이동했습니다. 스크롤 전에 재생 버튼이 온전히 보이고 중앙을 클릭할 수 있었던 건 **33개 중 2개**였습니다. [99개 화면의 측정 결과](https://innosquadcorp.github.io/skill-replay/agents/?lang=ko#results) · [실험 조건과 한계](experiments/agents-3/README.md)

**[실제 PR 변경 전후 비교하기](https://innosquadcorp.github.io/skill-replay/pr/?lang=ko)** · [GitHub Action 적용하기](PR-REPLAY.md) · [English](README.md)

PR #1에서 생성한 변경 전후 화면을 직접 비교하세요. 상단 메뉴를 가로질러 구분선을 움직이면 새 링크가 데스크톱과 모바일에 어떻게 들어갔는지 보입니다. 12초짜리 영상과 원본 측정값도 함께 볼 수 있습니다.

## 한 줄로 실행하기

Node.js 22.12 이상과 npm이 있으면 저장소를 복제하지 않고 [Skill Replay](https://www.npmjs.com/package/skill-replay)를 실행할 수 있습니다.

```sh
npx skill-replay
```

처음 실행할 때는 `skill-replay` 설치 여부를 물어볼 수 있습니다. 터미널에서 실행하면 현재 폴더에 `skill-replay-pr-1.html`을 만들고 기본 브라우저로 엽니다. 파일은 오프라인에서도 열 수 있고, 같은 이름의 파일이 있으면 새 이름으로 저장합니다.

브라우저를 열지 않고 저장만 하려면 `npx skill-replay --no-open`을 실행하세요. 이 예시는 모델 API 키 없이 실행할 수 있고, 브라우저나 FFmpeg를 따로 설치할 필요도 없습니다.

## 내 스킬 비교·제안하기

[비교 페이지](https://innosquadcorp.github.io/skill-replay/submit/?lang=ko)에서 기존 디자인 11개 중 하나를 고르고 첫 화면 스크린샷을 올려 구분선을 움직여 보세요. 내 `SKILL.md`를 선택하면 원래 실험 과제에 스킬 원문을 넣은 파일도 받을 수 있습니다. 선택한 두 파일은 브라우저에서만 처리합니다.

다음 실험에 스킬을 제안하려면 **공개 GitHub 파일 링크**를 넣고 GitHub에서 초안을 확인한 뒤 이슈를 제출하세요. 원하면 두 화면을 PNG 한 장으로 저장하고 개인정보가 없는지 확인한 뒤 직접 첨부할 수 있습니다. [검토 절차](CONTRIBUTING.md#skill-requests) · [제안 목록](https://github.com/InnoSquadCorp/skill-replay/issues?q=is%3Aissue%20in%3Atitle%20%22Skill%20request%22)

## 디자인 스킬 실험

**이 중 하나는 디자인 스킬 없이 만들었습니다. 구별할 수 있을까요?**

같은 모델에 같은 출시 페이지를 요청했습니다. 인기 디자인 스킬 10개의 결과에 스킬 없이 만든 페이지 하나를 섞었습니다. 이름을 가린 채 직접 고른 뒤, 실제로 버튼과 영상이 동작했는지 확인해 보세요.

[![두 화면 중 하나를 고르고 가로 화면을 확인하는 장면](launch/replay.gif)](launch/skill-replay.mp4)

**[블라인드 테스트 시작하기](https://innosquadcorp.github.io/skill-replay/)** · [내 작업 비교하기](#내-작업-비교하기) · [12초 소개 영상](launch/skill-replay.mp4) · [실험 방법과 전체 결과](experiments/design-10/README.md) · [English](README.md)

## 바로 체험하기

[디자인 스킬 10개 비교](https://innosquadcorp.github.io/skill-replay/ko/compare/)에서 스킬별로 같은 과제를 받은 대조군과 세 가지 화면 크기를 비교할 수 있습니다. 재생 버튼 위치와 원본 자료를 확인하고 그 조합으로 첫 대결을 시작하세요.

[체험 사이트](https://innosquadcorp.github.io/skill-replay/)에서 설치나 로그인 없이 바로 시작하세요. 화면 오른쪽 위에서 언어를 바꿀 수 있습니다. 오프라인에서는 화면 33장이 담긴 [단일 HTML 파일](https://github.com/InnoSquadCorp/skill-replay/releases/download/v1.1.0/skill-replay.html)을 내려받아 브라우저로 여세요.

사진을 누르면 확대됩니다. 마음에 드는 쪽을 A 또는 B로 10번 고르면 마지막에 선택한 스킬과 브라우저 검사 결과가 나타납니다. 중간에 이름을 확인하거나 전체 디자인을 살펴볼 수 있습니다. 선택은 현재 탭에만 남습니다.

- **PNG 저장**으로 선택한 디자인의 데스크톱과 모바일 화면을 담은 1600 × 900 카드를 내려받습니다. 저장소의 `docs/index.html`을 직접 열면 브라우저의 로컬 이미지 제한을 고려해 카드에 로고가 들어갑니다.
- **결과 복사**로 선택한 이름과 같은 대진으로 시작하는 링크를 복사합니다. 링크에는 최초 순서만 담습니다. 중간에 섞은 순서와 각 라운드의 선택은 공유하지 않습니다.
- 파일 공유를 지원하는 브라우저에서는 **공유**를 눌러 카드와 링크를 보낼 앱을 직접 선택할 수 있습니다.

### 언어 설정과 홍보 자료

[오프라인 PR 비교](https://github.com/InnoSquadCorp/skill-replay/releases/download/v1.1.0/skill-replay-pr-1.html)와 블라인드 테스트는 처음에 브라우저 언어에 따라 한국어나 영어로 열립니다. 언어 버튼을 누르면 같은 브라우저 프로필에서 같은 파일을 다시 열 때 선택을 기억합니다. 브라우저가 로컬 저장을 막으면 설정이 유지되지 않을 수 있습니다. 주소에 `?lang=en` 또는 `?lang=ko`가 있으면 해당 방문에서 지정한 언어가 우선합니다.

[채널별 홍보 원고](https://innosquadcorp.github.io/skill-replay/kits/)와 [커뮤니티 등록 자료](https://innosquadcorp.github.io/skill-replay/kits/communities.html)는 영어로 시작합니다. **한국어**를 누르면 원고, 안내와 화면 캡처가 함께 바뀝니다. [다운로드](https://github.com/InnoSquadCorp/skill-replay/releases/tag/v1.1.0)에서 단일 HTML이나 편집 가능한 Markdown과 미디어를 담은 ZIP을 선택하세요.

## 모두 통과했던 페이지를 작은 가로 화면으로 바꾸면

데스크톱과 모바일 세로에서 11개 모두 6개 항목을 통과했습니다. 667 × 375 화면에서는 재생 버튼이 2곳에서 일부만 보였고, 9곳에서는 화면 아래에 있었습니다. 스크롤한 뒤에는 11개 모두 재생 링크가 작동했습니다.

스킬마다 SKILL.md 본문만 제공하고 한 번씩 생성한 결과입니다. 가로 화면은 별도의 관찰 조건입니다. 선호도를 전체 스킬의 성능 순위로 해석하기는 어렵습니다.

## 내 작업 비교하기

[PR 자동 비교 설정](PR-REPLAY.md)을 적용하면 변경 전후의 데스크톱·모바일 캡처, 비교 영상, 드래그할 수 있는 HTML 보고서와 측정 JSON을 GitHub Actions에서 받을 수 있습니다.

Node.js 22.12 이상과 libx264가 포함된 FFmpeg가 필요합니다. 먼저 저장소에 포함된 예시 화면 두 개로 실행해 보세요.

```sh
git clone https://github.com/InnoSquadCorp/skill-replay.git
cd skill-replay
npm ci
npm run setup:browser
npm run before-after -- \
  --before experiments/design-10/outputs/hallmark.html \
  --after experiments/design-10/outputs/impeccable.html \
  --scenario examples/design/before-after.json \
  --out out/my-first-replay
```

`out/my-first-replay/index.html`에서 두 화면을 비교하세요. 같은 폴더에 영상과 측정 결과도 저장됩니다. 내 작업을 비교할 때는 두 경로에 정적 HTML 파일 또는 `index.html`이 있는 폴더를 지정합니다. 예시 전용 `--scenario`를 빼고 매번 새 출력 폴더를 사용하세요.

```sh
npm run before-after -- --before ./before --after ./after --out out/review
```

바로 실행할 예시가 필요하면 `npm run demo`로 [CSV 다운로드 비교](launch/csv-demo.mp4)를 실행하세요. 성공 문구가 같아도 실제 파일의 내용이 다를 수 있습니다. 모델 생성 없이 실행하는 테스트 예제입니다.

[명령과 예시](README.md#replay-your-own-work) · [사용 시 주의 사항](SECURITY.md) · [기여 방법](CONTRIBUTING.md) · [MIT 라이선스](LICENSE)

## 반응 확인하기

[GitHub 활동 보고서](https://github.com/InnoSquadCorp/skill-replay/actions/workflows/monitor.yml)에서 스타, 포크, 댓글 수의 변화를 확인하세요. 저장소 유입 통계를 읽을 수 있는 계정으로 `npm run monitor`를 실행하면 최근 14일 방문·복제·유입 출처가 로컬 `out/monitor/latest.md`에 저장됩니다. 체험 사이트의 방문 기록은 수집하지 않습니다. [집계 기준](MONITORING.md)
