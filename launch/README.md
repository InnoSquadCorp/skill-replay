# Skill Replay launch kit

Give developers a blind A/B choice, then show the same pages at a smaller height. The first two examples are the unretouched Taste Skill and Industrial Brutalist UI captures. The pointer illustrates a choice. No preference counts have been collected.

The silent 12-second trailer uses a white field, black type and the lime selection color of the challenge. The four cuts cover the blind choice, portrait checks, landscape result and invitation to play. The result describes these eleven outputs. One model run per condition cannot establish a winning skill.

Open [the editable scene](scene.html) with the repository layout intact. Run **node launch/render.mjs out/launch-kit** after Playwright Chromium and FFmpeg are installed. Use a new directory. The renderer exports the same timed canvas to a standalone HTML preview, a 1920 × 1080 H.264 movie at 30 fps, and a poster frame.

## Bilingual kits

Open the [press kit](https://innosquadcorp.github.io/skill-replay/kits/) or [community kit](https://innosquadcorp.github.io/skill-replay/kits/communities.html). Both start in English and include Korean copy for every channel. Switch languages without leaving the current channel. The original experiment captures and videos keep their original content.

Run `npm run kits` with Node.js 22.12+ and the `zip` command to build both standalone HTML files and their ZIPs in a fresh `out/kits/` directory. To choose another destination, use `npm run kits -- out/another-kit`. The ZIPs include offline HTML, both languages as Markdown and the media files. Source copy and media live under `docs/kits/`.

Run `npm run check:language` with Playwright Chromium and `unzip` installed to test the copy buttons, media downloads and language preferences across browser restarts.

## Suggested launch copy

I gave the same landing page brief to 10 design skills and slipped in a page made with just the prompt.

All 11 passed our desktop and portrait checks. Then I tried a short landscape screen.

Which page would you ship? Pick blind, then see the browser results in Skill Replay.

## 한국어 소개

인기 디자인 스킬 10개에 같은 페이지를 맡기고, 스킬 없이 만든 결과도 하나 섞었습니다.

11개 전부 데스크톱과 모바일 세로 화면에서 테스트를 통과했어요. 그런데 작은 가로 화면으로 바꾸자 공통점이 하나 더 보였습니다.

어느 쪽을 출시하시겠어요? 이름을 가리고 고른 뒤 실제 브라우저 검사 결과와 비교해 보세요.
