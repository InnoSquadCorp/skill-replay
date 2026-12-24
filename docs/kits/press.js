globalThis.skillReplayKit = {
  "id": "press",
  "guides": {
    "en": {
      "title": "Sharing guide",
      "heading": "Start with one pair",
      "steps": [
        "Choose a screenshot and its matching link. Ask which page readers would ship, then which one they think used a design skill. Save the answer for a reply.",
        "For a technical audience, follow up with the watch button measurements. For a team reviewing UI changes, show the CSV example and inspect the file together.",
        "Keep the eleven characters after # intact. They specify the starting order. A reader’s picks stay in the tab."
      ],
      "columns": [
        "Channel",
        "Page A",
        "Page B",
        "Open the pair"
      ],
      "rows": [
        [
          "X",
          "Anthropic Frontend Design",
          "No skill",
          "1023456789a"
        ],
        [
          "Threads",
          "No skill",
          "Impeccable",
          "0512346789a"
        ],
        [
          "Disquiet · trailer",
          "Taste Skill",
          "Industrial Brutalist UI Classic",
          "2801345679a"
        ]
      ],
      "rules": [
        "These examples use the original Codex study. All eleven links worked at 667 × 375. Two watch buttons were partly visible on arrival and nine were below the viewport. Each condition ran once.",
        "For communities that require human writing, use the evidence to describe your own experience. Check local rules, disclose your role and any AI help, and never ask for coordinated votes.",
        "Review feedback after 24 and 48 hours. Keep reproduction reports, questions and preferences separate. The demo collects no votes. A post’s clicks do not tell you who starred a repository."
      ],
      "links": [
        [
          "Try the demo",
          "https://innosquadcorp.github.io/skill-replay/"
        ],
        [
          "Original HTML and test runner",
          "https://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10"
        ],
        [
          "Browser measurements",
          "https://innosquadcorp.github.io/skill-replay/evidence.json"
        ],
        [
          "CSV example",
          "https://github.com/InnoSquadCorp/skill-replay/tree/main/examples/csv"
        ],
        [
          "Show HN guidelines",
          "https://news.ycombinator.com/showhn.html"
        ],
        [
          "DEV disclosure guidelines",
          "https://dev.to/guidelines-for-ai-assisted-articles-on-dev"
        ]
      ]
    },
    "ko": {
      "title": "게시 순서와 규칙",
      "heading": "첫 대결 한 장으로 시작하세요",
      "steps": [
        "이미지와 같은 대진으로 시작하는 링크를 고릅니다. 어느 쪽을 출시할지, 스킬을 쓴 쪽은 어디일지 차례로 묻고 정답은 나중에 답글로 공개하세요.",
        "기술적인 질문이 나오면 재생 버튼의 위치를 잰 방법을 보여주세요. UI를 검토하는 팀에는 CSV 예제로 내려받은 파일까지 확인하는 과정을 소개하세요.",
        "주소에서 # 뒤의 11자리를 유지하세요. 처음 줄을 세운 순서를 나타냅니다. 각자의 선택은 현재 탭에만 남습니다."
      ],
      "columns": [
        "채널",
        "화면 A",
        "화면 B",
        "대진 열기"
      ],
      "rows": [
        [
          "X",
          "Anthropic Frontend Design",
          "스킬 없음",
          "1023456789a"
        ],
        [
          "Threads",
          "스킬 없음",
          "Impeccable",
          "0512346789a"
        ],
        [
          "디스콰이엇 · 영상",
          "Taste Skill",
          "Industrial Brutalist UI Classic",
          "2801345679a"
        ]
      ],
      "rules": [
        "원고는 첫 Codex 실험을 다룹니다. 667 × 375에서 11개 모두 영상으로 이동했지만 처음에는 버튼이 2곳에서 일부만 보였고 9곳은 화면 아래에 있었습니다. 각 조건은 한 번만 실행했습니다.",
        "직접 작성해야 하는 커뮤니티에서는 근거 자료를 참고해 경험을 직접 쓰세요. 채널 규칙을 확인하고 제작자 관계와 AI 사용을 밝히세요. 단체 추천이나 투표를 요청하지 마세요.",
        "24시간과 48시간 뒤 재현 결과, 질문과 선호 의견을 구분해서 확인하세요. 체험판은 투표를 수집하지 않습니다. 게시물 클릭만으로 저장소에 스타를 남긴 사람을 알 수 없습니다."
      ],
      "links": [
        [
          "체험판",
          "https://innosquadcorp.github.io/skill-replay/"
        ],
        [
          "원본 HTML과 검사 코드",
          "https://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10"
        ],
        [
          "브라우저 측정값",
          "https://innosquadcorp.github.io/skill-replay/evidence.json"
        ],
        [
          "CSV 예제",
          "https://github.com/InnoSquadCorp/skill-replay/tree/main/examples/csv"
        ],
        [
          "Show HN 안내",
          "https://news.ycombinator.com/showhn.html"
        ],
        [
          "DEV AI 사용 공개 안내",
          "https://dev.to/guidelines-for-ai-assisted-articles-on-dev"
        ]
      ]
    }
  },
  "cards": [
    {
      "id": "01",
      "slug": "x",
      "site": "https://x.com/compose/post",
      "link": "https://innosquadcorp.github.io/skill-replay/#1023456789a",
      "media": [
        "x-blind-{lang}.png"
      ],
      "en": {
        "title": "X",
        "label": "First post",
        "headline": "Which page used the skill?",
        "intro": "Ask for two answers before showing the names. Which page would you ship, and which one do you think used a skill?",
        "note": "Attach the image to the first post. Link the experiment in a reply. Give readers time to guess before sharing the answer in the same thread.",
        "parts": [
          [
            "Post",
            "A or B. Which would you ship?\n\nSame Codex model. Same landing page brief. Only one run got Anthropic’s frontend-design SKILL.md.\n\nCan you spot it before you hit “Reveal now”?\n\nhttps://innosquadcorp.github.io/skill-replay/#1023456789a"
          ],
          [
            "First reply",
            "I built Skill Replay to see what a SKILL.md changes.\n\nOne Codex model, one brief, one run per condition. 10 skills and a control. No helper scripts or extra references.\n\n11 HTML files, 33 screenshots and the browser checks\nhttps://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10"
          ],
          [
            "Reveal",
            "Spoiler for the screenshot above.\n\nA had Anthropic’s frontend-design. B had no design skill.\n\nI’m curious about the split between “I’d ship this” and “I think this used the skill.” Did you pick the same letter twice?"
          ],
          [
            "Image alt text",
            "Two launch pages for Skill Replay. A has a pale blue background with a video on the right. B uses a dark background and a wide video below its headline. Neither shows a skill name."
          ]
        ]
      },
      "ko": {
        "title": "X",
        "label": "첫 게시",
        "headline": "스킬을 쓴 쪽을 알아볼 수 있을까?",
        "intro": "스킬 이름과 설치 수를 가린 상태에서 선택과 추측을 각각 묻습니다. 첫 답글에 과제와 실험 원본을 연결하세요.",
        "note": "첫 글에 PNG 한 장을 첨부하세요. 첫 답글은 바로, 정답은 추측을 충분히 받은 뒤 본인 글에만 올립니다. 정답을 인용 게시로 먼저 노출하지 마세요.",
        "parts": [
          [
            "첫 게시물",
            "A와 B 중 어느 쪽을 출시하시겠어요?\n\n같은 Codex 모델에 똑같은 출시 페이지 과제를 두 번 줬어요. 한쪽에만 Anthropic의 frontend-design SKILL.md를 넣었습니다.\n\n‘이름 공개’를 누르기 전에 어느 쪽인지 맞혀보세요.\n\nhttps://innosquadcorp.github.io/skill-replay/#1023456789a"
          ],
          [
            "첫 답글",
            "SKILL.md 한 장이 결과를 얼마나 바꾸는지 궁금해서 Skill Replay를 만들었습니다.\n\n하나의 모델과 과제로 스킬 10개와 대조군을 한 번씩 실행했어요. 보조 스크립트와 추가 참고 자료는 제외했습니다.\n\nHTML 11개와 화면 33장, 브라우저 검사 코드\nhttps://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10"
          ],
          [
            "정답 공개 답글",
            "위 이미지의 정답을 공개합니다.\n\nA에는 Anthropic의 frontend-design을 넣었고 B에는 디자인 스킬을 넣지 않았어요.\n\n출시하고 싶은 쪽과 스킬을 썼다고 생각한 쪽이 같았나요?"
          ],
          [
            "이미지 대체 텍스트",
            "Skill Replay 출시 페이지 두 개. A는 하늘색 배경에 영상이 오른쪽에 있습니다. B는 어두운 배경에 제목 아래로 넓은 영상이 보입니다. 스킬 이름은 가려져 있습니다."
          ]
        ]
      }
    },
    {
      "id": "02",
      "slug": "threads",
      "site": "https://www.threads.com/",
      "link": "https://innosquadcorp.github.io/skill-replay/#0512346789a",
      "media": [
        "threads-blind-{lang}.png"
      ],
      "en": {
        "title": "Threads",
        "label": "Mobile comparison",
        "headline": "Would you pick the page with the skill?",
        "intro": "Let people compare the two mobile screens and explain their first choice.",
        "note": "Use the portrait image and its matching link. The order differs from X. Put the answer in a later reply.",
        "parts": [
          [
            "Post",
            "Which would you ship today, A or B?\n\nOne more question. Only one of these pages used Impeccable. Which one?\n\nI built this to see whether I’d give the same answer twice. Of eleven pages made by the same model, one used no design skill.\n\nThis link starts with the pair in the image. Pick “Reveal now” to check your guess.\n\nhttps://innosquadcorp.github.io/skill-replay/#0512346789a"
          ],
          [
            "Reveal and follow-up",
            "A used no skill. B got Impeccable’s SKILL.md.\n\nBoth passed six checks in portrait. At 667 × 375, both watch buttons started below the first screen.\n\nWould you shorten the headline or move the button up?\n\nhttps://github.com/InnoSquadCorp/skill-replay"
          ],
          [
            "Portrait image alt text",
            "Two mobile layouts. A has a dark background and a lime button. B has a light background and slanted red type. The A and B controls sit below the images."
          ]
        ]
      },
      "ko": {
        "title": "Threads",
        "label": "국내 첫 게시",
        "headline": "지금 고른 화면에 스킬을 썼을까요?",
        "intro": "모바일에서 캡처만 보고도 취향과 예상이 같은지 비교할 수 있습니다. 두 번째 글에는 결과를 보고 생긴 질문을 이어갑니다.",
        "note": "세로 이미지 한 장과 전용 링크를 같이 올립니다. 이 글은 X와 대진도 정답 위치도 다릅니다. 정답은 나중에 답글로 붙이세요.",
        "parts": [
          [
            "첫 게시물",
            "A랑 B 중에 오늘 바로 출시해야 한다면 어느 쪽을 고르실래요?\n\n그럼 하나만 더요.\n둘 중 하나에만 디자인 스킬 Impeccable을 넣었어요. 그건 어느 쪽 같으세요?\n\n두 질문에 같은 답이 나올지 궁금해서 만들었습니다. 같은 모델로 만든 화면 11개 중 딱 하나는 스킬을 안 썼어요.\n\n사진 속 두 화면부터 시작해요. 첫 대결에서 ‘이름 공개’를 누르면 정답이 나옵니다.\n\nhttps://innosquadcorp.github.io/skill-replay/#0512346789a"
          ],
          [
            "정답과 후속 질문",
            "사진 속 A는 스킬 없이, B는 Impeccable의 SKILL.md를 넣고 만들었어요.\n\n둘 다 모바일 세로 화면에서 6개 검사를 통과했습니다. 그런데 667×375로 바꾸니까 두 화면 모두 재생 버튼이 첫 화면 아래로 내려갔어요.\n\n제목을 한 줄 줄일까요, 재생 버튼을 위로 올릴까요?\n\nhttps://github.com/InnoSquadCorp/skill-replay"
          ],
          [
            "세로 이미지 대체 텍스트",
            "같은 서비스의 모바일 화면 두 개. A는 어두운 배경과 연두색 버튼, B는 밝은 배경과 기울어진 붉은 글씨를 썼습니다. 아래에서 A 또는 B를 고를 수 있습니다."
          ]
        ]
      }
    },
    {
      "id": "03",
      "slug": "linkedin",
      "site": "https://www.linkedin.com/feed/",
      "link": "https://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10",
      "media": [
        "ph-3-result-{lang}.png",
        "frontend-design-landscape.png",
        "industrial-brutalist-ui-landscape.png"
      ],
      "en": {
        "title": "LinkedIn",
        "label": "Engineering example",
        "headline": "All 11 clicks worked. No watch button fit on the first screen.",
        "intro": "Show the difference between reaching the video and seeing the whole button on arrival.",
        "note": "Use the two landscape captures together. Include the viewport size and the single run per condition.",
        "parts": [
          [
            "Post",
            "All 11 clicks worked. Zero of the 11 watch buttons fit on the first screen.\n\nWe built Skill Replay at InnoSquad to compare pages produced by coding agents. For one launch-page brief, we gave Codex ten design skills, one SKILL.md at a time, plus one run with no skill.\n\nAll 11 pages passed six checks on desktop and in portrait. We also tried a short landscape viewport, 667 × 375.\n\nTwo buttons were partly visible. Nine started below the viewport. Every link still reached the demo.\n\nPlaywright can scroll a target into view before clicking it. A green click test answers a different question from “Could the visitor see the whole button on arrival?”\n\nI’d keep both assertions in a review. Capture the button’s bounds before clicking, then verify the destination.\n\nOne run per condition. The two screenshots show a partial button and a completely hidden one. The originals and the test code are here.\n\nhttps://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10"
          ]
        ]
      },
      "ko": {
        "title": "LinkedIn",
        "label": "기술 사례",
        "headline": "링크는 11개 모두 작동했는데, 첫 화면에서 온전히 보인 버튼은 0개",
        "intro": "코드 리뷰에서 놓치기 쉬운 차이를 수치로 보여주고 다음 테스트에 적용할 방법을 제안합니다.",
        "note": "가로 화면 두 장을 함께 올려 두 가지 실패 사례를 보여 주세요. 측정한 화면 크기와 조건당 한 번씩 실행했다는 점을 덧붙이세요.",
        "parts": [
          [
            "게시물",
            "11번 눌러서 11번 다 성공했습니다.\n그런데 첫 화면에 재생 버튼이 온전히 보인 곳은 한 군데도 없었습니다.\n\nInnoSquad에서 만든 오픈소스 Skill Replay로 작은 실험을 했습니다. 같은 모델에 같은 출시 페이지를 부탁하고 디자인 스킬 10개의 SKILL.md를 하나씩 넣었습니다. 스킬 없이 만든 페이지도 한 개 추가했습니다.\n\n데스크톱과 모바일 세로에서는 11개 모두 여섯 가지 검사를 통과했습니다.\n\n667×375 가로 화면으로 바꾸니 달랐습니다. 두 페이지는 재생 버튼 일부만 보였고, 아홉 페이지는 버튼이 통째로 첫 화면 아래에 있었습니다. 그래도 링크는 모두 작동했습니다.\n\nPlaywright가 클릭 전에 필요한 만큼 스크롤해 주기 때문입니다. 그래서 이번엔 클릭 직전 버튼 좌표와 클릭 후 이동한 위치를 따로 기록했습니다.\n\n프로젝트마다 첫 화면에 꼭 보여야 하는 요소는 다릅니다. 이번 과제에서는 데모를 바로 볼 수 있어야 했습니다. 작은 가로 화면은 추가로 확인한 조건입니다.\n\n여러분의 테스트에서 클릭 전에 한 번 더 확인할 버튼은 무엇인가요?\n\n원본 화면 33장과 검사 코드\nhttps://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10"
          ]
        ]
      }
    },
    {
      "id": "04",
      "slug": "disquiet",
      "site": "https://disquiet.io/",
      "link": "https://innosquadcorp.github.io/skill-replay/#2801345679a",
      "media": [
        "ph-1-pick-{lang}.png",
        "skill-replay.mp4"
      ],
      "en": {
        "title": "Disquiet",
        "label": "Product and maker post",
        "headline": "What changed when we hid the names?",
        "intro": "Give readers a pair to try, then ask which task they want to see next.",
        "note": "Connect the maker post to the product page. Attach the 12-second film or the matching screenshot.",
        "parts": [
          [
            "One-liner",
            "Pick between two AI designs, reveal the names and check what actually worked."
          ],
          [
            "Description",
            "Choose between 11 pages from one model and one brief. After ten picks you can see the skill behind the last design and inspect the browser checks. No signup required. The MIT-licensed CLI also turns two HTML builds into a comparison video and report."
          ],
          [
            "Maker post title",
            "I hid the names of 10 popular skills and added a page made without one"
          ],
          [
            "Maker post body",
            "Before installing a popular design skill, I wanted to know if I’d actually prefer its output.\n\nWe built Skill Replay at InnoSquad. We ran one launch-page brief eleven times with the same model. Ten runs each got a different SKILL.md. One got no design skill.\n\nPick the page you’d ship, one pair at a time. At the end you can see which instructions the model got, where the watch button landed and whether the video played.\n\nThe surprise came on a short landscape screen. All eleven clicks worked even though the watch buttons were partly or entirely out of view.\n\nWe’ve tried one kind of landing page. Which would help you more next, a signup form or a checkout page?\n\nhttps://innosquadcorp.github.io/skill-replay/#2801345679a"
          ]
        ]
      },
      "ko": {
        "title": "디스콰이엇",
        "label": "제품 등록과 메이커 글",
        "headline": "이름을 가려야 고를 수 있었던 이유",
        "intro": "직접 선택하는 경험을 먼저 보여주고 다음 비교 과제를 정할 구체적인 의견을 구합니다.",
        "note": "제품 페이지에 제작자 글을 연결합니다. 영상은 12초짜리 데모를, 이미지는 첫 대결이 같은 화면을 사용하세요.",
        "parts": [
          [
            "제품 한 줄 소개",
            "AI가 만든 두 화면을 이름 없이 고르고, 실제로 어디까지 동작하는지 확인하는 오픈소스"
          ],
          [
            "제품 소개",
            "같은 모델과 같은 과제로 만든 11개 페이지 중 마음에 드는 화면을 고릅니다. 10번 고르면 마지막에 남은 디자인의 스킬과 브라우저 검사 결과를 볼 수 있어요. 설치나 가입 없이 해볼 수 있습니다. 직접 만든 HTML 두 개를 비교 영상과 보고서로 만드는 CLI도 MIT 라이선스로 공개했습니다."
          ],
          [
            "메이커 글 제목",
            "인기 스킬 10개와 스킬 없는 화면 하나, 이름을 가리고 골라봤습니다"
          ],
          [
            "메이커 글 본문",
            "인기 디자인 스킬을 설치하기 전에, 내가 정말 그 결과물을 더 좋아하는지 궁금했습니다.\n\n그래서 InnoSquad에서 Skill Replay를 만들었습니다. 같은 모델로 출시 페이지를 열한 번 만들고, 열 번은 디자인 스킬의 SKILL.md를 하나씩 넣었습니다. 남은 한 번에는 스킬을 넣지 않았고요.\n\n이름은 일단 가렸습니다. 두 화면 중 오늘 출시하고 싶은 쪽을 고르면 다음 대결로 넘어갑니다. 마지막에는 어떤 스킬을 골랐는지, 재생 버튼은 어디에 있었는지, 영상은 재생됐는지 확인할 수 있어요.\n\n저희가 의외였던 부분은 가로 화면이었습니다. 짧은 화면에서는 11개 모두 재생 버튼이 일부 또는 전부 가려졌는데, 클릭 테스트는 전부 통과했어요.\n\n이번엔 출시 페이지 한 종류만 비교했습니다. 다음에는 가입 폼과 결제 화면 중 어느 쪽을 비교하면 실제 작업에 더 도움이 될까요?\n\nhttps://innosquadcorp.github.io/skill-replay/#2801345679a"
          ]
        ]
      }
    },
    {
      "id": "05",
      "slug": "reddit-sideproject",
      "site": "https://www.reddit.com/r/SideProject/",
      "link": "https://innosquadcorp.github.io/skill-replay/",
      "media": [
        "skill-replay.mp4"
      ],
      "en": {
        "title": "Reddit · r/SideProject",
        "label": "Discussion draft",
        "headline": "Should a failed check influence your pick?",
        "intro": "Ask developers and skill authors when they want to see browser results.",
        "note": "Check the current community rules and flair before sharing. Disclose AI use and your role. Use the demo or the link and avoid duplicate posts.",
        "parts": [
          [
            "Title",
            "I made a blind test for 10 AI design skills and slipped in a page with no skill. Should I show the test failures before you pick?"
          ],
          [
            "Body",
            "I built Skill Replay at InnoSquad. It’s a small open-source tool for comparing two static web pages.\n\nFor the demo I ran one landing-page brief through the same Codex model 11 times. Ten runs each got a different SKILL.md. One got no design skill. You pick between two screenshots at a time, then see what you chose and how the page behaved in a browser.\n\nIn a short landscape viewport, none of the 11 pages showed the entire watch button. But the browser could reach the video on every page after scrolling.\n\nRight now, you can pick a design you love and discover a missed check at the end. Would you want to see that warning before choosing, even if it changed your pick?\n\nNo signup. Picks stay in your tab.\n\nI used AI to help draft this post and generate the sample pages.\n\nhttps://innosquadcorp.github.io/skill-replay/"
          ]
        ]
      },
      "ko": {
        "title": "Reddit · r/SideProject",
        "label": "조건부 공개 초안",
        "headline": "취향과 기능을 한 점수로 합칠까?",
        "intro": "비교 도구 설계에서 아직 열려 있는 결정을 구체적으로 제시합니다. 스킬 제작자와 프런트엔드 개발자의 기준을 들을 수 있습니다.",
        "note": "본인 계정의 커뮤니티 참여 조건과 최신 공지를 확인한 뒤 사용합니다. 영어 12초 영상을 첨부하거나 본문 링크를 사용하세요. AI 프로젝트이므로 Not-AI 전용 글은 제외합니다. 다른 서브레딧에 그대로 재게시하지 마세요.",
        "parts": [
          [
            "제목",
            "디자인 스킬 10개와 스킬 없는 화면 하나로 블라인드 테스트를 만들었습니다. 선택 전에 검사 실패를 알려줘야 할까요?"
          ],
          [
            "본문",
            "InnoSquad에서 정적 웹 페이지 두 개를 비교하는 작은 오픈소스 도구 Skill Replay를 만들었습니다.\n\n같은 Codex 모델에 같은 과제를 11번 줬습니다. 10번은 서로 다른 SKILL.md를 넣고 한 번은 디자인 스킬을 뺐습니다. 두 화면 중 하나씩 고른 다음 어떤 스킬이었는지, 브라우저에서 어떻게 동작했는지 확인할 수 있습니다.\n\n짧은 가로 화면에서는 11개 모두 재생 버튼 전체가 보이지 않았습니다. 스크롤하니 모든 페이지에서 영상까지 이동할 수 있었습니다.\n\n지금은 마음에 드는 디자인을 고른 후에야 어떤 검사를 통과하지 못했는지 알 수 있습니다. 판단에 영향을 주더라도 미리 경고를 보고 싶으신가요?\n\n가입 없이 쓸 수 있고 선택은 현재 탭에만 남습니다.\n\n이 글 초안과 예시 페이지 제작에 AI를 사용했습니다.\n\nhttps://innosquadcorp.github.io/skill-replay/"
          ]
        ]
      }
    },
    {
      "id": "06",
      "slug": "dev",
      "site": "https://dev.to/new",
      "link": "https://github.com/InnoSquadCorp/skill-replay/tree/main/experiments/design-10",
      "media": [
        "frontend-design-landscape.png",
        "industrial-brutalist-ui-landscape.png"
      ],
      "en": {
        "title": "DEV Community",
        "label": "Technical article",
        "headline": "What should Playwright measure before it clicks?",
        "intro": "Give readers the check, its limits and a command they can run against the original pages.",
        "note": "Copy the title and Markdown separately. Match the opening disclosure and the editor’s AI setting to the actual contribution.",
        "parts": [
          [
            "Title",
            "Playwright clicked all 11 buttons. Not one fit on the first screen."
          ],
          [
            "Tags",
            "testing, webdev, javascript, ai"
          ],
          [
            "Body · Markdown",
            "*AI disclosure — AI drafted this article using our published code and browser measurements. Codex generated the eleven sample pages.*\n\nThe screen was 375 CSS pixels tall. The button started at 349 and ended at 397. Its center was at 373.\n\nThat left the center **two pixels inside** the viewport and the bottom **22 pixels outside** it. A center hit test passed. The click reached the video. The button was still cut off.\n\n![A blue watch button cut off at the bottom of a 667 by 375 viewport](https://raw.githubusercontent.com/InnoSquadCorp/skill-replay/main/docs/shots/frontend-design-landscape.png)\n\n## Why we measured before the click\n\nI built [Skill Replay](https://github.com/InnoSquadCorp/skill-replay) at InnoSquad to compare static pages produced by coding agents. I wanted to know whether visitors could find and use the main action on a launch page. For this brief, the primary action was watching a demo.\n\nI ran the same brief through GPT-6.2-Sol in Codex CLI with medium effort. Ten requests each included the text of one design skill’s SKILL.md. One had an empty skill field. No extra references, tools or helper scripts ran during generation. The first complete HTML response in each condition went into the test.\n\n[Playwright scrolls when an action needs it](https://playwright.dev/docs/input#scrolling). If you measure placement after clicking, you may be looking at a different screen from the one the visitor saw.\n\nOur runner saves a screenshot and measures the untouched page first. Here’s the geometry and hit test from [the measurement code](https://github.com/InnoSquadCorp/skill-replay/blob/a3ef5c02384b4df955bceb6d7005252104831835/experiments/design-10/measure.mjs), shortened to the watch link.\n\n```js\nconst watch = await page.locator('[data-testid=\"watch\"]').evaluate(item => {\n  const { left, right, top, bottom, width, height } =\n    item.getBoundingClientRect();\n  const center = document.elementFromPoint(left + width / 2, top + height / 2);\n  return {\n    top, bottom,\n    inside: !!(\n      width && height && left >= -1 && top >= -1 &&\n      right <= innerWidth + 1 && bottom <= innerHeight + 1 &&\n      item.checkVisibility({ opacityProperty: true, visibilityProperty: true })\n    ),\n    centerHit: !!(center && item.contains(center)),\n  };\n});\n```\n\nWe allowed one CSS pixel for rounding. Checking the center helps detect an overlay there. It cannot tell us whether every pixel is unobstructed. And we still click the link even if the geometry check fails, so the report can distinguish a hidden action from a broken one.\n\n## The same page, three viewports\n\n| Viewport | Whole button in view with a center hit | Demo link worked |\n| --- | ---: | ---: |\n| 1280 × 800 | 11/11 | 11/11 |\n| 390 × 844 | 11/11 | 11/11 |\n| 667 × 375 | 0/11 | 11/11 |\n\nAt the shortest height, two buttons were partly visible and nine began below the viewport. All eleven videos played. The landscape size was an extra diagnostic in desktop Chromium. These were viewport tests, not physical device rotations.\n\nI wouldn’t turn this into a skill leaderboard. There was one output per condition, and a skill that depends on its reference files may behave differently when fully installed. I’d use it to decide what to inspect before shipping.\n\n## Run the capture yourself\n\nThe repository includes the original HTML, video and poster. Use Node.js 22.12+ and a fresh output directory. Rechecking the existing pages uses no model calls.\n\n```sh\ngit clone https://github.com/InnoSquadCorp/skill-replay.git\ncd skill-replay\ngit checkout a3ef5c02384b4df955bceb6d7005252104831835\nnpm ci\nnpx playwright install --only-shell chromium\nnpm run measure -- out/viewport-check\n```\n\nOpen `out/viewport-check/evidence.json` and compare `screens.landscape.observed.watch` with `screens.landscape.checks.demo`. [The original measurements](https://innosquadcorp.github.io/skill-replay/evidence.json) are there if you want to compare browsers.\n\nTwo related reads are [Ender Yentar’s account of a test clicking a button users couldn’t reach](https://dev.to/enderyentar/our-test-clicked-a-button-our-users-couldnt-reach-2pkc) and [Daniel Sogl’s guide to evaluating skills against a baseline](https://dev.to/danielsogl/skills-without-evals-are-just-markdown-and-hope-3a71). The first covers a different scrolling bug. The second is useful for separating skill activation from output quality.\n\nIf you were reviewing a page like this, which action would you require to be visible before a test takes its first step?"
          ]
        ]
      },
      "ko": {
        "title": "DEV Community",
        "label": "기술 글",
        "headline": "Playwright가 클릭하기 전에 기록해야 하는 것",
        "intro": "검사 코드, 경곗값과 재현 명령을 공개합니다. 독자가 바로 자기 프로젝트에 가져다 쓸 내용을 중심에 둡니다.",
        "note": "제목과 본문을 따로 복사하세요. 편집기에서 실제 AI 기여 수준을 밝히고 첫 문단의 공개 문구도 그에 맞게 유지하세요.",
        "parts": [
          [
            "제목",
            "Playwright가 버튼 11개를 모두 눌렀지만 첫 화면에 온전히 보이는 버튼은 없었습니다"
          ],
          [
            "태그",
            "testing, webdev, javascript, ai"
          ],
          [
            "본문 · Markdown",
            "*AI 사용 안내 — 공개한 코드와 브라우저 측정값을 바탕으로 AI가 초안을 작성했습니다. 예시 페이지 11개는 Codex로 만들었습니다.*\n\n높이 375 CSS 픽셀인 화면에서 버튼은 y=349에서 시작해 397에서 끝났습니다. 중심은 373이었습니다.\n\n중심은 화면 끝에서 **2픽셀 안쪽**에 있었지만 버튼 아래쪽 **22픽셀은 잘렸습니다**. 중앙 클릭 검사에 통과했고 링크도 영상으로 이동했습니다.\n\n![667×375 화면 하단에서 잘린 파란색 영상 버튼](https://raw.githubusercontent.com/InnoSquadCorp/skill-replay/main/docs/shots/frontend-design-landscape.png)\n\n## 클릭 전에 좌표를 잰 이유\n\nInnoSquad에서 코딩 에이전트가 만든 정적 웹 페이지를 비교하려고 [Skill Replay](https://github.com/InnoSquadCorp/skill-replay)를 만들었습니다. 이번 출시 페이지에서 방문자가 가장 먼저 할 일은 데모 영상 보기였습니다.\n\nCodex CLI의 GPT-6.2-Sol에 같은 과제를 줬습니다. 추론 강도는 중간으로 정했고, 10번은 각기 다른 SKILL.md 본문을 넣고 한 번은 비웠습니다. 추가 참고 파일, 도구, 보조 스크립트는 쓰지 않았고 각 조건에서 처음 완성된 HTML을 검사했습니다.\n\n[Playwright는 클릭에 필요한 만큼 화면을 스크롤합니다.](https://playwright.dev/docs/input#scrolling) 클릭 후에 재면 처음 방문한 사람이 본 화면과 위치가 다를 수 있습니다.\n\n그래서 화면을 먼저 캡처하고 좌표를 잽니다. [측정 코드](https://github.com/InnoSquadCorp/skill-replay/blob/a3ef5c02384b4df955bceb6d7005252104831835/experiments/design-10/measure.mjs)에서 버튼 부분을 발췌했습니다.\n\n```js\nconst watch = await page.locator('[data-testid=\"watch\"]').evaluate(item => {\n  const { left, right, top, bottom, width, height } =\n    item.getBoundingClientRect();\n  const center = document.elementFromPoint(left + width / 2, top + height / 2);\n  return {\n    top, bottom,\n    inside: !!(\n      width && height && left >= -1 && top >= -1 &&\n      right <= innerWidth + 1 && bottom <= innerHeight + 1 &&\n      item.checkVisibility({ opacityProperty: true, visibilityProperty: true })\n    ),\n    centerHit: !!(center && item.contains(center)),\n  };\n});\n```\n\n반올림 오차는 CSS 픽셀 1개까지 허용했습니다. 중심을 가린 요소는 검사할 수 있지만 가장자리를 가린 요소는 놓칠 수 있습니다. 좌표 검사에 실패해도 링크를 눌러 실제 이동을 확인합니다.\n\n## 같은 페이지를 세 가지 크기로 확인한 결과\n\n| 화면 | 버튼 전체 노출과 중앙 클릭 가능 | 영상으로 이동 |\n| --- | ---: | ---: |\n| 1280 × 800 | 11/11 | 11/11 |\n| 390 × 844 | 11/11 | 11/11 |\n| 667 × 375 | 0/11 | 11/11 |\n\n가장 낮은 화면에서 버튼 2개는 일부만 보였고 9개는 화면 아래에서 시작했습니다. 영상 11개는 모두 재생됐습니다. 데스크톱 Chromium에서 화면 크기를 조정해 확인했고 실제 기기 회전은 시험하지 않았습니다.\n\n각 조건에서 한 번만 생성했습니다. 참고 파일에 의존하는 스킬은 전체를 설치하면 결과가 달라질 수 있습니다. 출시 전에 어떤 부분을 검사할지 정할 때 참고하세요.\n\n## 직접 재현하기\n\n원본 HTML, 영상과 포스터가 저장소에 있습니다. Node.js 22.12 이상과 새 출력 폴더를 준비하세요. 기존 페이지를 다시 측정할 때는 모델을 호출하지 않습니다.\n\n```sh\ngit clone https://github.com/InnoSquadCorp/skill-replay.git\ncd skill-replay\ngit checkout a3ef5c02384b4df955bceb6d7005252104831835\nnpm ci\nnpx playwright install --only-shell chromium\nnpm run measure -- out/viewport-check\n```\n\nout/viewport-check/evidence.json에서 screens.landscape.observed.watch와 screens.landscape.checks.demo를 비교합니다. [원래 측정값](https://innosquadcorp.github.io/skill-replay/evidence.json)도 확인할 수 있습니다.\n\n비슷한 사례로 [Ender Yentar의 스크롤 문제](https://dev.to/enderyentar/our-test-clicked-a-button-our-users-couldnt-reach-2pkc)와 [Daniel Sogl의 스킬 평가 방법](https://dev.to/danielsogl/skills-without-evals-are-just-markdown-and-hope-3a71)이 있습니다.\n\n여러분이라면 어떤 버튼을 테스트의 첫 동작 전에 확인하시겠어요?"
          ]
        ]
      }
    },
    {
      "id": "07",
      "slug": "product-hunt",
      "site": "https://www.producthunt.com/launch",
      "link": "https://innosquadcorp.github.io/skill-replay/",
      "media": [
        "skill-replay-mark.png",
        "ph-1-pick-{lang}.png",
        "ph-2-mobile-{lang}.png",
        "ph-3-result-{lang}.png",
        "skill-replay.mp4"
      ],
      "en": {
        "title": "Product Hunt",
        "label": "Launch form",
        "headline": "Make a choice, then check what worked",
        "intro": "Start with the blind test and let developers take the CLI back to their own projects.",
        "note": "Check for an existing listing. Use the logo and the three numbered screenshots in order. Check the live form for supported video links and tags.",
        "parts": [
          [
            "Name",
            "Skill Replay"
          ],
          [
            "Tagline",
            "Blind-test AI designs and replay what actually worked"
          ],
          [
            "Description",
            "Which page would you ship if the skill names were hidden? Pick between 11 pages made from one brief, including one made without a design skill. Reveal your pick and inspect the browser checks at three screen sizes. Bring two of your own static pages to the open-source CLI for a side-by-side video and a report."
          ],
          [
            "Maker comment",
            "I wanted to see if I could recognize a design skill by looking at the page it produced.\n\nSo I built Skill Replay at InnoSquad. I gave the same Codex model one launch-page brief, ten different SKILL.md files in separate runs, and one run with no skill. The page that wins is just your pick. We don’t collect votes.\n\nOne thing surprised me. All eleven watch links worked, but none of the buttons fit entirely on a short landscape screen. I kept that check separate so you could pick a design first and inspect what you missed afterward.\n\nYou can try it without signing in. If you build skills, the repo includes the original HTML and checks so you can reproduce the comparison.\n\nWhat would you put in the second round of experiments, a signup form or a pricing page?"
          ],
          [
            "Product URL",
            "https://innosquadcorp.github.io/skill-replay/"
          ],
          [
            "Open source URL",
            "https://github.com/InnoSquadCorp/skill-replay"
          ],
          [
            "Tag suggestions",
            "Developer Tools, Open Source, Design Tools"
          ]
        ]
      },
      "ko": {
        "title": "Product Hunt",
        "label": "출시 폼",
        "headline": "한 번의 클릭으로 비교하고, 결과를 직접 검증하기",
        "intro": "첫 화면을 시연으로 쓰고 상세 설명에서 오픈소스 CLI까지 연결합니다. 출시 당일 직접 답변할 수 있을 때만 진행합니다.",
        "note": "기존 제품 페이지를 먼저 확인합니다. 로고와 순서대로 정리한 화면 세 장을 사용하세요. 영상 링크와 태그는 실제 등록 화면에서 확인하세요.",
        "parts": [
          [
            "제품명",
            "Skill Replay"
          ],
          [
            "한 줄 소개",
            "AI 디자인을 이름 없이 고르고 실제 동작을 영상으로 확인하세요"
          ],
          [
            "설명",
            "스킬 이름을 가리면 어느 페이지를 출시하시겠어요? 하나의 과제로 만든 11개 페이지 중 하나에는 디자인 스킬을 쓰지 않았습니다. 마음에 드는 쪽을 고르고 세 가지 화면 크기에서 브라우저 검사 결과를 확인하세요. 오픈소스 CLI로 직접 만든 정적 페이지 두 개를 비교 영상과 보고서로 만들 수도 있습니다."
          ],
          [
            "제작자 댓글",
            "디자인 스킬이 만든 화면만 보고 어떤 스킬인지 알아볼 수 있을지 궁금했습니다.\n\n그래서 InnoSquad에서 Skill Replay를 만들었습니다. 같은 Codex 모델에 같은 출시 페이지 과제를 주고 서로 다른 SKILL.md를 하나씩 넣어 10번, 스킬 없이 한 번 실행했습니다. 여러분의 선택은 따로 수집하지 않습니다.\n\n의외의 결과도 있었습니다. 영상 링크 11개가 모두 작동했는데 짧은 가로 화면에서는 버튼 전체가 보이는 페이지가 하나도 없었습니다. 먼저 디자인을 고른 뒤 놓친 점을 확인할 수 있도록 검사를 분리했습니다.\n\n로그인 없이 실행할 수 있습니다. 스킬 제작자라면 저장소의 원본 HTML과 검사 코드로 다시 확인해 보세요.\n\n다음 실험으로 가입 폼과 요금제 페이지 중 어느 쪽이 좋을까요?"
          ],
          [
            "제품 링크",
            "https://innosquadcorp.github.io/skill-replay/"
          ],
          [
            "오픈소스 링크",
            "https://github.com/InnoSquadCorp/skill-replay"
          ],
          [
            "태그 후보",
            "Developer Tools, Open Source, Design Tools"
          ]
        ]
      }
    },
    {
      "id": "08",
      "slug": "console",
      "site": "https://console.dev/selection-criteria",
      "link": "https://github.com/InnoSquadCorp/skill-replay#replay-your-own-work",
      "media": [],
      "en": {
        "title": "Console.dev",
        "label": "Editor email",
        "headline": "A reproducible example for a developer newsletter",
        "intro": "Lead with a test the editor can run on two static pages.",
        "note": "Check the editorial guidelines, recipient and signature. The links are enough to run the example.",
        "parts": [
          [
            "Subject",
            "Tool suggestion — replay two static UIs and check what changed"
          ],
          [
            "Email",
            "Hi Console team,\n\nI built Skill Replay at InnoSquad for reviewing UI changes from coding agents. It’s an MIT-licensed CLI that turns two local HTML builds into a before/after video, an interactive comparison and a JSON report.\n\nA quick way to judge it is the CSV fixture. Both apps say “Report exported.” Only one writes the expected three rows. The replay checks the file independently.\n\nThe repository includes the fixture and a pair of real generated pages. Recording uses Node.js 22.12+, a browser and FFmpeg. Replaying existing pages needs no model credentials.\n\nRun the examples\nhttps://github.com/InnoSquadCorp/skill-replay#replay-your-own-work\n\nTry the blind design comparison in your browser\nhttps://innosquadcorp.github.io/skill-replay/\n\nThanks for taking a look,\nThe Skill Replay team at InnoSquad"
          ]
        ]
      },
      "ko": {
        "title": "Console.dev",
        "label": "편집자 제보 이메일",
        "headline": "팀이 다음 UI 리뷰에서 써볼 명령 하나",
        "intro": "블라인드 테스트보다 두 정적 페이지를 바로 비교할 수 있다는 점을 먼저 제시합니다. 한 번의 제보로 편집자가 직접 검증할 수 있어야 합니다.",
        "note": "편집부의 제보 안내를 확인하고 연락처와 서명을 직접 검토하세요. 첨부 파일 없이 예제와 코드 링크로 충분합니다.",
        "parts": [
          [
            "제목",
            "개발 도구 제안 — 정적 화면 두 개를 재생해 변경 사항 확인하기"
          ],
          [
            "본문",
            "Console 편집팀 안녕하세요.\n\n코딩 에이전트가 만든 UI 변경 사항을 검토하려고 InnoSquad에서 Skill Replay를 만들었습니다. 로컬 HTML 두 개를 전후 비교 영상, 대화형 비교 화면과 JSON 보고서로 만드는 MIT 라이선스 CLI입니다.\n\nCSV 예제로 빠르게 확인할 수 있습니다. 두 앱 모두 내보내기에 성공했다고 표시하지만 예상한 세 행을 파일에 기록하는 앱은 하나뿐입니다. 저장된 파일을 별도로 검사합니다.\n\n저장소에는 예제와 실제로 생성한 페이지 한 쌍이 있습니다. 녹화에는 Node.js 22.12 이상, 브라우저와 FFmpeg가 필요합니다. 기존 페이지를 다시 비교할 때는 모델 인증이 필요 없습니다.\n\n예제 실행 방법\nhttps://github.com/InnoSquadCorp/skill-replay#replay-your-own-work\n\n브라우저에서 블라인드 테스트 체험하기\nhttps://innosquadcorp.github.io/skill-replay/\n\n읽어주셔서 감사합니다.\nInnoSquad Skill Replay 팀"
          ]
        ]
      }
    },
    {
      "id": "09",
      "slug": "x-csv",
      "site": "https://x.com/compose/post",
      "link": "https://github.com/InnoSquadCorp/skill-replay#replay-your-own-work",
      "media": [
        "csv-demo.mp4"
      ],
      "en": {
        "title": "X · CSV demo",
        "label": "File verification",
        "headline": "Two success messages, one file",
        "intro": "Show what the CLI verifies using the purpose-built CSV example.",
        "note": "Attach the CSV clip to this follow-up. The main trailer shows a different task.",
        "parts": [
          [
            "Post",
            "Both apps say “Report exported.”\n\nOnly one actually downloaded the CSV.\n\nI built this test fixture for Skill Replay. Watch the click, then check the three rows it wrote.\n\nRun the same demo locally\nhttps://github.com/InnoSquadCorp/skill-replay#replay-your-own-work"
          ],
          [
            "Technical reply",
            "The expected rows come from a separate scenario file. The check parses the download, including escaped quotes and commas. The page’s success message never enters the check.\n\nHere’s the code.\nhttps://github.com/InnoSquadCorp/skill-replay/blob/main/src/capture.mjs"
          ]
        ]
      },
      "ko": {
        "title": "X · 후속 데모",
        "label": "파일 검증",
        "headline": "같은 성공 문구, 서로 다른 파일",
        "intro": "첫 글이 취향 투표로 끝났을 때 CLI 쓰임새를 보여줍니다. CSV 데모는 의도적으로 만든 예제임을 밝힙니다.",
        "note": "앞선 X 글과 다른 날에 12초 CSV MP4를 직접 첨부하세요. 첫 영상과 바꿔 쓰면 본문과 영상이 맞지 않습니다.",
        "parts": [
          [
            "게시물",
            "두 앱 모두 “Report exported”라고 표시합니다.\n\n실제로 CSV를 내려받은 앱은 하나뿐입니다.\n\nSkill Replay용으로 만든 테스트 예제입니다. 클릭한 뒤 파일에 저장된 세 행까지 확인해 보세요.\n\n로컬에서 같은 데모 실행하기\nhttps://github.com/InnoSquadCorp/skill-replay#replay-your-own-work"
          ],
          [
            "기술 답글",
            "예상한 행은 별도 시나리오 파일에 있습니다. 내려받은 파일에서 따옴표와 쉼표까지 해석해 검사합니다. 화면의 성공 문구는 판정에 쓰지 않습니다.\n\n검사 코드\nhttps://github.com/InnoSquadCorp/skill-replay/blob/main/src/capture.mjs"
          ]
        ]
      }
    },
    {
      "id": "10",
      "slug": "github",
      "site": "https://github.com/InnoSquadCorp/skill-replay",
      "link": "https://github.com/InnoSquadCorp/skill-replay",
      "media": [
        "hallmark-impeccable.mp4"
      ],
      "en": {
        "title": "GitHub · About",
        "label": "Repository profile",
        "headline": "What can a developer try in a minute?",
        "intro": "Describe the blind challenge and the CLI in one short introduction.",
        "note": "Choose relevant topics individually. The website link leads to the playable demo.",
        "parts": [
          [
            "Description",
            "Blind-test 10 AI design skills against a plain prompt. Replay two static pages side by side with browser checks, video and JSON evidence."
          ],
          [
            "Topics",
            "agent-skills, playwright, frontend-testing, design-tools, browser-automation, visual-testing, codex, developer-tools"
          ],
          [
            "Website",
            "https://innosquadcorp.github.io/skill-replay/"
          ]
        ]
      },
      "ko": {
        "title": "GitHub · About",
        "label": "저장소 첫인상",
        "headline": "저장소에 들어온 사람이 먼저 볼 한 줄",
        "intro": "테스트 결과와 CLI를 한 문장으로 설명하고 홈페이지에서 바로 체험할 수 있게 합니다. 검색용 주제는 프로젝트와 직접 관련된 것만 골랐습니다.",
        "note": "프로젝트를 설명하는 주제만 골라 개별 입력하세요. 홈페이지 링크는 체험판으로 연결됩니다.",
        "parts": [
          [
            "설명",
            "디자인 스킬 10개와 일반 프롬프트의 결과를 블라인드 테스트로 비교하세요. 정적 페이지 두 개를 나란히 재생하고 브라우저 검사, 영상, JSON으로 동작을 확인할 수 있습니다."
          ],
          [
            "저장소 주제",
            "agent-skills, playwright, frontend-testing, design-tools, browser-automation, visual-testing, codex, developer-tools"
          ],
          [
            "웹사이트",
            "https://innosquadcorp.github.io/skill-replay/"
          ]
        ]
      }
    }
  ]
};
