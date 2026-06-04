/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Search, Trophy, Briefcase, MessageSquare, Sparkles, Compass } from 'lucide-react';
import { SiteConfig, PostCategory } from '../types';

interface HeroProps {
  config: SiteConfig;
  lang: 'ko' | 'en';
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: PostCategory | 'all';
  setSelectedCategory: (category: PostCategory | 'all') => void;
}

export default function Hero({
  config,
  lang,
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}: HeroProps) {
  const currentTitle = lang === 'ko' ? config.heroTitle_ko : config.heroTitle_en;
  const currentSubtitle = lang === 'ko' ? config.heroSubtitle_ko : config.heroSubtitle_en;

  const labels = {
    ko: {
      searchPlaceholder: '원하는 키워드, 주최사, 카테고리를 검색하세요...',
      statUsers: '활성 청소년',
      statInterns: '진행중인 인턴십',
      statContests: '전국 공모전/대회',
      statReviews: '생생한 합격 후기',
      all: '전체 보기',
      internship: '인턴십/체험형',
      competition: '대회',
      review: '합격후기/리뷰',
      filterTitle: '카테고리별 탐색'
    },
    en: {
      searchPlaceholder: 'Search internships, contests, reviews...',
      statUsers: 'Active Youth',
      statInterns: 'Active Internships',
      statContests: 'Competitions',
      statReviews: 'Real Reviews',
      all: 'All Activities',
      internship: 'Internships',
      competition: 'Competitions',
      review: 'Reviews & Tips',
      filterTitle: 'Filter by Category'
    }
  };

  const categories: { id: PostCategory | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: labels[lang].all, icon: Compass },
    { id: 'internship', label: labels[lang].internship, icon: Briefcase },
    { id: 'competition', label: labels[lang].competition, icon: Trophy },
    { id: 'review', label: labels[lang].review, icon: MessageSquare },
  ];

  return (
    <div className="relative py-12 md:py-20 overflow-hidden bg-radial from-slate-100 to-slate-200 border-b border-slate-200/60">
      {/* Visual background accents */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-300/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-4 left-1/3 w-80 h-80 bg-indigo-300/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 md:px-6 relative z-10">
        {/* Upper Badge */}
        <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200/80 px-3 py-1 rounded-full text-xs font-semibold text-slate-700 shadow-3xs mb-6 mx-auto sm:mx-0">
          <Sparkles size={11} className="text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
          <span>Ding Studio Youth Hub</span>
        </div>

        {/* Dynamic customized text */}
        <div className="space-y-4 max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight leading-none md:leading-tight">
            {currentTitle}
          </h1>
          <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl">
            {currentSubtitle}
          </p>
        </div>

        {/* Live Search Interactive Box */}
        <div className="mt-8 max-w-2xl bg-white p-2 rounded-2xl shadow-md border border-slate-200/60 flex items-center gap-2">
          <div className="pl-3 text-slate-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={labels[lang].searchPlaceholder}
            className="flex-1 bg-transparent border-none text-slate-800 placeholder-slate-400 text-sm py-2.5 focus:outline-hidden"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors text-xs font-bold text-slate-500 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        {/* Interactive Category Chips */}
        <div className="mt-8 space-y-3">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {labels[lang].filterTitle}
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  style={{
                    backgroundColor: isActive ? config.primaryColor : '#ffffff',
                    color: isActive ? '#ffffff' : '#475569',
                    borderColor: isActive ? config.primaryColor : 'rgba(226, 232, 240, 1)'
                  }}
                  className={`inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-3xs hover:translate-y-[-1px]`}
                >
                  <Icon size={14} />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid Statistics Counters */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12 md:mt-16 bg-white p-6 rounded-2xl shadow-xs border border-slate-200/50">
          <div className="text-center md:text-left space-y-1">
            <div className="text-2xl md:text-3xl font-black text-slate-900">1,280+</div>
            <div className="text-xs text-slate-500 font-semibold">{labels[lang].statUsers}</div>
          </div>
          <div className="text-center md:text-left space-y-1 md:border-l md:border-slate-100 md:pl-6">
            <div className="text-2xl md:text-3xl font-black text-slate-900">15+</div>
            <div className="text-xs text-slate-500 font-semibold">{labels[lang].statInterns}</div>
          </div>
          <div className="text-center md:text-left space-y-1 md:border-l md:border-slate-100 md:pl-6">
            <div className="text-2xl md:text-3xl font-black text-slate-900">24+</div>
            <div className="text-xs text-slate-500 font-semibold">{labels[lang].statContests}</div>
          </div>
          <div className="text-center md:text-left space-y-1 md:border-l md:border-slate-100 md:pl-6">
            <div className="text-2xl md:text-3xl font-black text-slate-900">120+</div>
            <div className="text-xs text-slate-500 font-semibold">{labels[lang].statReviews}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
