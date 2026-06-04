/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Globe, Terminal, Info, Heart, ArrowUpRight, Github, Instagram, Mail, 
  Search, Award, Briefcase, MessageSquare, ShieldAlert, Compass, Layout, 
  Activity, CheckCircle, FileText, ChevronRight, Settings, RefreshCcw, Plus,
  ArrowRight, Lock
} from 'lucide-react';
import { INITIAL_POSTS, INITIAL_CONFIG } from './data/initialData';
import { Post, SiteConfig, PostCategory } from './types';
import PostCard from './components/PostCard';
import AdminDashboard from './components/AdminDashboard';
import { CopilotWidget } from './components/CopilotWidget';
import { motion, AnimatePresence } from 'motion/react';
import { AboutUsView, NewsView } from './components/SubPages';

export default function App() {
  const [lang, setLang] = useState<'ko' | 'en'>(() => {
    const saved = localStorage.getItem('futurepath_lang');
    return (saved as 'ko' | 'en') || 'ko';
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('futurepath_posts_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Post[];
        const initialMap = new Map(INITIAL_POSTS.map(p => [p.id, p]));
        const updatedParsed = parsed
          .map(savedPost => {
            const staticPost = initialMap.get(savedPost.id);
            if (staticPost) {
              return {
                ...staticPost,
                likes: savedPost.likes,
                views: savedPost.views
              };
            }
            return savedPost;
          })
          .filter(post => {
            // Keep custom posts, but only keep static ones if they still exist in INITIAL_POSTS
            if (!post.id.startsWith('custom-')) {
              return initialMap.has(post.id);
            }
            return true;
          });
        const parsedIds = new Set(updatedParsed.map(p => p.id));
        const newlyAdded = INITIAL_POSTS.filter(p => !parsedIds.has(p.id));
        if (newlyAdded.length > 0) {
          return [...updatedParsed, ...newlyAdded];
        }
        return updatedParsed;
      } catch (e) {
        return INITIAL_POSTS;
      }
    }
    return INITIAL_POSTS;
  });

  const [config, setConfig] = useState<SiteConfig>(() => {
    const saved = localStorage.getItem('futurepath_config_v1');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...INITIAL_CONFIG, ...parsed };
      } catch (e) {
        return INITIAL_CONFIG;
      }
    }
    return INITIAL_CONFIG;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<PostCategory | 'all'>('all');
  const [selectedSubCategory, setSelectedSubCategory] = useState<'all' | 'olympiad' | 'sangsang'>('all');
  const [showConsole, setShowConsole] = useState(false);
  const [activeView, setActiveView] = useState<'home' | 'about' | 'opportunities' | 'news'>('home');


  // Admin authentication states
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('futurepath_admin_auth') === 'true';
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authPasswordAttempt, setAuthPasswordAttempt] = useState('');

  const handleOpenAdminConsole = () => {
    if (isAdminAuthenticated) {
      setShowConsole(!showConsole);
      setTimeout(() => {
        if (!showConsole) {
          document.getElementById('admin-dashboard')?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 200);
    } else {
      setAuthPasswordAttempt('');
      setAuthError('');
      setShowAuthModal(true);
    }
  };

  const handleOpenAdminDesignTab = () => {
    if (isAdminAuthenticated) {
      setShowConsole(true);
      setTimeout(() => {
        document.getElementById('admin-dashboard')?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    } else {
      setAuthPasswordAttempt('');
      setAuthError('');
      setShowAuthModal(true);
    }
  };

  const handleAuthenticate = (enteredPass: string) => {
    const currentPasscode = localStorage.getItem('futurepath_admin_passcode') || '2026';
    if (enteredPass.trim() === currentPasscode) {
      setIsAdminAuthenticated(true);
      localStorage.setItem('futurepath_admin_auth', 'true');
      setShowAuthModal(false);
      setAuthPasswordAttempt('');
      setAuthError('');
      
      // Auto open console once authenticated!
      setShowConsole(true);
      setTimeout(() => {
        document.getElementById('admin-dashboard')?.scrollIntoView({ behavior: 'smooth' });
      }, 200);
    } else {
      setAuthError(lang === 'ko' ? '비밀번호가 올바르지 않습니다. 다시 시도해주세요.' : 'Incorrect passcode. Please try again.');
    }
  };

  const handleLogOut = () => {
    setIsAdminAuthenticated(false);
    localStorage.removeItem('futurepath_admin_auth');
    setShowConsole(false);
  };

  // Sync state changes to localStorage
  useEffect(() => {
    localStorage.setItem('futurepath_lang', lang);
  }, [lang]);

  // Sync posts changes
  useEffect(() => {
    localStorage.setItem('futurepath_posts_v1', JSON.stringify(posts));
  }, [posts]);

  // Sync config changes
  useEffect(() => {
    localStorage.setItem('futurepath_config_v1', JSON.stringify(config));
  }, [config]);

  // Handle post upvoting / liking
  const handleLike = (id: string) => {
    setPosts(prevPosts => 
      prevPosts.map(post => 
        post.id === id ? { ...post, likes: post.likes + 1 } : post
      )
    );
  };

  // Reset factory presets
  const handleReset = () => {
    setPosts(INITIAL_POSTS);
    setConfig(INITIAL_CONFIG);
  };

  // Subcategory helper classifiers
  const isOlympiad = (post: Post) => {
    const textToSearch = [
      post.title_ko,
      post.title_en,
      ...(post.tags_ko || []),
      ...(post.tags_en || []),
      post.description_ko,
      post.description_en,
      post.organizer_ko,
      post.organizer_en
    ].join(' ').toLowerCase();
    
    return textToSearch.includes('올림피아드') || textToSearch.includes('olympiad');
  };

  const isSangsang = (post: Post) => {
    const pId = post.id.toLowerCase();
    const titleKo = post.title_ko.toLowerCase();
    const titleEn = post.title_en.toLowerCase();
    
    return pId.includes('fll') || 
           pId.includes('robofest') || 
           titleKo.includes('fll') || 
           titleKo.includes('lego') || 
           titleKo.includes('로보페스트') || 
           titleEn.includes('fll') || 
           titleEn.includes('lego') || 
           titleEn.includes('robofest');
  };

  // Filter algorithmic routing with robust query synonym matching and immediate lookup
  const filteredPosts = posts.filter(post => {
    const title = lang === 'ko' ? post.title_ko : post.title_en;
    const body = lang === 'ko' ? post.description_ko : post.description_en;
    const organizer = lang === 'ko' ? post.organizer_ko : post.organizer_en;
    const tags = lang === 'ko' ? post.tags_ko : post.tags_en;

    const query = searchQuery.toLowerCase().trim();
    
    const matchesCategory = selectedCategory === 'all' || (
      post.category === selectedCategory && (
        selectedCategory !== 'competition' ||
        selectedSubCategory === 'all' ||
        (selectedSubCategory === 'olympiad' && isOlympiad(post)) ||
        (selectedSubCategory === 'sangsang' && isSangsang(post))
      )
    );

    // Normalize Korean synonyms to ensure accurate, hassle-free matching (e.g., '인턴쉽' vs '인턴십')
    const matchesKeyword = (text: string) => {
      if (!query) return true;
      const normalizedText = text.toLowerCase();
      
      const targetQuerySip = query.replace(/쉽/g, '십');
      const targetQuerySeop = query.replace(/십/g, '쉽');
      const normalizedTextSip = normalizedText.replace(/쉽/g, '십');
      
      return normalizedText.includes(query) ||
             normalizedTextSip.includes(targetQuerySip) ||
             normalizedTextSip.includes(query) ||
             normalizedText.includes(targetQuerySip) ||
             normalizedText.includes(targetQuerySeop);
    };

    const matchesSearch = !query || 
      matchesKeyword(title) ||
      matchesKeyword(body) ||
      matchesKeyword(organizer) ||
      tags.some(tag => matchesKeyword(tag)) ||
      post.category.toLowerCase().includes(query) ||
      // Smart intent mapping: e.g. mapping "인턴쉽" directly to the internship category 
      (query.includes('인턴') && post.category === 'internship') ||
      ((query.includes('공모') || query.includes('대회') || query.includes('대외') || query.includes('해커톤')) && post.category === 'competition') ||
      ((query.includes('후기') || query.includes('리뷰') || query.includes('합격') || query.includes('선배')) && post.category === 'review');

    return matchesCategory && matchesSearch;
  });

  // Fonts maps corresponding layout pairings
  const getFontFamilyClass = (font: SiteConfig['fontFamily']) => {
    switch (font) {
      case 'mono':
        return 'font-mono tracking-tight';
      case 'display':
        return 'font-display tracking-tight';
      case 'sans-serif':
        return 'font-sans';
      default:
        return 'font-sans tracking-tight';
    }
  };

  // Get current active logo text
  const currentLogoText = lang === 'ko' ? config.logoText_ko : config.logoText_en;

  const translation = {
    ko: {
      subLogo: '청소년 교육·성장 아카이브 플랫폼',
      navAll: '전체 성장 기회',
      navInternship: '인턴십/체험형',
      navCompetition: '대회',
      navReview: '선배 합격 후기',
      designSettings: '디자인 설정값',
      accentColor: '포인트 컬러',
      fontStyle: '활성 타이포',
      healthLive: '포탈 실시간 상태',
      consoleTitle: '실시간 사이트 커스텀',
      openControl: '관리자 대시보드 열기',
      closeControl: '관리자 대시보드 닫기',
      noResult: '검색어와 부합하는 성장 기회가 없습니다.',
      checkFilters: '카테고리 필터를 변경하거나 다른 단어를 입력해 주세요.',
      mainTitle: '진행중인 청소년 성장 기회',
      mainSubtitle: '인턴십, 대회/해커톤 참여로 포트폴리오를 업그레이드하고 합격 선배들의 꿀팁을 배워보세요.',
      footerNotice: '본 사이트는 퓨처패스(FuturePath)에서 지원하는 맞춤형 교육 커뮤니티 공간입니다. 텍스트, 로고, 색상 테마를 관리자에서 실시간 변경 가능합니다.',
      currentLang: 'English Website',
      trendingReviews: '인기 합격 선배 후기',
      aboutHub: '스튜디오 소개',
      systemLive: '시스템 온라인',
      searchPlaceholder: '원하는 키워드, 주최사를 검색하세요...',
      newPostAlert: '신규 기회 등록하기',
    },
    en: {
      subLogo: 'Youth Education & Career Archive Platform',
      navAll: 'All Programs',
      navInternship: 'Internships',
      navCompetition: 'Competitions',
      navReview: 'Peer Reviews',
      designSettings: 'Design Variables',
      accentColor: 'Accent Tint',
      fontStyle: 'Active Fonts',
      healthLive: 'Portal Health Status',
      consoleTitle: 'Live Site Customizer',
      openControl: 'Open Admin Customizer',
      closeControl: 'Close Admin Customizer',
      noResult: 'No available opportunities match your search parameters.',
      checkFilters: 'Try shifting the categories or writing a different term.',
      mainTitle: 'Active Programs & Real Reviews',
      mainSubtitle: 'Enhance your portfolio with high-value placements, competitions, and genuine peer advice.',
      footerNotice: 'This web-application is powered by FuturePath as an interactive learning workspace. Everything is editable live.',
      currentLang: '한국어 사이트',
      trendingReviews: 'Trending Highlights',
      aboutHub: 'About Hub',
      systemLive: 'System Live',
      searchPlaceholder: 'Search internships, contests...',
      newPostAlert: 'Register New Opportunity',
    }
  };

  // Fast scroll callback helper
  const scrollToCard = (id: string) => {
    const el = document.getElementById(`post-card-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Add visual glow animation trigger optionally
      el.classList.add('ring-4', 'ring-blue-100');
      setTimeout(() => el.classList.remove('ring-4', 'ring-blue-100'), 2500);
    }
  };

  const reviewList = posts.filter(post => post.category === 'review');

  const menuCategories: { id: PostCategory | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: translation[lang].navAll, icon: Compass },
    { id: 'competition', label: translation[lang].navCompetition, icon: Award },
    { id: 'internship', label: translation[lang].navInternship, icon: Briefcase },
    { id: 'review', label: translation[lang].navReview, icon: MessageSquare },
  ];

  return (
    <div className={`min-h-screen bg-[#FCFAF7] text-slate-800 flex flex-col ${getFontFamilyClass(config.fontFamily)}`}>
      
      {/* 1. STICKY HIGH-DENSITY HEADER NAVBAR */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5] border-b border-[#EBE6DD]">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 md:px-10 h-20 flex items-center justify-between gap-4">
          
          {/* Logo Brand area as in the uploaded image */}
          <div 
            className="flex items-center gap-3 cursor-pointer shrink-0 select-none group" 
            onClick={() => { setActiveView('home'); setSelectedCategory('all'); setSearchQuery(''); }}
          >
            {/* The warm handprint logo mimicking the uploaded image */}
            <div className="w-[42px] h-[42px] rounded-xl overflow-hidden bg-orange-50 border border-orange-100 flex items-center justify-center shadow-3xs group-hover:scale-105 duration-200 transition-transform">
              <img 
                src="/src/assets/images/beyond_the_classroom_1780561091917.png" 
                alt="Logo" 
                className="w-full h-full object-cover" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="font-extrabold text-[#111111] tracking-wider text-sm sm:text-lg uppercase leading-none font-sans">
                {currentLogoText || 'FuturePath'}
              </span>
              <span className="text-[9px] text-orange-650/80 font-bold uppercase tracking-widest leading-none mt-1.5 pl-0.5">
                {translation[lang].subLogo}
              </span>
            </div>
          </div>

          {/* Elegant Page View Navigation Tabs mimicking the screenshot exactly */}
          <nav className="hidden lg:flex items-center gap-8 text-[#111111] font-bold text-sm">
            {[
              { id: 'home', label: lang === 'ko' ? '홈' : 'Home' },
              { id: 'about', label: lang === 'ko' ? '소개' : 'About Us' },
              { id: 'opportunities', label: lang === 'ko' ? '대외활동 & 프로그램' : 'Programs' },
              { id: 'news', label: lang === 'ko' ? '소식 수기' : 'News' },
            ].map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id as any);
                    if (item.id === 'opportunities') {
                      setSelectedCategory('all');
                    }
                  }}
                  className={`relative py-2 px-1 text-slate-800 hover:text-slate-950 transition-colors duration-200 cursor-pointer font-extrabold text-[13.5px] uppercase tracking-normal`}
                >
                  <span className={isActive ? 'text-indigo-900 border-indigo-900' : 'text-slate-650'}>
                    {item.label}
                  </span>
                  {/* Underline Indicator exactly matching the purple line in the photo */}
                  {isActive && (
                    <motion.div 
                      layoutId="activeHeaderTabUnderline"
                      className="absolute -bottom-[21px] left-0 right-0 h-[3px] bg-[#6B21A8]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Control Operations */}
          <div className="flex items-center gap-2.5 shrink-0">
            
            {/* Integrated Compact Search Box for quick list triggers */}
            <div className="relative hidden md:flex items-center bg-[#F3EFE9] border border-[#E3DDD3] rounded-xl px-2.5 py-1 focus-within:ring-2 focus-within:ring-[#6b21a8]/20 transition-all focus-within:bg-white">
              <Search size={14} className="text-slate-400 mr-1.5 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeView !== 'opportunities' && e.target.value.trim().length > 0) {
                    setActiveView('opportunities');
                  }
                }}
                placeholder={translation[lang].searchPlaceholder}
                className="bg-transparent border-none text-[#111111] placeholder-slate-400 text-xs py-1 focus:outline-hidden w-40 lg:w-48"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[9px] font-black text-slate-400 hover:text-slate-600 bg-slate-200 px-1.5 py-0.5 rounded cursor-pointer ml-1"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Language Switcher with brand style */}
            <button
              onClick={() => setLang(lang === 'ko' ? 'en' : 'ko')}
              className="px-2.5 py-1.5 rounded-lg border border-[#E3DDD3] text-[11px] font-extrabold text-slate-700 bg-white hover:bg-[#FAF8F5] cursor-pointer flex items-center gap-1 transition-all shadow-3xs"
            >
              <Globe size={11} className="text-[#6B21A8]" />
              <span className="font-mono">{lang === 'ko' ? 'ENG' : 'KOR'}</span>
            </button>

            {/* Quick Admin Access (lock symbol) */}
            <button
              onClick={handleOpenAdminConsole}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold cursor-pointer flex items-center gap-1 transition-all shadow-3xs border ${
                showConsole 
                  ? 'bg-slate-900 border-slate-950 text-white' 
                  : 'bg-white border-[#E3DDD3] text-slate-700 hover:bg-[#FAF8F5]'
              }`}
            >
              <Terminal size={11} className={showConsole ? 'text-amber-400 animate-pulse' : 'text-slate-500'} />
              <span>Admin</span>
            </button>

          </div>
        </div>
        
        {/* Responsive Horizontal Mobile Nav bar row to guarantee zero clipping */}
        <div className="lg:hidden flex items-center gap-4 px-4 overflow-x-auto py-2.5 bg-[#FAF8F5] border-t border-[#EBE6DD] scrollbar-none text-xs font-bold scroll-smooth">
          {[
            { id: 'home', label: lang === 'ko' ? '홈' : 'Home' },
            { id: 'about', label: lang === 'ko' ? '소개' : 'About Us' },
            { id: 'opportunities', label: lang === 'ko' ? '프로그램' : 'Programs' },
            { id: 'news', label: lang === 'ko' ? '뉴스' : 'News' },
          ].map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={`mobile-nav-${item.id}`}
                onClick={() => {
                  setActiveView(item.id as any);
                  if (item.id === 'opportunities') setSelectedCategory('all');
                }}
                className={`flex-none px-3 py-1.5 rounded-full text-[11.5px] transition-all cursor-pointer ${
                  isActive 
                    ? 'bg-[#6B21A8] text-white' 
                    : 'bg-[#F3EFE9] text-slate-650 hover:bg-[#EBE6DD]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* 2. DUAL/TRI COLUMN LAYOUT STRUCTURE */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto relative">
        
        {/* LEFT COLUMN: NAVIGATION & STATUS SIDEBAR (STICKY ON DESKTOP) */}
        {activeView === 'opportunities' && (
          <aside className="w-56 bg-white border-r border-slate-200 hidden md:flex flex-col shrink-0 p-4 sticky top-16 h-[calc(100vh-64px)] justify-between overflow-y-auto animate-in slide-in-from-left duration-200">
            <div className="space-y-6">
              
              {/* Nav Menu */}
              <div className="space-y-2">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2">
                  {lang === 'ko' ? '기회 카테고리' : 'Explore Category'}
                </div>
                <div className="space-y-1">
                  {menuCategories.map((menu) => {
                    const Icon = menu.icon;
                    const isActive = selectedCategory === menu.id;
                    return (
                      <div key={menu.id} className="space-y-1">
                        <button
                          onClick={() => {
                            setSelectedCategory(menu.id);
                            if (menu.id !== 'competition') {
                              setSelectedSubCategory('all');
                            }
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            isActive 
                              ? 'text-white' 
                              : 'text-slate-655 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                          style={{
                            backgroundColor: isActive ? config.primaryColor : 'transparent'
                          }}
                        >
                          <span className="flex items-center gap-2">
                            <Icon size={14} className={isActive ? 'text-white' : 'text-slate-400'} />
                            <span>{menu.label}</span>
                          </span>
                          <ChevronRight 
                            size={12} 
                            className={`${isActive ? 'text-white opacity-60' : 'text-slate-300'} transition-transform duration-200`}
                            style={{
                              transform: menu.id === 'competition' && selectedCategory === 'competition' ? 'rotate(90deg)' : 'none'
                            }}
                          />
                        </button>

                        {/* Competition Subcategories */}
                        {menu.id === 'competition' && (selectedCategory === 'competition' || selectedCategory === 'all') && (
                          <div className="pl-6 space-y-0.5 mt-1 block">
                            <button
                              onClick={() => {
                                setSelectedCategory('competition');
                                setSelectedSubCategory('all');
                              }}
                              className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all text-left ${
                                selectedCategory === 'competition' && selectedSubCategory === 'all'
                                  ? 'bg-slate-100 text-slate-800'
                                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-850'
                              }`}
                              style={{
                                color: selectedCategory === 'competition' && selectedSubCategory === 'all' ? config.primaryColor : undefined
                              }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              <span>{lang === 'ko' ? '대회 전체' : 'All Competitions'}</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCategory('competition');
                                setSelectedSubCategory('olympiad');
                              }}
                              className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all text-left ${
                                selectedCategory === 'competition' && selectedSubCategory === 'olympiad'
                                  ? 'bg-slate-100 text-slate-800'
                                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-850'
                              }`}
                              style={{
                                color: selectedCategory === 'competition' && selectedSubCategory === 'olympiad' ? config.primaryColor : undefined
                              }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              <span>{lang === 'ko' ? '올림피아드' : 'Olympiads'}</span>
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCategory('competition');
                                setSelectedSubCategory('sangsang');
                              }}
                              className={`w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all text-left ${
                                selectedCategory === 'competition' && selectedSubCategory === 'sangsang'
                                  ? 'bg-slate-100 text-slate-800'
                                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-850'
                              }`}
                              style={{
                                color: selectedCategory === 'competition' && selectedSubCategory === 'sangsang' ? config.primaryColor : undefined
                              }}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              <span>{lang === 'ko' ? '사단법인 상상' : '사단법인 상상'}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Config variables dynamic values */}
              <div className="space-y-3 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  {translation[lang].designSettings}
                </div>
                
                <div className="space-y-2 text-[11px] font-semibold text-slate-600">
                  <div className="flex justify-between items-center">
                    <span>{translation[lang].accentColor}:</span>
                    <div className="flex items-center gap-1">
                      <span 
                        className="w-2.5 h-2.5 rounded-full inline-block" 
                        style={{ backgroundColor: config.primaryColor }} 
                      />
                      <span className="font-mono text-[10px]">{config.primaryColor}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>{translation[lang].fontStyle}:</span>
                    <span className="bg-slate-200/80 text-slate-705 px-1.5 py-0.5 rounded text-[10px] uppercase font-mono">
                      {config.fontFamily}
                    </span>
                  </div>
                </div>

                {/* Action shortcut to Admin Design Tab */}
                <button 
                  onClick={handleOpenAdminDesignTab}
                  className="w-full text-center bg-white border border-slate-200 hover:border-slate-300 rounded-lg text-[10px] font-bold py-1.5 cursor-pointer text-slate-655 transition-colors shadow-3xs"
                >
                  ⚙️ {lang === 'ko' ? '디자인 설정 변경' : 'Edit Style Specs'}
                </button>
              </div>

            </div>

            {/* Section 3: Bottom System Live Banner */}
            <div className="bg-slate-900 rounded-2xl p-3.5 text-white space-y-2">
              <div className="flex items-center gap-1.5">
                <Activity className="text-emerald-400 animate-pulse" size={13} />
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-emerald-400">
                  {translation[lang].systemLive}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                Powered by FuturePath. State is synced stably to local sandbox space.
              </p>
            </div>
          </aside>
        )}

        {/* CENTER MAIN FEED WORKSPACE */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6 overflow-y-auto">
          
          {/* Mobile Search - Only visible below md breakpoint */}
          <div className="block md:hidden relative">
            <form 
              onSubmit={(e) => { 
                e.preventDefault(); 
                (document.activeElement as HTMLElement)?.blur(); 
              }} 
              className="flex w-full items-center bg-white border border-slate-200 rounded-xl px-3 py-2.5"
            >
              <button type="submit" className="focus:outline-hidden cursor-pointer mr-2 shrink-0">
                <Search size={15} className="text-slate-400 hover:text-slate-600 transition-colors" />
              </button>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={translation[lang].searchPlaceholder}
                className="w-full bg-transparent border-none text-slate-800 placeholder-slate-400 text-xs focus:outline-hidden"
              />
            </form>

            {/* REAL-TIME LIVE SEARCH SUGGESTIONS DROPDOWN (MOBILE) */}
            {searchQuery.trim().length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200/90 rounded-2xl shadow-2xl z-40 overflow-hidden max-h-[260px] flex flex-col text-slate-700 animate-in fade-in duration-100">
                {/* Header of results */}
                <div className="bg-slate-50/80 backdrop-blur-xs px-3.5 py-2 flex items-center justify-between border-b border-slate-100 shrink-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {lang === 'ko' ? `실시간 검색 결과 (${filteredPosts.length}개)` : `LIVE MATCHES (${filteredPosts.length})`}
                  </span>
                  <button 
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="text-[9px] font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {lang === 'ko' ? '지우기' : 'Clear'}
                  </button>
                </div>

                {/* Match List items */}
                <div className="overflow-y-auto divide-y divide-slate-100 flex-1 scrollbar-thin">
                  {filteredPosts.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400 font-semibold">
                      {lang === 'ko' ? '일치하는 공모전/인턴십/리뷰가 없습니다.' : 'No opportunities found.'}
                    </div>
                  ) : (
                    filteredPosts.map((post) => {
                      const postTitle = lang === 'ko' ? post.title_ko : post.title_en;
                      const postOrganizer = lang === 'ko' ? post.organizer_ko : post.organizer_en;
                      return (
                        <div
                          key={post.id}
                          className="p-3 hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-2.5 group/item text-left"
                          onClick={() => {
                            setSearchQuery('');
                            setTimeout(() => {
                              const element = document.getElementById(`post-card-${post.id}`);
                              if (element) {
                                element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                // Highlight effect with dynamic class pulse
                                element.classList.add('ring-4', 'ring-indigo-400', 'ring-offset-2', 'scale-[1.01]', 'shadow-lg');
                                setTimeout(() => {
                                  element.classList.remove('ring-4', 'ring-indigo-400', 'ring-offset-2', 'scale-[1.01]', 'shadow-lg');
                                }, 2200);
                              }
                            }, 100);
                          }}
                        >
                          {/* Mini Category Symbol */}
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold border ${
                            post.category === 'internship' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                            post.category === 'competition' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                            'bg-emerald-50 text-emerald-600 border-emerald-100'
                          }`}>
                            {post.category === 'internship' ? '💼' : post.category === 'competition' ? '🏆' : '📝'}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-bold text-slate-400 uppercase leading-none block">
                              {postOrganizer}
                            </span>
                            <span className="text-xs font-extrabold text-slate-800 line-clamp-1 group-hover/item:text-slate-950 duration-150 mt-0.5 block">
                              {postTitle}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Category Filters - Only visible below md breakpoint */}
          <div className="block md:hidden space-y-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
              {menuCategories.map((menu) => {
                const isActive = selectedCategory === menu.id;
                return (
                  <button
                    key={menu.id}
                    onClick={() => {
                      setSelectedCategory(menu.id);
                      if (menu.id !== 'competition') {
                        setSelectedSubCategory('all');
                      }
                    }}
                    className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                      isActive 
                        ? 'text-white border-transparent' 
                        : 'bg-white text-slate-650 border-slate-200 hover:border-slate-300'
                    }`}
                    style={{
                      backgroundColor: isActive ? config.primaryColor : undefined
                    }}
                  >
                    {menu.label}
                  </button>
                );
              })}
            </div>

            {/* Mobile Subcategories for Connection/Competition */}
            {(selectedCategory === 'competition' || selectedCategory === 'all') && (
              <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none items-center bg-slate-50 p-1 rounded-xl border border-slate-200/60 shadow-3xs">
                <button
                  onClick={() => {
                    setSelectedCategory('competition');
                    setSelectedSubCategory('all');
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                    selectedCategory === 'competition' && selectedSubCategory === 'all'
                      ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/40'
                      : 'text-slate-500'
                  }`}
                  style={{
                    color: selectedCategory === 'competition' && selectedSubCategory === 'all' ? config.primaryColor : undefined
                  }}
                >
                  {lang === 'ko' ? '대회 전체' : 'All Competitions'}
                </button>
                
                <button
                  onClick={() => {
                    setSelectedCategory('competition');
                    setSelectedSubCategory('olympiad');
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                    selectedCategory === 'competition' && selectedSubCategory === 'olympiad'
                      ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/40'
                      : 'text-slate-500'
                  }`}
                  style={{
                    color: selectedCategory === 'competition' && selectedSubCategory === 'olympiad' ? config.primaryColor : undefined
                  }}
                >
                  {lang === 'ko' ? '올림피아드' : 'Olympiads'}
                </button>

                <button
                  onClick={() => {
                    setSelectedCategory('competition');
                    setSelectedSubCategory('sangsang');
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                    selectedCategory === 'competition' && selectedSubCategory === 'sangsang'
                      ? 'bg-white text-slate-800 shadow-3xs border border-slate-200/40'
                      : 'text-slate-500'
                  }`}
                  style={{
                    color: selectedCategory === 'competition' && selectedSubCategory === 'sangsang' ? config.primaryColor : undefined
                  }}
                >
                  {lang === 'ko' ? '사단법인 상상' : '사단법인 상상'}
                </button>
              </div>
            )}
          </div>

          {/* Custom Editable Hero Content block with microstats */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 relative overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual Point Accent Banner lines */}
            <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none opacity-20" style={{
              backgroundImage: `radial-gradient(circle, ${config.primaryColor} 1px, transparent 1px)`,
              backgroundSize: '12px 12px'
            }} />
            
            <div className="lg:col-span-2 space-y-3.5">
              <div className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200/50 px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-650">
                <Sparkles size={10} style={{ color: config.primaryColor, animationDuration: '6s' }} className="animate-spin" />
                <span>FUTUREPATH PORTAL HUB</span>
              </div>
              <h1 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                {lang === 'ko' ? config.heroTitle_ko : config.heroTitle_en}
              </h1>
              <p className="text-xs md:text-sm text-slate-600 leading-relaxed max-w-xl font-medium">
                {lang === 'ko' ? config.heroSubtitle_ko : config.heroSubtitle_en}
              </p>
            </div>

            {/* Brand Status */}
            <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-center gap-2">
              <div className="text-[10px] font-bold text-slate-400 tracking-wider">
                PLATFORM CORE STATUS
              </div>
              <div className="text-[11px] text-slate-650 font-bold flex items-center gap-1.5 pt-1.5">
                <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block animate-pulse shrink-0" />
                <span>Active Core Archive Online</span>
              </div>
            </div>
          </div>

          {/* DENSE METRICS STATS BAR */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="bg-white p-4 rounded-2xl border border-slate-250/50 shadow-3xs space-y-1">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{lang === 'ko' ? '전체 정보' : 'Total Opportunities'}</div>
              <div className="text-lg md:text-xl font-black text-slate-900 flex items-baseline gap-1">
                <span>{posts.length}</span>
                <span className="text-xs font-bold text-slate-400 font-mono">Listed</span>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-250/50 shadow-3xs space-y-1">
              <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{lang === 'ko' ? '합격 선배 팁' : 'Peer Testimonials'}</div>
              <div className="text-lg md:text-xl font-black text-slate-900">
                <span>{posts.filter(p => p.category === 'review').length}</span>
                <span className="text-xs font-bold text-slate-400 font-mono ml-1.5">Reviews</span>
              </div>
            </div>

          </div>

          {/* MAIN OPPORTUNITIES FEED / HOME INTRODUCTION SWITCHER */}
          {activeView === 'home' ? (
            <div className="space-y-8 animate-in fade-in duration-350 text-left">
              {/* Custom Editable Hero Content block with microstats */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 relative overflow-hidden shadow-xs grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Visual Point Accent Banner lines */}
                <div className="absolute top-0 right-0 w-24 h-24 pointer-events-none opacity-20" style={{
                  backgroundImage: `radial-gradient(circle, ${config.primaryColor} 1px, transparent 1px)`,
                  backgroundSize: '12px 12px'
                }} />
                
                <div className="lg:col-span-2 space-y-3.5">
                  <div className="inline-flex items-center gap-1.5 bg-slate-100 border border-slate-200/50 px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-650">
                    <Sparkles size={10} style={{ color: config.primaryColor, animationDuration: '6s' }} className="animate-spin" />
                    <span>FUTUREPATH PORTAL HUB</span>
                  </div>
                  <h1 className="text-xl md:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                    {lang === 'ko' ? config.heroTitle_ko : config.heroTitle_en}
                  </h1>
                  <p className="text-xs md:text-sm text-slate-600 leading-relaxed max-w-xl font-medium">
                    {lang === 'ko' ? config.heroSubtitle_ko : config.heroSubtitle_en}
                  </p>
                </div>

                {/* Quick Action Buttons and Brand Status */}
                <div className="lg:col-span-1 border-t lg:border-t-0 lg:border-l border-slate-200 pt-4 lg:pt-0 lg:pl-6 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold text-slate-400 tracking-wider">
                      QUICK ACTION
                    </div>
                    <button
                      onClick={() => {
                        setActiveView('opportunities');
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all shadow-3xs cursor-pointer hover:opacity-90"
                      style={{ backgroundColor: config.primaryColor }}
                    >
                      <span>{lang === 'ko' ? '청소년 성장기회 보러가기 ✨' : 'View Growing Opportunities ✨'}</span>
                    </button>
                  </div>

                  <div className="text-[10px] text-slate-400 font-semibold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 text-emerald-400 bg-emerald-400 rounded-full inline-block animate-ping" />
                    <span>Active Core Admin Client Online</span>
                  </div>
                </div>
              </div>

              {/* INTRODUCTION TEXT BLOCK */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md uppercase tracking-wider">
                    Core Services
                  </div>
                  <h2 className="text-lg md:text-2xl font-extrabold text-slate-900 flex items-center gap-2 tracking-tight">
                    <span className="w-2.5 h-6 rounded-xs" style={{ backgroundColor: config.primaryColor }} />
                    {lang === 'ko' ? '퓨처패스 유스 허브 핵심 서비스' : 'Core Hub Services'}
                  </h2>
                  <p className="text-xs md:text-sm text-slate-500 font-semibold leading-relaxed">
                    {lang === 'ko' ? '글로벌 무대에서 영재성과 잠재력을 증명할 수 있는 완벽히 선별된 검증 아카이브 포털입니다.' : 'A carefully curated archive portal designed for teenagers seeking global competitiveness.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                  <div className="space-y-3 p-5 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all hover:shadow-xs group">
                    <div className="w-10 h-10 rounded-xl bg-indigo-55/65 flex items-center justify-center text-xl shadow-3xs group-hover:scale-110 transition-transform">🏆</div>
                    <h3 className="text-xs font-bold text-slate-800">{lang === 'ko' ? '검증된 학업 올림피아드 및 대회' : 'Verified Subject Olympiads'}</h3>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                      {lang === 'ko' 
                        ? '공신력 있는 학업 올림피아드, 명문대 주최 국제 학술 토론, 경시대회 정보를 실시간 검증 후 제공합니다.' 
                        : 'Official subject olympiads, international academic forums, and state/university sponsor tournaments.'}
                    </p>
                  </div>

                  <div className="space-y-3 p-5 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all hover:shadow-xs group">
                    <div className="w-10 h-10 rounded-xl bg-blue-55/65 flex items-center justify-center text-xl shadow-3xs group-hover:scale-110 transition-transform">💼</div>
                    <h3 className="text-xs font-bold text-slate-800">{lang === 'ko' ? '청소년 실무 인턴십 및 체험' : 'Pre-College Industry Placements'}</h3>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                      {lang === 'ko' 
                        ? '대기업 청소년 개발 캠프, 국내외 리서치 연구소 어시스턴트 등 실무 역량을 배양할 인턴 기회를 중개합니다.' 
                        : 'High school summer code projects, startup mentoring fellowships, and university research lab attachments.'}
                    </p>
                  </div>

                  <div className="space-y-3 p-5 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-200 hover:border-slate-300 transition-all hover:shadow-xs group">
                    <div className="w-10 h-10 rounded-xl bg-emerald-55/65 flex items-center justify-center text-xl shadow-3xs group-hover:scale-110 transition-transform">📝</div>
                    <h3 className="text-xs font-bold text-slate-800">{lang === 'ko' ? '생생한 합격자 선배 리포트' : 'Alumni Experience Portfolios'}</h3>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                      {lang === 'ko' 
                        ? '실제 합격자들이 어떤 준비 과정을 거쳐 합격했고, 상장을 받았는지 상세한 꿀팁과 피드백을 공유합니다.' 
                        : 'Authentic preparation checklists, recommended study books, and rating metrics from previous success stories.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* INTERACTIVE SPOTLIGHT RECOMMENDATIONS SECTION */}
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 text-left">
                  <div className="space-y-1">
                    <span className="text-[9px] font-extrabold px-2 py-0.5 rounded text-white tracking-wider uppercase" style={{ backgroundColor: config.primaryColor }}>
                      🔥 HOT RECOMMENDATIONS
                    </span>
                    <h2 className="text-lg md:text-xl font-black text-slate-900 flex items-center gap-1.5 mt-1.5">
                      {lang === 'ko' ? '실시간 주목받는 청소년 성장 기회 추천' : 'Interactive Weekly Spotlights'}
                    </h2>
                    <p className="text-xs text-slate-400 font-medium">
                      {lang === 'ko' ? '관심 분야의 세부 개요 카드를 클릭해보고 본인만의 특별한 포트폴리오 스토리를 개척해 나가세요.' : 'Interact with high-impact programs and plan your pre-college milestones today.'}
                    </p>
                  </div>
                  
                  <button
                    onClick={() => setActiveView('opportunities')}
                    className="text-xs font-bold transition-all hover:translate-x-0.5 inline-flex items-center gap-1 group cursor-pointer"
                    style={{ color: config.primaryColor }}
                  >
                    <span>{lang === 'ko' ? '기회 전체 목록 보러가기' : 'Explore All Listings'}</span>
                    <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {posts.filter(p => p.id === 'comp-kmo' || p.id === 'intern-2' || p.id === 'comp-ksef').slice(0, 3).map((post) => (
                    <PostCard 
                      key={`featured-${post.id}`} 
                      post={post} 
                      lang={lang} 
                      config={config} 
                      onLike={handleLike} 
                    />
                  ))}
                </div>
              </div>

              {/* COGNITIVE PORTFOLIO ROADMAP FOR STUDENTS */}
              <div className="bg-slate-900 text-white rounded-3xl p-6 md:p-8 space-y-6 relative overflow-hidden text-left">
                {/* Style Backdrop Accents */}
                <div className="absolute top-0 right-0 w-64 h-64 pointer-events-none opacity-20 bg-radial from-indigo-500 to-transparent" />
                <div className="absolute -bottom-10 -left-10 w-44 h-44 pointer-events-none opacity-10 bg-radial from-slate-400 to-transparent" style={{ color: config.primaryColor }} />

                <div className="space-y-2 relative z-10">
                  <div className="inline-flex items-center gap-1.5 text-[9px] font-bold text-amber-400 uppercase tracking-widest pl-1">
                    <Sparkles size={11} className="text-amber-400" />
                    <span>FuturePath Youth Success Blueprint</span>
                  </div>
                  <h3 className="text-lg md:text-2xl font-black text-white tracking-tight">
                    {lang === 'ko' ? '💡 청소년 전공 적합성 포트폴리오 로드맵' : '💡 Teenager Success Portfolio Roadmap'}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium leading-relaxed max-w-2xl">
                    {lang === 'ko' 
                      ? '체계적인 중고교 포트폴리오 축적을 통해 학생부나 Ivy League/명문대 에세이의 독창성을 확보하는 정석 코스입니다.' 
                      : 'The standard milestones to craft unique, compelling stories for elite college essays or resumes.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 relative z-10">
                  <div className="bg-slate-850/60 p-5 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-amber-400 font-mono">STEP 01</span>
                      <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded font-bold uppercase">{lang === 'ko' ? '탐색/대회' : 'Competitions'}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white">{lang === 'ko' ? '대뇌 역량 검증 및 대회 도전' : 'Establish Foundations'}</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                      {lang === 'ko' 
                        ? '수학올림피아드(KMO)나 과학동아리 연구경진대회(KSEF) 출전 등을 통해 객관적 문제 해결 능력을 계발해 보세요.' 
                        : 'Involve yourself in subject Olympiads to validate intellectual boundaries and problem solving skill sets.'}
                    </p>
                  </div>

                  <div className="bg-slate-850/60 p-5 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-blue-400 font-mono">STEP 02</span>
                      <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded font-bold uppercase">{lang === 'ko' ? '실무/인턴' : 'Internships'}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white">{lang === 'ko' ? '산업 실무 현장 체험' : 'Immerse in Industries'}</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                      {lang === 'ko' 
                        ? '카카오 여름 코딩 인턴십과 같은 대기업 체험 캠프나 대학 연구소 인턴 프로그램을 활용해 실질적인 경험을 배양합니다.' 
                        : 'Utilize enterprise junior coding camps or academic attachments to work directly on development technologies.'}
                    </p>
                  </div>

                  <div className="bg-slate-850/60 p-5 rounded-2xl border border-slate-800 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black text-emerald-400 font-mono">STEP 03</span>
                      <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded font-bold uppercase">{lang === 'ko' ? '합격/피드백' : 'Admissions'}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-white">{lang === 'ko' ? '동료 선배 수기 회고 분석' : 'Refining Resume'}</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                      {lang === 'ko' 
                        ? '실제 명문대/과고/외고에 진학한 합격 선배들의 꿀팁 리뷰 포트폴리오를 기반으로 성과 기틀을 마련해 보세요.' 
                        : 'Review verified alumni preparation tips and rating scorecharts on FuturePath to perfect your student essays.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* ADMIN DASHBOARD COMPACT AT THE BOTTOM OF INTRODUCTION VIEW */}
              <AnimatePresence>
                {showConsole && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 15 }}
                    transition={{ duration: 0.35 }}
                    className="pt-8 border-t border-slate-200 mt-12"
                  >
                    <div className="mb-4">
                      <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        🛠️ {lang === 'ko' ? '관리자 대시보드 (메인 하단)' : 'Admin Console (Main Page Bottom)'}
                      </span>
                    </div>
                    <AdminDashboard 
                      posts={posts}
                      setPosts={setPosts}
                      config={config}
                      setConfig={setConfig}
                      lang={lang}
                      onReset={handleReset}
                      onLogOut={handleLogOut}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : activeView === 'about' ? (
            <AboutUsView lang={lang} config={config} posts={posts} />
          ) : activeView === 'news' ? (
            <NewsView lang={lang} config={config} posts={posts} />
          ) : (
            <div className="space-y-6 animate-in fade-in duration-350">
              {/* Opportunities Subcategories / Filters info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2 border-b border-slate-200 pb-3 text-left">
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                    <span className="w-2 h-4 rounded-xs inline-block" style={{ backgroundColor: config.primaryColor }} />
                    <span>{translation[lang].mainTitle}</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 font-semibold mt-0.5">
                    {translation[lang].mainSubtitle}
                  </p>
                </div>
                
                <span className="text-[10px] font-bold text-white px-2 py-1 rounded-md" style={{ backgroundColor: config.primaryColor }}>
                  Count: {filteredPosts.length} matches
                </span>
              </div>

              {/* If list is empty */}
              {filteredPosts.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 max-w-md mx-auto"
                >
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                    <Search size={20} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-slate-800 text-sm">{translation[lang].noResult}</h3>
                    <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                      {translation[lang].checkFilters}
                    </p>
                  </div>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                    className="px-4 py-2 rounded-lg text-[10px] font-bold text-white cursor-pointer"
                    style={{ backgroundColor: config.primaryColor }}
                  >
                    Clear Searches
                  </button>
                </motion.div>
              ) : (
                /* High Density responsive Listings column grid */
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left">
                  <AnimatePresence mode="popLayout">
                    {filteredPosts.map((post) => (
                      <PostCard 
                        key={post.id} 
                        post={post} 
                        lang={lang} 
                        config={config} 
                        onLike={handleLike} 
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}

        </main>

        {/* RIGHT COLUMN: PEER REVIEW TRENDS FEED & PLATFORM CONTACT CHANNELS */}
        {activeView === 'opportunities' && (
          <aside className="w-72 bg-white border-l border-slate-200 hidden xl:flex flex-col shrink-0 p-5 sticky top-16 h-[calc(100vh-64px)] justify-between overflow-y-auto animate-in slide-in-from-right duration-200">
            
            <div className="space-y-6">
              
              {/* Header title */}
              <div className="space-y-3.5">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {translation[lang].trendingReviews}
                </div>

                {/* Little vertical list scroll of Peer Review Testimonials */}
                <div className="space-y-3 col-span-1">
                  {reviewList.slice(0, 4).map((review) => {
                    const ratingVal = review.rating || 5;
                    return (
                      <div 
                        key={review.id}
                        onClick={() => {
                          setSelectedCategory('review');
                          setSearchQuery('');
                          setTimeout(() => scrollToCard(review.id), 200);
                        }}
                        className="bg-slate-50 hover:bg-slate-100 p-3.5 rounded-xl border border-slate-200/50 cursor-pointer transition-all hover:translate-x-1 duration-200 space-y-1.5 text-xs group text-left"
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-emerald-600 bg-emerald-55/80 px-1.5 py-0.5 rounded border border-emerald-100">
                            {review.organizer_ko || 'Senior Member'}
                          </span>
                          <div className="flex items-center text-amber-500 font-black text-[9px] gap-0.5">
                            ⭐ {ratingVal}.0
                          </div>
                        </div>
                        <h4 className="font-bold text-slate-800 line-clamp-1 group-hover:text-slate-900 transition-colors">
                          {lang === 'ko' ? review.title_ko : review.title_en}
                        </h4>
                        <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">
                          {lang === 'ko' ? review.description_ko : review.description_en}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Extra Promo Widget */}
              <div className="border border-slate-200/60 rounded-2xl p-4 bg-radial from-slate-50 to-white/10 space-y-2 text-left">
                <div className="text-[10.5px] font-bold text-slate-900 uppercase">
                  {translation[lang].aboutHub}
                </div>
                <p className="text-[10.5px] text-slate-500 leading-relaxed font-semibold">
                  FuturePath Youth Hub provides teenagers with validated industrial exposure, real competitions, and direct mentorship portfolios cleanly.
                </p>
              </div>

            </div>

            {/* Social / contact channels */}
            <div className="space-y-4 pt-6 mt-6 border-t border-slate-100 text-left">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                SUPPORT CHANNELS
              </div>
              <ul className="space-y-2.5 text-xs text-slate-500 font-semibold pl-1">
                <li className="flex items-center gap-2 hover:text-slate-850 transition-colors duration-200">
                  <Mail size={13} className="text-slate-400 shrink-0" />
                  <span className="truncate">{config.contactEmail}</span>
                </li>
                <li className="flex items-center gap-2 hover:text-slate-850 transition-colors duration-200">
                  <Github size={13} className="text-slate-400 shrink-0" />
                  <a href={config.githubUrl} target="_blank" rel="noreferrer" className="hover:underline">GitHub Workspace</a>
                </li>
                <li className="flex items-center gap-2 hover:text-slate-850 transition-colors duration-250">
                  <Instagram size={13} className="text-slate-400 shrink-0" />
                  <a href={config.instagramUrl} target="_blank" rel="noreferrer" className="hover:underline">@{lang === 'ko' ? '퓨처패스' : 'instagram'}</a>
                </li>
              </ul>

              <div className="text-[10px] text-slate-400 font-semibold border-t border-slate-100 pt-3">
                &copy; 2026 {currentLogoText}. Portions of data managed via system keys.
              </div>
            </div>

          </aside>
        )}

      </div>

      {/* 3. PREMIUM MASTER FOOTER BLOCK */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 mt-auto py-12 px-6 sm:px-12 relative z-10 w-full text-left">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Column 1: Brand details & slogan */}
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center gap-3">
              <div className="w-[38px] h-[38px] rounded-xl overflow-hidden bg-orange-50 border border-orange-100 flex items-center justify-center shadow-sm">
                <img 
                  src="/src/assets/images/beyond_the_classroom_1780561091917.png" 
                  alt="Logo" 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-extrabold text-[#FAF8F5] tracking-wider text-base uppercase font-sans">
                {currentLogoText || 'FuturePath'}
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed font-semibold">
              {lang === 'ko' 
                ? 'FuturePath는 청소년이 주도하는 대한민국 최초이자 최대 규모의 학업·대외활동 학생 자치회입니다. 검증된 아카이브만을 투명하게 필터링하여 제공합니다.' 
                : 'FuturePath is the premier student-led extracurricular coalition in South Korea, verifying elite academic placements, contests, and reviews.'}
            </p>
            <div className="text-[10px] text-slate-500 font-bold font-mono">
              &copy; 2026 {currentLogoText || 'FuturePath'}. All rights reserved under Student Charter.
            </div>
          </div>

          {/* Column 2: Navigation Map */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest">
              {lang === 'ko' ? '사이트 맵' : 'Directory Map'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-400 font-semibold pl-0.5">
              <li>
                <button 
                  onClick={() => { setActiveView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block"
                >
                  🏠 {lang === 'ko' ? '홈 소개' : 'Introduction Home'}
                </button>
              </li>
              <li>
                <button 
                  onClick={() => { setActiveView('opportunities'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                  className="hover:text-white transition-colors cursor-pointer text-left block flex items-center gap-1"
                >
                  ✨ {lang === 'ko' ? '학업·대외활동 아카이브' : 'Opportunities Archiving'}
                </button>
              </li>
              <li>
                <div className="flex items-center gap-2 text-slate-500 text-[10px] font-bold font-mono mt-2">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  <span>{lang === 'ko' ? '게이트웨이 정상 작동' : 'System Gateway active'}</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Column 3: Instagram link and Small Admin Dashboard Button side-by-side */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-white uppercase tracking-widest leading-none">
              {lang === 'ko' ? '공식 소셜 & 채널 연결' : 'Official Channels'}
            </h4>
            
            <div className="space-y-2.5">
              {/* Instagram link */}
              <a 
                href="https://www.instagram.com/futurepathkorea/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-600 via-purple-600 to-amber-500 hover:opacity-95 text-white text-xs font-black px-4 py-2.5 rounded-xl transition-all shadow-md cursor-pointer w-full justify-center group"
              >
                <Instagram size={14} className="group-hover:scale-110 transition-transform" />
                <span>Instagram: @futurepathkorea</span>
                <ArrowUpRight size={11} className="opacity-70 shrink-0" />
              </a>

              {/* Compact administrator dashboard switcher right next to the instagram link */}
              <button
                onClick={handleOpenAdminConsole}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[10.5px] font-bold border transition-all cursor-pointer ${
                  showConsole 
                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-400' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <Lock size={11} className={showConsole ? 'text-amber-400 animate-bounce' : 'text-slate-500'} />
                <span>{showConsole ? (lang === 'ko' ? '설정 콘솔 닫기' : 'Close Admin Console') : (lang === 'ko' ? '⚙️ 관리자 대시보드' : '⚙️ Administrator Console')}</span>
              </button>
            </div>

            <p className="text-[10px] text-slate-500 font-bold leading-normal">
              {lang === 'ko' 
                ? '공식 인스타그램을 통해 청소년 성장 경력 포트폴리오 팁을 가장 먼저 청취해 보세요.' 
                : 'Follow official updates and student archive records on Instagram.'}
            </p>
          </div>

        </div>
      </footer>

      {/* Floating AI Copilot Assistant Panel */}
      <CopilotWidget lang={lang} primaryColor={config.primaryColor} />

      {/* Beautiful Admin Passcode Verification Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-100 shadow-2xl space-y-5"
            >
              <div className="text-center space-y-2">
                <div className="mx-auto w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                  <span className="text-xl">🔒</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 leading-tight">
                  {lang === 'ko' ? '관리자 본인 인증' : 'Admin Security Verification'}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {lang === 'ko' 
                    ? '데이터의 인가되지 않은 임의 수정을 보장하기 위해 관리자 비밀번호를 입력해주세요.' 
                    : 'Please enter the administrative passcode to toggle high-level customization controls.'}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={authPasswordAttempt}
                    onChange={(e) => setAuthPasswordAttempt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleAuthenticate(authPasswordAttempt);
                      }
                    }}
                    autoFocus
                    className="w-full text-center tracking-widest font-mono bg-slate-50 border border-slate-300 rounded-xl p-3 focus:bg-white focus:ring-1 focus:ring-blue-300 focus:outline-hidden"
                  />
                  {authError && (
                    <p className="text-[11px] text-rose-600 font-bold mt-1.5 text-center">
                      {authError}
                    </p>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAuthModal(false);
                      setAuthPasswordAttempt('');
                      setAuthError('');
                    }}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer"
                  >
                    {lang === 'ko' ? '취소' : 'Cancel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAuthenticate(authPasswordAttempt)}
                    style={{ backgroundColor: config.primaryColor }}
                    className="flex-1 text-white rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer shadow-xs hover:opacity-90"
                  >
                    {lang === 'ko' ? '확인' : 'Verify'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
