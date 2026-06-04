/**
 * Smart client-side fallback response generator for FuturePath Career Copilot.
 * This ensures that when the application is hosted statically (e.g., on Netlify),
 * any questions about academic programs, olimpiads, design, coding, or internships
 * receive realistic, high-fidelity answers immediately.
 */
export function generateFallbackResponse(message: string, language: string): string {
  const query = message.toLowerCase().trim();
  const isKo = language === "ko" || /[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/.test(message);

  if (isKo) {
    if (query.includes("인턴") || query.includes("intern") || query.includes("일") || query.includes("경험") || query.includes("카카오")) {
      return `FuturePath의 청소년 맞춤형 **인턴십 아카이브 및 팁**을 추천해 드립니다! 💼

현재 많은 청소년들이 대외활동의 일환으로 기업 체험 및 주니어 인턴십 기회를 탐색하고 있습니다. 저희 플랫폼에서는 검증된 주니어 인턴십 기회들을 한눈에 편리하게 정렬하여 필터링해 드리고 있습니다.

인턴십 준비 시 필요한 **성공 비결**:
• **나만의 강점 포트폴리오 구축**: 진행했던 작은 토이 프로젝트나 디자인 시안을 [Figma](https://www.figma.com/)나 블로그에 체계적으로 아카이브 하시는 것이 매우 유리합니다!
• **자기소개 기술**: 거창한 프로젝트가 아니더라도 '문제 해결 경험'을 논리적인 구조(STAR 기법)로 작성해 보세요.
• **실제 현직자 선배들의 후기 학습**: 카카오 고교 인턴십 등 다양한 **합격 후기(Review)** 피드를 상단 메인 탭에서 실시간으로 필터링해 볼 수 있으니 꼭 확인하세요!

더 깊은 탐색이나 전담 조언이 필요하시면 언제든 추가로 이야기해 주세요! ✨`;
    }

    if (query.includes("수학") || query.includes("올림피아드") || query.includes("kmo") || query.includes("math")) {
      return `대한민국 청소년 수학 분야 최고 권위의 **한국수학올림피아드 (KMO)** 및 관련 선발 전형 안내입니다! 🏆

수학 관련 대표 공모전/대회 데이터:
• **제40회 한국수학올림피아드 (KMO) 1차 시험**
  - **주최**: 대한수학회 (KMS)
  - **상세**: 국제수학올림피아드(IMO) 한국 대표 후보를 발굴하는 권위 있는 수학의 정점입니다.
  - **공식 사이트**: [대한수학회 KMO 홈페이지](https://www.kmo.or.kr)
• **국제수리과학창의대회 (IMSCC)**
  - **주최**: 국제수리과학창의학회
  - **상세**: 현장에서 기계공학설계 교구를 결합하여 융합 수리 창의력을 발휘하는 현장형 대회입니다.
  - **공식 사이트**: [IMSCC 홈페이지](http://www.imscc.co.kr/)

**수학/자연과학 계열 포트폴리오 준비 팁:**
1. 기출문제를 반복 분석하여 고난도 창의 문제를 작도해 보는 연구 노트를 쓰세요!
2. 기출 아카이브와 함께 선배들의 성공 수기를 적극적으로 참고하시는 것을 추천합니다. ✨`;
    }

    if (query.includes("과학") || query.includes("ksef") || query.includes("science") || query.includes("지구") || query.includes("물리") || query.includes("화학") || query.includes("우주") || query.includes("보령") || query.includes("생명")) {
      return `자연과학 및 공학 계열 청소년들을 위한 최고의 **과학 경진대회/올림피아드 정보**입니다! 🔬

추천 과학 탐구 공모 대회의 모든 것:
• **제23회 KSEF 대한민국과학기술경진대회 (Korea Science & Engineering Fair)**
  - **주최/공식**: [한국과학기술지원단 (KSS)](http://www.ksef.or.kr)
  - **특징**: 세계 최정상의 과학 축제인 **Regeneron ISEF** 국가대표를 선봉에서 평가하는 공식 관문입니다!
• **한국물리올림피아드 (KPhO)**
  - **정보**: 물리적 창의력 마스터와 섭렵 평가를 공인 인증하는 리그입니다. [KPhO 홈페이지](https://newkpho.kps.or.kr/)
• **보령 Humans In Space (HIS) Youth**
  - **정보**: 미래 우주 의생명 진학의 신흥 등용문 역할을 하는 국내 최고의 청소년 우주 교육 공모전입니다. [보령 홈페이지](https://www.boryung.co.kr/)

**과학 R&E 탐구 포트폴리오 작성법:**
- 사소한 현상도 논문의 형태로 '서론 - 가설 설정 - 실험 - 결론 도출 - 참고문헌' 프로세스를 연습해 기록하는 것이 서류 심상에서 압도적인 가산점을 줍니다! ✨`;
    }

    if (query.includes("정보") || query.includes("koi") || query.includes("it") || query.includes("코딩") || query.includes("개발") || query.includes("컴퓨터") || query.includes("인공지능") || query.includes("ai")) {
      return `IT, 컴퓨터 과학, 소프트웨어 개발 및 코딩에 열정을 불태우는 청소년을 위한 **정보 올림피아드 및 코딩 대회** 목록입니다! 💻

핵심적인 대회 및 활동 정보:
• **제43회 한국정보올림피아드 (KOI)**
  - **주최**: 한국정보과학회
  - **내용**: 알고리즘과 컴퓨터적 사고력 역량을 세계 기준에서 평가하여 한국 최정상 개발 영재를 세우는 대회입니다. [KOI 공식 홈페이지](https://koi.or.kr/)
• **대한민국 청소년 인공지능 올림피아드 (KAIO)**
  - **내용**: 파이썬 데이터 과학 및 예측 모델 전처리를 활용하는 대표적인 AI 경진대회입니다. [KAIO 홈페이지](http://k-ai.or.kr/)
• **전국 청소년 IT 올림피아드 및 실무 전산 경시**
  - **내용**: 데이터베이스, 보안, 프로그래밍 종합 역량을 검토하며 실력을 키울 수 있는 경시입니다.

**💻 포트폴리오 빌딩 특급 조언:**
- GitHub 잔디 심기나 블로그 기술 노트를 차근차근 기록하세요! 
- 단순 코딩보다 '사회의 구체적 불편함을 소프트웨어(HTML/Tailwind/React 등)로 해결한 경향'을 기술하는 기획서가 공모전 입상에 기여합니다. ✨`;
    }

    if (query.includes("창업") || query.includes("비즈") || query.includes("startup") || query.includes("기획") || query.includes("아이디어")) {
      return `청소년 혁신 세대를 주도하는 **창업 공모전 & 비즈니스 스타트업 페스티벌** 안내입니다! 🚀

대표 정보 및 기회:
• **대한민국 청소년 창업경진대회 (K-Startup 청소년 비즈쿨 페스티벌)**
  - **주최**: 중소벤처기업부, 교육부, 창업진흥원
  - **기회**: 정부가 수여하는 청소년 벤처 공식 리그로 비즈니스 기획 및 투자 피칭력을 종합 조명합니다. [K-Startup 홈페이지](https://www.k-startup.go.kr)
• **서울창조경제혁신센터 한국 미래 기술 스타트업 경진대회**
  - **특징**: AI, IoT 등 첨단 기술을 사업성에 융합하는 데 등용되는 리그입니다.

**💡 심사위원이 사랑하는 사업계획서 팁:**
1. **문제 정의 (Pain Point)**가 기획의 70%입니다. 고등학생 또는 청소년 관점에서 피부로 느낀 일상의 불편함을 예리하게 지적하십시오.
2. 해결책에 Figma 혹은 웹 페이지 프로토타입 시안을 포함하면 입상 확률이 극대화됩니다! ✨`;
    }

    if (query.includes("피그마") || query.includes("figma") || query.includes("포트폴리오") || query.includes("디자인") || query.includes("art")) {
      return `청소년들이 기획과 개발 역량을 증명하기에 가장 완벽한 시각적 무기, **Figma 및 포트폴리오 준비 가이드**입니다! 🎨

성공적인 포트폴리오 포인트를 짚어 드릴게요:
• **와이어프레임 설계 경험**: 아이디어를 곧바로 코드 작성하지 않고 [Figma](https://www.figma.com/)를 통해 와이어프레임과 사용자 플로우를 먼저 그리는 기획 단계 기록이 아주 중요합니다!
• **도전의 자서전화**: 성과만을 적기보다, 구현 중 부딪혔던 '버그 리포트' 및 '수정 과정'을 주도적으로 블로그에 서술해 보세요.
• **전공 융합**: 내 공학적 역량과 학문 카테고리를 연계한 구체적 웹사이트 기획(예: 생물 탐구 기록 시각화 대시보드)을 보여주는 것이 가치를 드높입니다.

FuturePath 아카이브 메인 페이지에서는 관련 우수 기획서 분석 리포트도 확인하실 수 있습니다! 😊`;
    }

    // Default general Korean help
    return `FuturePath AI 커리어 코파일럿에 오신 것을 환영합니다! 🤝

FuturePath는 대한민국 최초이자 최고의 청소년 학업·대외활동 오프라인 아카이브 전문 공간입니다.

궁금하신 대회, 인턴십, 진학 포트폴리오 팁에 맞서 무엇이든 질문하실 수 있습니다!
• **"추천 대회 목록 알려줘"**
• **"코딩올림피아드 KOI 준비하려면?"**
• **"자연과학 KSEF 지원 팁"**

*(안내: 현재 안정적인 고성능 오프라인 스마트 어시스트 필터링 모드가 구동 중입니다.)* ✨`;
  } else {
    // English Fallback
    if (query.includes("intern") || query.includes("work") || query.includes("job") || query.includes("experience")) {
      return `Welcome to **FuturePath Academic & Internship Advisory**! 💼

Our platform lists Korea's premier options for young researchers and tech-fluent teens.

**Key Career Success Checklist**:
• **Portfolio Creation**: Highlight small projects or prototypes in web design/coding using platforms like GitHub or [Figma](https://www.figma.com/).
• **STAR Method Resume**: Structure your volunteer work and team activities by stating the Situation, Task, Action, and specific Result.
• **Real Peer Reviews**: Be sure to view the "Review" category in the top navigation panel of FuturePath to inspect verified success placement reports.

Let me know if you want detailed suggestions on custom development tools! ✨`;
    }

    if (query.includes("contest") || query.includes("competition") || query.includes("olympiad") || query.includes("math") || query.includes("science") || query.includes("coding")) {
      return `Here are some of the premier youth competitions featured on FuturePath: 🏆

• **KMO (Korean Mathematics Olympiad)**
  - Elite academic competition pointing path to the International Mathematical Olympiad (IMO). [Official Site](https://www.kmo.or.kr)
• **KSEF (Korea Science & Engineering Fair)**
  - Core preliminary channel for Regeneron ISEF, welcoming student researchers worldwide. [KSEF Site](http://www.ksef.or.kr)
• **KOI (Korean Olympiad in Informatics)**
  - National algorithms and computation championship. [KOI Site](https://koi.or.kr/)

**Pro Tip**: Focus on detailing your research questions and exact quantitative results in your project logbook to gain extra review points. ✨`;
    }

    return `Hello! How can I help you navigate your academic journey today? 🤝

You can ask about:
• **"Show me active internship listings"**
• **"Provide prep tips for KSEF or KOI"**
• **"How do I start building a development portfolio?"**

*(Note: High-speed local secure backup active. Register a GEMINI_API_KEY to experience unlimited deep AI reasoning.)*`;
  }
}
