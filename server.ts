import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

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

// Helper endpoint for Copilot Chat
app.post("/api/copilot", async (req, res) => {
  try {
    const { message, history, language = "ko" } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: "Message is required." });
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

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      reply: response.text || "죄송합니다. 응답을 생성하지 못했습니다.",
    });
  } catch (error: any) {
    console.error("Error in Copilot API:", error);
    res.status(500).json({
      error: "Failed to generate reply from Gemini",
      details: error.message,
    });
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
