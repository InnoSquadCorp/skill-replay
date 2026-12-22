# Skill Replay

**이 중 하나는 디자인 스킬 없이 만들었습니다. 구별할 수 있을까요?**

같은 모델에 같은 출시 페이지를 요청했습니다. 인기 디자인 스킬 10개의 결과에 스킬 없이 만든 페이지 하나를 섞었습니다. 이름을 가린 채 직접 고른 뒤, 실제로 버튼과 영상이 동작했는지 확인해 보세요.

[![두 화면 중 하나를 고르고 가로 화면을 확인하는 장면](launch/replay.gif)](launch/skill-replay.mp4)

**[블라인드 테스트 시작하기](https://innosquadcorp.github.io/skill-replay/)** · [12초 소개 영상](launch/skill-replay.mp4) · [실험 방법과 전체 결과](experiments/design-10/README.md) · [English](README.md)

## 바로 체험하기

[체험 사이트](https://innosquadcorp.github.io/skill-replay/)에서 설치나 로그인 없이 바로 시작하세요. 화면 오른쪽 위에서 언어를 바꿀 수 있습니다. 오프라인에서는 저장소를 내려받아 압축을 풀고 [docs/index.html](docs/index.html)을 브라우저로 여세요.

사진을 누르면 확대됩니다. 마음에 드는 쪽을 A 또는 B로 10번 고르면 마지막에 선택한 스킬과 브라우저 검사 결과가 나타납니다. 중간에 이름을 확인하거나 전체 디자인을 살펴볼 수 있습니다. 선택은 현재 탭에만 남습니다.

## 모두 통과했던 페이지를 작은 가로 화면으로 바꾸면

데스크톱과 모바일 세로에서 11개 모두 6개 항목을 통과했습니다. 667 × 375 화면에서는 재생 버튼이 2곳에서 일부만 보였고, 9곳에서는 화면 아래에 있었습니다. 스크롤한 뒤에는 11개 모두 재생 링크가 작동했습니다.

스킬마다 SKILL.md 본문만 제공하고 한 번씩 생성한 결과입니다. 가로 화면은 별도의 관찰 조건입니다. 선호도를 전체 스킬의 성능 순위로 해석하기는 어렵습니다.

## 내 작업 비교하기

Node.js 22.12 이상과 libx264가 포함된 FFmpeg가 필요합니다. 저장소 최상위에서 실행하세요.

```sh
npm ci
npm run setup:browser
npm run before-after -- --before ./before --after ./after --out out/review
```

두 경로에 정적 HTML 파일 또는 index.html이 있는 폴더를 지정하세요. 매번 새 출력 폴더를 사용합니다. 결과 폴더에서 index.html, before-after.mp4, evidence.json을 확인할 수 있습니다.

바로 실행할 예시가 필요하면 `npm run demo`로 [CSV 다운로드 비교](launch/csv-demo.mp4)를 실행하세요. 성공 문구가 같아도 실제 파일의 내용이 다를 수 있습니다. 모델 생성 없이 실행하는 테스트 예제입니다.

[명령과 예시](README.md#replay-your-own-work) · [사용 시 주의 사항](SECURITY.md) · [기여 방법](CONTRIBUTING.md) · [MIT 라이선스](LICENSE)
