import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Calendar, HeartHandshake
} from 'lucide-react';

interface SubPagesProps {
  lang: 'ko' | 'en';
  config: any;
  posts: any[];
}

export const AboutUsView: React.FC<SubPagesProps> = ({ lang }) => {
  const t = {
    ko: {
      mission: '우리의 사명',
      missionDesc: 'FuturePath는 청소년이 스스로 주도하고 만들어가는 최초의 전세계적 학술·대외활동 네트워크입니다. 우리는 공인된 성장 기회, 실무 인턴십, 그리고 선배들의 생생한 합격 수기를 가감 없이 공유하여, 모든 주도적인 청소년들이 교육 격차와 지리적 경제적 한계를 넘어 꿈을 디자인할 수 있도록 연결합니다.',
      vision: '우리의 비전',
      visionDesc: '장벽 없는 성장 생태계를 통해, 차세대 글로벌 청년 리더들이 고등학교 시절부터 서로를 이끌어주고 함께 협력하여 미래 세대를 변화시키는 연대를 구축합니다.',
      values: '핵심 가치',
      value1: '정직한 정보 교류',
      value1Desc: '성공 수기뿐만 아니라 도전 과정과 시행착오를 함께 투명하게 피드백합니다.',
      value2: '학생 중심 연대',
      value2Desc: '어떤 외부 기관의 상업적 압력 없이, 청소년의 관점에서 실질적으로 필요한 콘텐츠만을 엄선합니다.',
      value3: '기회의 평등',
      value3Desc: '정보 소외 지역에 거주하는 우수한 학생들에게도 평등한 학술 채널을 개방합니다.',
    },
    en: {
      mission: 'Our Mission',
      missionDesc: 'FuturePath is the first global academic and extracurricular network conceived, led, and organized entirely by teen students. By detailing verified high-value opportunities, corporate camps, Olympiads, and peer portfolios, we facilitate premium self-discovery paths for proactive youth worldwide, regardless of regional or financial limits.',
      vision: 'Our Vision',
      visionDesc: 'To build a barrier-free student ecosystem where the next generation of global change-makers can mentor each other and cooperatively influence future societies.',
      values: 'Core Values',
      value1: 'Transparent Mentorship',
      value1Desc: 'We share verified admission pathways alongside critical trials and real feedback.',
      value2: 'Student Self-Governance',
      value2Desc: 'Independent from commercial pressures, we curate only authentic high-school-relevant tools.',
      value3: 'Global Access Equality',
      value3Desc: 'Expanding advanced academic channels to passionate scholars across remote communities.',
    }
  };

  const currentT = t[lang];

  return (
    <div className="space-y-12 animate-in fade-in duration-350 text-left max-w-5xl mx-auto py-4">
      {/* Editorial Header */}
      <div className="border-[#6B21A8]/10 bg-gradient-to-br from-purple-50/40 via-[#FAF8F5] to-orange-50/20 p-8 md:p-12 rounded-3xl border text-center space-y-4">
        <span className="font-extrabold text-[11px] text-[#6B21A8] uppercase tracking-widest bg-purple-50 px-3 py-1 rounded-full border border-purple-100 inline-block font-mono">
          ESTABLISHED 2024
        </span>
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
          {lang === 'ko' ? '청소년을 청소년이 돕다' : 'By the Teens, For the Teens'}
        </h1>
        <p className="text-sm md:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {lang === 'ko' 
            ? '정직한 가이드라인과 끈끈한 네트워크를 제공하여 청소년 스스로 자신의 여정을 밝히도록 지원합니다.' 
            : 'Unlocking standard paths to empower high school scholars through verified student-centric datasets.'}
        </p>
      </div>

      {/* Core Mission & Vision */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#EBE6DD] rounded-2xl p-6 md:p-8 space-y-3 shadow-3xs relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-[#6B21A8] border border-purple-100">
            <Sparkles size={20} />
          </div>
          <h2 className="text-lg font-black text-slate-950 font-sans">{currentT.mission}</h2>
          <p className="text-xs text-slate-600 leading-relaxed font-semibold">{currentT.missionDesc}</p>
        </div>

        <div className="bg-white border border-[#EBE6DD] rounded-2xl p-6 md:p-8 space-y-3 shadow-3xs relative overflow-hidden">
          <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600 border border-orange-100">
            <HeartHandshake size={20} />
          </div>
          <h2 className="text-lg font-black text-slate-950 font-sans">{currentT.vision}</h2>
          <p className="text-xs text-slate-600 leading-relaxed font-semibold">{currentT.visionDesc}</p>
        </div>
      </div>

      {/* Core Values */}
      <div className="bg-white border border-[#EBE6DD] rounded-2xl p-8 space-y-6 shadow-3xs">
        <div className="text-center space-y-1">
          <span className="text-[10px] font-black tracking-widest text-[#6B21A8] block uppercase">OUR PILLARS</span>
          <h3 className="text-xl font-black text-slate-950">{currentT.values}</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          <div className="space-y-2 border-r border-[#EBE6DD]/70 pr-4 last:border-0 last:pr-0">
            <div className="text-[#6B21A8] font-bold text-xs flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-[#6B21A8]" />
              <span>{currentT.value1}</span>
            </div>
            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
              {currentT.value1Desc}
            </p>
          </div>

          <div className="space-y-2 border-r border-[#EBE6DD]/70 pr-4 last:border-0 last:pr-0">
            <div className="text-orange-650 font-bold text-xs flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-orange-505" />
              <span>{currentT.value2}</span>
            </div>
            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
              {currentT.value2Desc}
            </p>
          </div>

          <div className="space-y-2">
            <div className="text-slate-800 font-bold text-xs flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-slate-800" />
              <span>{currentT.value3}</span>
            </div>
            <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
              {currentT.value3Desc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const NewsView: React.FC<SubPagesProps> = ({ lang }) => {
  const [selectedNewsId, setSelectedNewsId] = useState<number | null>(null);

  const newsItems = [
    {
      id: 1,
      tag_ko: '운영위원회',
      tag_en: 'Board',
      title_ko: 'FuturePath 2026년 하반기 글로벌 운영진 선발 공고',
      title_en: 'Global Executive Board Cohort 5 Applications Now Active',
      date: '2026. 06. 10',
      summary_ko: '글로벌 리더십을 발휘하여 차세대 아카이브 네트워크를 개척할 청소년을 선발합니다.',
      summary_en: 'Join our team of young editors and program curations leaders expanding teen-to-teen academic equality.',
      content_ko: '안녕하세요, FuturePath 운영위원회입니다.\n\n우리 학생연합은 독립적으로 정직한 정보 기틀을 구축하며 전세계 5,000명의 회원들과 성장하고 있습니다. 2026년 하반기를 리드할 신규 위원을 아래와 같이 전형하오니 적극적인 지원 바랍니다.\n\n■ 선발 분야: 학술기록검증국, 미디어홍보국, 시스템운영부\n■ 지원 자격: 국내외 중/고등학교 재학생\n■ 접수 기한: 2026년 7월 15일 23:59 (KST)\n■ 접수 방법: 상단 이메일 통신을 통해 온라인 지원',
      content_en: 'Greetings from the FuturePath Student Coalition Committee.\n\nOur cooperative student network operates on complete transparent peer mentorship. We are officially opening registration for our 2026 Global Board Members.\n\n■ Departments: Information Archival, Media Cooperation, System Infrastructure Support\n■ Eligibility: Middle and High school students internationally\n■ Application Deadline: July 15, 2026\n■ Process: Contact our administration desk to register.',
    },
    {
      id: 2,
      tag_ko: '학습 팁',
      tag_en: 'Academic Tips',
      title_ko: '정보올림피아드(KOI) 고등부 1차 대비 핵심 추천 가이드',
      title_en: 'Youth Olympiad in Informatics Preparation Checklist',
      date: '2026. 06. 02',
      summary_ko: '실제 합격 선배들의 문제 풀이 패턴과 백준 알고리즘 주요 검증 기준을 정리한 필수집.',
      summary_en: 'A compilation from award-winning high school peers highlighting essential practice guides and problem-solving patterns.',
      content_ko: '고등부 기출문제 분석 결과, 주요 시간복잡도 제어와 그래프 탐색(BFS/DFS), 동적계획법(DP) 기본 패턴이 매년 70% 이상 비중을 차지합니다.\n\n[선배가 보증하는 3가지 대비책]\n1. 백준 온라인 저지 실버~골드 등급 완전 밀착 복기\n2. C++ 최적화 컴파일 옵션 및 입출력 싱크 끊기 필수 적용\n3. 실수 방지를 위한 경계 조건(Edge Cases) 최우선 설계 훈련',
      content_en: 'According to real feedback reports, complexity control, graphs (BFS/DFS), and basic Dynamic Programming (DP) constitute over 70% of scoring items.\n\n[3 Essential Prep Pillars]\n1. Fully solve Baekjoon Online Judge silver to gold ranks offline\n2. Remember to untie C++ cin/cout synchronizations for high input size datasets\n3. Draft corner test cases first to prevent edge errors during compilation reviews.',
    },
    {
      id: 3,
      tag_ko: '워크숍',
      tag_en: 'Workshop',
      title_ko: '학생 포트폴리오를 위한 피그마(Figma) 핵심 기능 무료 온라인 세션',
      title_en: 'Free Figma Interactive Design Workshop for Teenagers',
      date: '2026. 05. 24',
      summary_ko: '텍스트뿐인 지루한 보고서 대신, 피그마 레이아웃 카드를 활용해 전공 성과를 구조화하는 방법.',
      summary_en: 'Learn how to map academic research papers into beautiful digital layout components with student UI principles.',
      content_ko: '보고서를 일러스트레이터나 슬라이드로 제작하는 시대는 지났습니다. 글로벌 테크 선도학교 학생들이 사용법을 마스터 디자인 세미나로 개방합니다.\n\n■ 일시: 2026년 6월 20일 (토) 오후 4:00 (KST)\n■ 주제: 피그마 오토레이아웃 활용 5분 성과카드 제작 실습\n■ 강사: Ashley J. Lee (보드멤버, 디자인 디렉터)\n■ 참가비: 무료 (줌 링크는 신청 시 개별 교부)',
      content_en: 'Static paper essays are evolving into clean visual digital dashboards. Learn styling principles from elite tech-focused high schools.\n\n■ Schedule: June 20, 2026 (Sat) 16:00 (KST)\n■ Project: Designing a 5-minute personal achievement layout\n■ Facilitator: Ashley J. Lee\n■ Fee: Free (Zoom link distributed automatically via email lists)',
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-350 text-left max-w-4xl mx-auto py-4">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Calendar size={22} className="text-[#6B21A8]" />
          <span>{lang === 'ko' ? '학술 연대 공지 및 소식' : 'Coalition Announcements & News'}</span>
        </h2>
        <p className="text-xs text-slate-500 font-semibold mt-1">
          {lang === 'ko' ? 'FuturePath 네트워크의 실시간 주요 변동 소식 및 교육 가이드라인' : 'Latest reports, guidelines, and upcoming academic programs.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {newsItems.map((news) => {
          const isExpanded = selectedNewsId === news.id;
          return (
            <div 
              key={news.id} 
              className={`bg-white border rounded-2xl p-6 transition-all duration-300 ${
                isExpanded ? 'border-purple-300 shadow-md ring-1 ring-purple-100' : 'border-[#EBE6DD] hover:border-purple-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
                <span className="text-[10px] font-extrabold text-[#6B21A8] bg-purple-50 border border-purple-100 px-2 py-0.5 rounded uppercase font-mono">
                  {lang === 'ko' ? news.tag_ko : news.tag_en}
                </span>
                <span className="text-[10px] font-extrabold text-slate-450 font-mono">
                  {news.date}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug group-hover:text-[#6B21A8] transition-colors">
                {lang === 'ko' ? news.title_ko : news.title_en}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed font-semibold mt-2">
                {lang === 'ko' ? news.summary_ko : news.summary_en}
              </p>

              {/* Collapsible Content */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-700 leading-relaxed whitespace-pre-line font-medium space-y-2 bg-[#FAF9F6] p-4 rounded-xl border border-slate-200/50">
                      {lang === 'ko' ? news.content_ko : news.content_en}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Show detail Button */}
              <button
                onClick={() => setSelectedNewsId(isExpanded ? null : news.id)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs text-[#6B21A8] font-extrabold hover:text-purple-800 cursor-pointer"
              >
                <span>{isExpanded ? (lang === 'ko' ? '닫기 ▲' : 'Collapse ▲') : (lang === 'ko' ? '자세히 보기 ▼' : 'Read Full Announcement ▼')}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
