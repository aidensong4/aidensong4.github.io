import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Note: Gemini client is lazily initialized within the API endpoint below to prevent startup crashes in production when GEMINI_API_KEY is not defined.

// Mock reference database for FuturePath Copilot to answer with high contextual accuracy
const FUTUREPATH_CONTEXT = `
Here is the active database of FuturePath program opportunities and resources:
1. [Competition - Mathematics Olympiad]
- Title: 제40회 한국수학올림피아드 (KMO) 중등부/고등부 1차 시험 (40th Korean Mathematics Olympiad)
- Organizer: 대한수학회 (KMS)
- Description: 대한민국 최고의 권위와 전통을 자랑하는 대표적인 청소년 수학 올림피아드입니다. 창의적인 두뇌 유희와 국제대회(IMO) 국가대표 선발의 길을 엽니다.
- Deadline: 접수 마감 2026년 4월 07일 (접수 완료)
- URL: https://www.kmo.or.kr
- Tags: KMO, 수학올림피아드, 자연과학, 대한수학회

2. [Competition - Science & Engineering Fair]
- Title: 제23회 KSEF 대한민국과학기술경진대회 (Korea Science & Engineering Fair)
- Organizer: 한국과학기술지원단 (KSS)
- Description: 세계 최대 규모의 글로벌 청소년 연구 축제인 Regeneron ISEF 국가대표 한국 후보를 선발하는 공식 예선 경진 대회입니다.
- Deadline: 접수 마감 2026년 10월 30일
- URL: http://www.ksef.or.kr
- Tags: KSEF, 과학경진대회, ISEF국가대표, R&E논문

3. [Competition - Physics Olympiad]
- Title: 2026년도 한국물리올림피아드 (KPhO) 가을 통신교육 수강신청
- Organizer: 한국물리학회 (KPS)
- Description: 과학 및 물리적 원리를 마스터하고 창의성과 영재성을 평가하는 청소년 과학 경쟁의 장입니다. 1차 물리 통신교육 수강 후 평가로 연계됩니다.
- Deadline: 신청 마감 2026년 7월 13일
- URL: https://newkpho.kps.or.kr/
- Tags: KPhO, 물리올림피아드, 한국물리학회, 영재교육

4. [Competition - Space Science]
- Title: 제3회 보령 Humans In Space (HIS) Youth 청소년 우주과학 경진대회
- Organizer: 보령 (BORYUNG)
- Description: 우주 환경에서의 인간 헬스케어 및 항공우주과학 탐색 과제를 제안하는 우주 의생명 진학의 관문입니다.
- Deadline: 참가 신청 마감 2026년 6월 08일
- URL: https://www.boryung.co.kr/
- Tags: HumansInSpace, 우주과학, 보령, 생명과학, HIS_Youth

5. [Competition - Astronomy Olympiad]
- Title: 2026년도 제24회 한국천문올림피아드 (KAO) 1차 선발 전형
- Organizer: 한국천문학회 (KAS) 한국천문올림피아드위원회
- Description: 천문학 및 천체물리학 이론과 관측 탐험에 대한 대한민국 최정상 청소년 천체과학 경시입니다.
- Deadline: 신청 마감 2026년 5월 25일 (접수 완료)
- URL: http://www.kao.or.kr/
- Tags: KAO, 천문올림피아드, 천체물리, 한국천문학회

6. [Competition - Informatics Olympiad]
- Title: 제43회 한국정보올림피아드 (KOI) 비버챌린지 및 2차 전국 대회
- Organizer: 한국정보과학회 (KIISE)
- Description: 이산수학, 알고리즘, 자료구조를 테스트하고 컴퓨터 과학의 핵심 논리를 개발하는 올림피아드입니다.
- Deadline: 접수 마감 2026년 6월 16일
- URL: https://koi.or.kr/
- Tags: KOI, 정보올림피아드, 코딩대회, 알고리즘, 백준

7. [Competition - AI Olympiad]
- Title: 2026 대한민국 청소년 인공지능 올림피아드 (KAIO) 본선
- Organizer: 한국정보과학진흥협회 & AI 유관 교육 연합
- Description: 실무 컴파일 및 인공지능 예측 모형 개발, 데이터 전처리를 다루는 파이썬 데이터 과학 대회입니다.
- Deadline: 접수 마감 2026년 9월 18일
- URL: http://k-ai.or.kr/
- Tags: KAIO, 인공지능올림피아드, 머신러닝, 파이썬코딩

8. [Competition - Earth Science Olympiad]
- Title: 제22회 한국지구과학올림피아드 (KESO) 전국 1차 평가
- Organizer: 한국지구과학회 & 한국지구과학올림피아드위원회
- Description: 기상, 해양, 지질, 우주에 이르는 폭넓은 지구과학 원리를 겨루는 대표 시험입니다.
- Deadline: 신청 마감 2026년 4월 24일 (접수 완료)
- URL: http://www.keso.or.kr/
- Tags: KESO, 지구과학올림피아드, 지질학, 해양관측, 기상과학

9. [Competition - Chemistry Olympiad]
- Title: 2026년도 한국화학올림피아드 (KChO) 고등부 여름학교 전형
- Organizer: 대한화학회 (KCS) 화학올림피아드위원회
- Description: 심도 높은 정량 및 입체 유기물 연구 분석 능력을 검토하는 대한민국 공신력 최고의 화학 대회이자 여름학교 입교 전형입니다.
- Deadline: 신청 마감 2026년 5월 19일 (접수 완료)
- URL: https://chem-olympiad.kcsnet.or.kr/
- Tags: KChO, 화학올림피아드, 대한화학회

10. [Competition - Startup Youth Challenge]
- Title: 2026 대한민국 청소년 창업경진대회 (K-Startup 청소년 비즈쿨 페스티벌)
- Organizer: 중소벤처기업부 & 창업진흥원 & 교육부
- Description: 정부가 공식 시상하는 청소년 벤처 모델 피칭 및 모바일 솔루션 아이템 창업 코스입니다.
- Deadline: 접수 마감 2026년 6월 15일
- URL: https://www.k-startup.go.kr
- Tags: K스타트업, 비즈쿨, 창업경진대회, 중소벤처기업부

11. [Competition - FIRST LEGO League]
- Title: 2026 FIRST LEGO League 코리아 (FLL Korea) 로봇 및 리서치 전형
- Organizer: FIRST KOREA 재단 & 창의공학진흥단
- Description: 레고 Spike Prime 자율 주행 프로그래밍 미션과 엔지니어링 문제 해결 리서치 포럼이 융합된 글로벌 리더십 리그입니다.
- Deadline: 참가 신청 마감 2026년 12월 15일
- URL: https://www.fllkorea.org/
- Tags: FLL코리아, 레고로봇, 스파이크프라임, 로봇코딩

12. [Competition - Robofest]
- Title: 2026 로보페스트 코리아 (Robofest Korea) 청소년 자율 로봇 경진대회
- Organizer: 로보페스트 한국대표부 & 대한로봇교육협회
- Description: 센서 회로 조작, 장애물 회피, 모바일 하위 하드웨어 자율 조정을 겨루는 대회입니다.
- Deadline: 접수 마감: 2026년 10월 02일
- URL: http://robofest.or.kr/
- Tags: 로보페스트, 로봇경진대회, 자율주행, 임베디드

13. [Competition - Youth IT Contest]
- Title: 제25회 전국 청소년 IT 올림피아드 및 실무 전산 경시대회
- Organizer: 한국IT평가인증원 & 한국디지털교육학회
- Description: 알고리즘 해결, 데이터베이스, 기본 네트워크 및 보안 시스템 실력을 겨루는 종합 전산 경시 정보 대결입니다.
- Deadline: 신청 마감: 2026년 9월 11일
- URL: https://futurepath.kr/it-olympiad
- Tags: IT경시대회, IT올림피아드, 정보보안, 알고리즘

14. [Competition - TECA Hackathon]
- Title: 청소년 테크/공학 솔루션 해커톤 아카이브 (TECA 주관)
- Organizer: TECA 청소년 공학 연합 학회
- Description: 청소년들이 팀을 빌딩하여 48시간 내에 웹 프로토타입 앱과 솔루션 비즈니스 기획을 연동 개발하는 모의 해커톤 공간입니다.
- Deadline: 실시간 업데이트 진행 중
- URL: https://page.teca-official.co.kr/hackathon
- Tags: TECA, 해커톤대회, 청소년해커톤, 밤샘코딩

15. [Competition - Space Challenge]
- Title: 2026 대한민국 공군 스페이스 챌린지 (Space Challenge) 본선 리그
- Organizer: 대한민국 공군 (ROKAF)
- Description: 모형 항공기 설계 비행 및 드론 자동 제어 자율 미션을 처리하는 대한민국 최고 역사의 공군 주관 과학 대회입니다.
- Deadline: 접수 마감: 2026년 4월 30일
- URL: https://www.spacechallenge.mil.kr/
- Tags: 스페이스챌린지, 공군스페이스, 드론코딩, 모형항공기

16. [Competition - Students Invention]
- Title: 제47회 전국학생과학발명품경진대회 최종 본선
- Organizer: 과학기술정보통신부 & 국립중앙과학관
- Description: 실생활 발명 아이디어를 구체적인 물리 장치나 시스템으로 구현 및 연계하여 발표하는 정부 공식 공신력 경진대회입니다.
- Deadline: 출품 마감: 2026년 5월 12일
- URL: https://www.science.go.kr
- Tags: 전국학생과학발명품, 국립중앙과학관, 발명특허대회

17. [Competition - Math & Sci Creativity IMSCC]
- Title: 2026 제18회 국제수리과학창의대회 (IMSCC) 대륙별 통합선발
- Organizer: 국제수리과학창의학회 & 4D프레임 교육 기획단
- Description: 3D 수리과학 창의 교구 및 모형 동력 설계 기어박스들을 실시간 조절하여 문제를 주도적으로 완수하는 현장 글로벌대회입니다.
- Deadline: 등록 마감: 2026년 9월 04일
- URL: http://www.imscc.co.kr/
- Tags: IMSCC, 기계공학설계, 4D프레임교구, 수학창의성

18. [Competition - CPS Computational Logic]
- Title: 2026 전국 창의문제 해결능력 경진대회 (CPS) 본전형
- Organizer: 전국창의공학협회 & 브레인컨설팅 교육개발부
- Description: 컴퓨팅 사고(Computational Thinking)의 핵심 개념인 분할, 패턴 인식, 추상화, 알고리즘 설계를 복합 논리 퍼즐과 전산 수학적 모델을 통해 주도적으로 겨루어 창의 해결 역량을 공인 평가합니다.
- Deadline: 신청 마감: 2026년 8월 14일
- URL: https://www.cps.or.kr/
- Tags: 창의문제_CPS, 컴퓨팅사고력, 논리수리퍼즐

19. [Competition - Middle Chemistry KMChC]
- Title: 2026년도 제22회 한국중학생화학대회 (KMChC) 공식 본평가
- Organizer: 대한화학회 (KCS) 올림피아드위원회
- Description: 기초 무기화학, 고퀄리티 물성 해석 등 탄탄한 우수 화학 영재 인재들을 가리는 중등 화학 최고의 위원회 경시입니다.
- Deadline: 접수 마감: 2026년 7월 01일
- URL: https://chem-olympiad.kcsnet.or.kr/kmchc
- Tags: 중학생화학대회, KMChC, 대한화학회공식, 영재학교준비

20. [Competition - Physics Tournament TPL]
- Title: 2026년도 전국 청소년 물리대회 (TPL - Physics Tournament)
- Organizer: 한국물리학회 (KPS) 물리대회 위원회
- Description: 대학 일반 물리학 수준의 심도 깊은 물리학적 난제들을 분석논증하고 해결하는 최우수 고등학교 물리 리그입니다.
- Deadline: 접수 마감: 2026년 8월 10일
- URL: https://newkpho.kps.or.kr/
- Tags: TPL, 물리대회, 한국물리학회공인, 심화물리해석

21. [Competition - Startup Idea Competition]
- Title: 한국 미래 기술 인재 스타트업 아이디어 경진대회
- Organizer: 서울 창조경제 혁신 센터
- Description: AI, 로봇, 웹 플랫폼 기술을 기반으로 혁신적 비즈니스 아이디어를 모델링하는 청소년 창업 리그입니다.
- Deadline: 접수 마감: 2026년 7월 05일
- URL: https://ccei.creativekorea.or.kr
- Tags: 스타트업, 아이디어, 특허지원, 비즈니스

22. [Reviews / Success Stories]
- Kakao Internship Review: 비전공자 고교생이 카카오 방학 코딩인턴십 서류 합격부터 발표까지의 리얼 후기 (Tags: 인턴합격, 코딩테스트, 고교생인턴, 카카오)
- Web Contest First Prize Review: 전국 웹 대장정 공모전 최우수상 수상 기획서 분석 및 팁 대공개 (Tags: 최우수상, 피그마, 프레젠테이션, 웹공모전)
`;

// Helper functions to generate realistic, high-quality answers when GEMINI_API_KEY is not defined or fails in production/published mode
function generateFallbackResponse(message: string, language: string): string {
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

// Helper endpoint for Copilot Chat
app.post("/api/copilot", async (req, res) => {
  try {
    const { message, history, language = "ko" } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    // Check if key is available. If missing, fall back directly and prevent throwing
    if (!process.env.GEMINI_API_KEY) {
      console.log("[FuturePath Server] GEMINI_API_KEY is not defined. Using high-fidelity fallback reasoning response.");
      const advice = generateFallbackResponse(message, language);
      return res.json({ reply: advice });
    }

    const systemInstruction = `
You are the "FuturePath Career Copilot for Teens" (퓨처패스 웹 캐드/커리어 코파일럿), a specialized AI mentor designed to help teenagers, middle school, and high school students navigate internships, competitions, career planning, and coding.

Your tone should be highly encouraging, empathetic, friendly, and structured. Use bullet points and clear formatting. Keep the language humble and clear.
Provide advice in the requested language (Default is Korean: "${language}").

Our Platform Info:
- Name: FuturePath (퓨처패스)
- Purpose: High-quality youth internship search, active competition archive, and successful alumni review platform.

Context DB of our current active opportunities:
${FUTUREPATH_CONTEXT}

When users ask about internships, hackathons, or web competitions:
1. Proactively highlight relevant opportunities from our list. Use markdown links with their exact title (e.g. [퓨처패스 주니어 인턴십](https://futurepath.kr/internship)).
2. Offer tailored preparation tips (e.g., building a portfolio, coding tools, design/development skills like HTML, Tailwind CSS, React, and Figma).
3. If they ask about general internship/career advice outside our list, offer encouraging, realistic options suitable for teenagers.

Make sure to inspire students to dream big and build tangible projects! Keep responses concise and scannable.
`;

    // Process chat using generateContent with system instruction
    const contents = [];
    
    // Add history if present
    if (history && Array.isArray(history)) {
      history.forEach((chatItem: { role: string; content: string }) => {
        contents.push({
          role: chatItem.role === "user" ? "user" : "model",
          parts: [{ text: chatItem.content }],
        });
      });
    }
    
    // Add current user prompt
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    let replyText = "";
    try {
      // Lazy initialization of standard client
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      replyText = response.text || "";
    } catch (apiError: any) {
      console.error("[FuturePath Server] Live generation failed. Falling back gracefully to offline DB model:", apiError);
      replyText = generateFallbackResponse(message, language);
    }

    res.json({
      reply: replyText || (language === "ko" ? "죄송합니다. 응답을 생성하지 못했습니다." : "Sorry, I could not generate a response."),
    });
  } catch (error: any) {
    console.error("General error in Copilot handler:", error);
    // Never send 500 error, instead always send a fallback text inside 200 OK
    const language = req.body?.language || "ko";
    const advice = generateFallbackResponse(req.body?.message || "", language);
    res.json({ reply: advice });
  }
});

// Vite middleware setup for Development and Static Serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FuturePath Server] Live on http://localhost:${PORT}`);
  });
}

startServer();
