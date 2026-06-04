/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Settings, FileText, Palette, Globe, RefreshCcw, Save, Trash2, Edit, Plus, Check, Search, Share2, AlertCircle, LogOut
} from 'lucide-react';
import { Post, SiteConfig, PostCategory } from '../types';

interface AdminDashboardProps {
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
  config: SiteConfig;
  setConfig: React.Dispatch<React.SetStateAction<SiteConfig>>;
  lang: 'ko' | 'en';
  onReset: () => void;
  onLogOut?: () => void;
}

export default function AdminDashboard({
  posts,
  setPosts,
  config,
  setConfig,
  lang,
  onReset,
  onLogOut
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'content' | 'theme' | 'seo' | 'database'>('content');
  
  // States for Editing/Adding posts
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [postForm, setPostForm] = useState<Partial<Post>>({
    category: 'internship',
    title_ko: '',
    title_en: '',
    description_ko: '',
    description_en: '',
    organizer_ko: '',
    organizer_en: '',
    deadline_ko: '',
    deadline_en: '',
    image: '',
    url: '',
    tags_ko: [],
    tags_en: [],
    targetAge: '14-19',
    rating: 5
  });

  const [tagInputKo, setTagInputKo] = useState('');
  const [tagInputEn, setTagInputEn] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Handle post form submissions
  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title_ko || !postForm.title_en) {
      showToast(lang === 'ko' ? '⚠️ 제목은 한글, 영어 모두 필수입니다.' : '⚠️ Title fields are required in both KO and EN.');
      return;
    }

    const tagsKoArray = tagInputKo.split(',').map(t => t.trim()).filter(Boolean);
    const tagsEnArray = tagInputEn.split(',').map(t => t.trim()).filter(Boolean);

    const postData: Post = {
      id: editingPostId || `custom-${Date.now()}`,
      category: postForm.category as PostCategory || 'internship',
      title_ko: postForm.title_ko || '',
      title_en: postForm.title_en || '',
      description_ko: postForm.description_ko || '',
      description_en: postForm.description_en || '',
      organizer_ko: postForm.organizer_ko || '',
      organizer_en: postForm.organizer_en || '',
      deadline_ko: postForm.deadline_ko || '',
      deadline_en: postForm.deadline_en || '',
      image: postForm.image || 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=600&q=80',
      url: postForm.url || 'https://futurepath.kr',
      tags_ko: tagsKoArray.length ? tagsKoArray : ['청소년', '퓨처패스'],
      tags_en: tagsEnArray.length ? tagsEnArray : ['youth', 'futurepath'],
      views: postForm.views || 10,
      likes: postForm.likes || 1,
      targetAge: postForm.targetAge || '14-19',
      rating: postForm.category === 'review' ? (postForm.rating || 5) : undefined
    };

    if (editingPostId) {
      setPosts(posts.map(p => p.id === editingPostId ? postData : p));
      showToast(lang === 'ko' ? '게시글이 완벽하게 수정되었습니다!' : 'Post updated successfully!');
    } else {
      setPosts([postData, ...posts]);
      showToast(lang === 'ko' ? '신규 게시글이 등록되었습니다!' : 'New post created successfully!');
    }

    // Reset Form
    resetPostForm();
  };

  const resetPostForm = () => {
    setEditingPostId(null);
    setPostForm({
      category: 'internship',
      title_ko: '',
      title_en: '',
      description_ko: '',
      description_en: '',
      organizer_ko: '',
      organizer_en: '',
      deadline_ko: '',
      deadline_en: '',
      image: '',
      url: '',
      tags_ko: [],
      tags_en: [],
      targetAge: '14-19',
      rating: 5
    });
    setTagInputKo('');
    setTagInputEn('');
  };

  const handleEditClick = (post: Post) => {
    setEditingPostId(post.id);
    setPostForm(post);
    setTagInputKo(post.tags_ko.join(', '));
    setTagInputEn(post.tags_en.join(', '));
    // Scroll form into view
    document.getElementById('post-editor-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteClick = (id: string) => {
    setPosts(prev => prev.filter(p => p.id !== id));
    setDeleteConfirmId(null);
    showToast(lang === 'ko' ? '선택한 게시글이 삭제되었습니다.' : 'Post deleted successfully.');
  };

  const showToast = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // Preset Colors for High Sense Theme customization
  const colors = [
    { label: 'Royal Sapphire', hex: '#2563eb' },
    { label: 'Vivid Cobalt', hex: '#1d4ed8' },
    { label: 'Luminous Sky', hex: '#3b82f6' },
    { label: 'Ocean Blue', hex: '#0284c7' },
    { label: 'Cyber Violet Blue', hex: '#6366f1' },
    { label: 'Emerald Mint', hex: '#10b981' }
  ];

  return (
    <div id="admin-dashboard" className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
      {/* Dashboard Top Header */}
      <div className="bg-slate-900 text-white p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-600 rounded-xl">
            <Settings className="animate-spin" style={{ animationDuration: '8s' }} size={22} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">
              {lang === 'ko' ? '퓨처패스 실시간 관리자 콘솔' : 'FuturePath Admin Live Console'}
            </h2>
            <p className="text-xs text-slate-400">
              {lang === 'ko' ? '웹사이트의 레이아웃, 디자인, 공고를 자유롭게 실시간 커스터마이징하세요.' : 'Live customizer for look, feel, layout copy, and youth database.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => {
              onReset();
              showToast(lang === 'ko' ? '초기 샘플 데이터로 복원 완료!' : 'Database restored with prefilled sample data!');
            }}
            className="bg-slate-850 hover:bg-slate-800 text-xs text-blue-400 border border-slate-700/80 px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
          >
            <RefreshCcw size={13} />
            <span>{lang === 'ko' ? '기본 샘플 복원' : 'Reset to Sample Data'}</span>
          </button>

          {onLogOut && (
            <button
              onClick={onLogOut}
              className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-xs text-rose-400 px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-3xs"
            >
              <LogOut size={13} />
              <span>{lang === 'ko' ? '로그아웃' : 'Log Out'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Success Banner */}
      {successMsg && (
        <div className="bg-blue-50 border-y border-blue-100 text-blue-800 text-xs font-semibold px-6 py-3.5 flex items-center justify-between animate-fade-in">
          <span className="flex items-center gap-1.5">
            <Check size={14} className="bg-blue-600 text-white p-0.5 rounded-full" />
            {successMsg}
          </span>
          <button onClick={() => setSuccessMsg('')} className="font-bold underline">Dismiss</button>
        </div>
      )}

      {/* Grid Menu Tabs */}
      <div className="grid grid-cols-4 border-b border-slate-200 divide-x divide-slate-100 bg-slate-50/50">
        <button
          onClick={() => setActiveTab('content')}
          className={`py-3.5 text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'content' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText size={16} />
          <span>{lang === 'ko' ? '공고/후기' : 'Manage Content'}</span>
        </button>
        <button
          onClick={() => setActiveTab('theme')}
          className={`py-3.5 text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'theme' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Palette size={16} />
          <span>{lang === 'ko' ? '테마 & 텍스트' : 'Visual Design'}</span>
        </button>
        <button
          onClick={() => setActiveTab('seo')}
          className={`py-3.5 text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'seo' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Share2 size={16} />
          <span>{lang === 'ko' ? 'SEO & 소셜 연동' : 'SEO & Social'}</span>
        </button>
        <button
          onClick={() => setActiveTab('database')}
          className={`py-3.5 text-xs sm:text-sm font-bold flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer transition-all ${
            activeTab === 'database' ? 'bg-white text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Settings size={16} />
          <span>{lang === 'ko' ? '연락처 & 메타' : 'General Settings'}</span>
        </button>
      </div>

      {/* Main Form Fields depending on Tabs */}
      <div className="p-6">
        
        {/* Tab 1: POSTS CONTENT CREATOR & MANAGER */}
        {activeTab === 'content' && (
          <div className="space-y-8">
            <form id="post-editor-form" onSubmit={handleSavePost} className="bg-slate-50/70 p-5 rounded-2xl border border-slate-200/60 space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <Plus size={16} className="text-blue-500" />
                  {editingPostId 
                    ? (lang === 'ko' ? `게시글 수정 중: [ID ${editingPostId}]` : `Editing Post [ID ${editingPostId}]`) 
                    : (lang === 'ko' ? '새로운 정보 등록하기' : 'Write / Register New Post')}
                </h3>
                {editingPostId && (
                  <button
                    type="button"
                    onClick={resetPostForm}
                    className="text-xs text-red-500 font-bold hover:underline"
                  >
                    {lang === 'ko' ? '작성 취소' : 'Cancel Edit'}
                  </button>
                )}
              </div>

              {/* Form Category Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'ko' ? '카테고리 구분 *' : 'Category Category *'}
                  </label>
                  <select
                    value={postForm.category}
                    onChange={(e) => setPostForm({ ...postForm, category: e.target.value as PostCategory })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300 focus:outline-hidden"
                  >
                    <option value="internship">{lang === 'ko' ? '인턴십 (Internship)' : 'Internship'}</option>
                    <option value="competition">{lang === 'ko' ? '대회 (Competition)' : 'Competition'}</option>
                    <option value="review">{lang === 'ko' ? '선배 합격 후기 / 리뷰 (Review)' : 'Community Review'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'ko' ? '대상 청소년 추천 연령 (예시: "15-18")' : 'Recommended Target Age (e.g., "15-18")'}
                  </label>
                  <input
                    type="text"
                    value={postForm.targetAge || ''}
                    onChange={(e) => setPostForm({ ...postForm, targetAge: e.target.value })}
                    placeholder="e.g. 15-19"
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Form Title Field */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    한글 제목 (Title KO) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: 카카오 주니어 개발자 여름캠프 소식"
                    value={postForm.title_ko || ''}
                    onChange={(e) => setPostForm({ ...postForm, title_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    영어 제목 (Title EN) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kakao Junior Dev Summer Camp"
                    value={postForm.title_en || ''}
                    onChange={(e) => setPostForm({ ...postForm, title_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Form Organizer Field */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    한글 주최사 / 저자 (Organizer KO)
                  </label>
                  <input
                    type="text"
                    placeholder="예: 딩스튜디오 미래재단"
                    value={postForm.organizer_ko || ''}
                    onChange={(e) => setPostForm({ ...postForm, organizer_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    영어 주최사 / 저자 (Organizer EN)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. FuturePath Foundation"
                    value={postForm.organizer_en || ''}
                    onChange={(e) => setPostForm({ ...postForm, organizer_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Form Deadline info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    한글 일정/기간 정보 (Deadline KO)
                  </label>
                  <input
                    type="text"
                    placeholder="예: 마감: 2026년 7월 15일"
                    value={postForm.deadline_ko || ''}
                    onChange={(e) => setPostForm({ ...postForm, deadline_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    영어 일정/기간 정보 (Deadline EN)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Apply by: July 15, 2026"
                    value={postForm.deadline_en || ''}
                    onChange={(e) => setPostForm({ ...postForm, deadline_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    상세 정보 및 본문 내용 한글 (Content KO)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="청소년들이 참가하여 얻게 될 혜택, 활동 내용, 핵심 장점들을 자세히 서술해주시면 좋습니다."
                    value={postForm.description_ko || ''}
                    onChange={(e) => setPostForm({ ...postForm, description_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700">
                    상세 정보 및 본문 내용 영어 (Content EN)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide in-depth instructions, student eligibility guidelines, and target benefits for English readers."
                    value={postForm.description_en || ''}
                    onChange={(e) => setPostForm({ ...postForm, description_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Tags and Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    한글 태그 리스트 (콤마 , 로 분리)
                  </label>
                  <input
                    type="text"
                    placeholder="예: 디자인, 코딩, 해커톤, 청소년추천"
                    value={tagInputKo}
                    onChange={(e) => setTagInputKo(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    영어 태그 리스트 (콤마 , 로 분리)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. design, coding, hackathon, youth"
                    value={tagInputEn}
                    onChange={(e) => setTagInputEn(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Image Configuration & URL links */}
              <div className="space-y-4 pt-1">
                <div className="border border-dashed border-slate-300 rounded-2xl p-4 bg-slate-50/50 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-850">
                        {lang === 'ko' ? '🖼️ 대표 이미지 직접 추가 및 맞춤 설정' : '🖼️ Add & Customize Cover Image'}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {lang === 'ko' ? '내 컴퓨터의 이미지 파일을 선택하거나, 아래 추천 프리셋을 선택하고 또는 URL을 입력하세요.' : 'Upload an image from your computer, choose from templates, or enter a URL below.'}
                      </p>
                    </div>
                    {postForm.image && (
                      <button
                        type="button"
                        onClick={() => setPostForm({ ...postForm, image: '' })}
                        className="text-[10px] font-bold text-red-500 hover:text-red-700 underline cursor-pointer"
                      >
                        {lang === 'ko' ? '이미지 비우기' : 'Clear Image'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    {/* Upload box & Preview */}
                    <div className="md:col-span-5 flex flex-col justify-center items-center border border-slate-200 bg-white rounded-xl p-3 min-h-[120px] relative group hover:border-purple-300 transition-colors">
                      {postForm.image ? (
                        <div className="w-full h-full flex flex-col items-center justify-center space-y-2">
                          <img
                            src={postForm.image}
                            alt="Preview"
                            className="max-h-[90px] max-w-full rounded-lg object-contain shadow-3xs"
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[9px] text-emerald-600 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                            {lang === 'ko' ? '선택 완료됨' : 'Ready'}
                          </span>
                        </div>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer space-y-1.5 p-2">
                          <span className="text-2xl">📤</span>
                          <span className="text-xs font-bold text-slate-700">
                            {lang === 'ko' ? '내 사진 파일 올리기' : 'Upload Local Image'}
                          </span>
                          <span className="text-[9px] text-slate-400">
                            {lang === 'ko' ? '클릭하여 파일 선택 (PNG, JPG)' : 'Click to browse device'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setPostForm(prev => ({ ...prev, image: reader.result as string }));
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>

                    {/* Pre-configured academic imagery templates & URL fallback */}
                    <div className="md:col-span-7 space-y-3">
                      <div>
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">
                          {lang === 'ko' ? '또는 분야별 추천 이미지 클릭 선택' : 'Or Click to select an Academic Template'}
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {[
                            { label_ko: '💻 프로그래밍', label_en: '💻 Tech & Code', url: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=600&q=80' },
                            { label_ko: '🔬 과학/연구', label_en: '🔬 Lab Science', url: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?auto=format&fit=crop&w=600&q=80' },
                            { label_ko: '🏆 정보올림피아드', label_en: '🏆 Olympiad', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80' },
                            { label_ko: '📊 기획/비즈니스', label_en: '📊 Biz Pitching', url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80' },
                            { label_ko: '🎨 디자인/아트', label_en: '🎨 Visual Design', url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=600&q=80' },
                            { label_ko: '🌍 글로벌 캠프', label_en: '🌍 Global Camp', url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80' }
                          ].map((tmpl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setPostForm({ ...postForm, image: tmpl.url })}
                              className={`p-1.5 rounded-lg border text-[10px] font-bold text-left truncate transition-all duration-150 flex items-center gap-1 cursor-pointer ${
                                postForm.image === tmpl.url 
                                  ? 'bg-purple-50 text-purple-700 border-purple-300 ring-1 ring-purple-150' 
                                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              <span>{lang === 'ko' ? tmpl.label_ko : tmpl.label_en}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-1">
                        <span className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                          {lang === 'ko' ? '또는 웹 이미지 URL 주소 직접 입력' : 'Or Paste Web Image URL Directly'}
                        </span>
                        <input
                          type="text"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={postForm.image || ''}
                          onChange={(e) => setPostForm({ ...postForm, image: e.target.value })}
                          className="w-full text-[11px] bg-white border border-slate-300 rounded-lg p-1.5 focus:ring-1 focus:ring-blue-300 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'ko' ? '원문 공식 사이트 연결 주소 (Link URL)' : 'Official Website URL (Link)'}
                    </span>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={postForm.url || ''}
                      onChange={(e) => setPostForm({ ...postForm, url: e.target.value })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Action */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetPostForm}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {lang === 'ko' ? '초기화' : 'Reset'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: config.primaryColor }}
                >
                  {editingPostId ? (lang === 'ko' ? '게시글 수정완료하기' : 'Save Changes') : (lang === 'ko' ? '새 글 등록하기' : 'Publish Post')}
                </button>
              </div>
            </form>

            {/* List of articles to manage */}
            <div>
              <h4 className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-1.5">
                <span>📂</span>
                {lang === 'ko' ? `${posts.length}개의 등록된 컨텐츠 데이터` : `Current Portal Data (${posts.length} entries)`}
              </h4>
              <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100">
                {posts.map((post) => (
                  <div key={post.id} className="p-4 bg-white hover:bg-slate-50 flex justify-between items-center gap-4 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                        <img 
                          src={post.image} 
                          alt="post thumbnail" 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm border ${
                            post.category === 'internship' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                            post.category === 'competition' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          }`}>
                            {post.category.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-400">ID: {post.id}</span>
                        </div>
                        <h5 className="font-semibold text-slate-800 text-xs sm:text-sm line-clamp-1 mt-0.5">
                          {lang === 'ko' ? post.title_ko : post.title_en}
                        </h5>
                        <p className="text-[10px] text-slate-400 truncate">
                          {lang === 'ko' ? post.organizer_ko : post.organizer_en}
                        </p>
                      </div>
                    </div>

                     <div className="flex items-center gap-1.5 animate-in fade-in duration-200">
                      <button
                        onClick={() => handleEditClick(post)}
                        className="p-1 px-2.5 rounded-lg border border-slate-200 text-slate-650 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer text-[10px] sm:text-xs font-bold flex items-center gap-1"
                      >
                        <Edit size={12} />
                        <span>{lang === 'ko' ? '수정' : 'Edit'}</span>
                      </button>

                      {deleteConfirmId === post.id ? (
                        <div className="flex gap-1 animate-in slide-in-from-right-1 duration-200">
                          <button
                            onClick={() => handleDeleteClick(post.id)}
                            className="p-1 px-2.5 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-all cursor-pointer text-[10px] sm:text-xs font-bold flex items-center gap-1 shadow-3xs"
                          >
                            <Trash2 size={12} />
                            <span>{lang === 'ko' ? '진짜 삭제' : 'Confirm'}</span>
                          </button>
                          <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="p-1 px-2.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 transition-all cursor-pointer text-[10px] sm:text-xs font-medium"
                          >
                            <span>{lang === 'ko' ? '취소' : 'Cancel'}</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirmId(post.id)}
                          className="p-1 px-2.5 rounded-lg border border-red-100 text-red-500 hover:bg-red-50 transition-colors cursor-pointer text-[10px] sm:text-xs font-bold flex items-center gap-1"
                        >
                          <Trash2 size={12} />
                          <span>{lang === 'ko' ? '삭제' : 'Del'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: BRANDING & DYNAMIC VISUAL LAYOUT CUSTOMIZER */}
        {activeTab === 'theme' && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-5">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b pb-2">
                <Palette size={16} className="text-blue-500" />
                {lang === 'ko' ? '1. 사이트 디자인 테마 설정' : '1. Theme Styling & Color Palette'}
              </h3>

              {/* Accent Color Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  {lang === 'ko' ? '포인트 색상 (Accent Color Picker, 파랑색 추천):' : 'Point Accent Color (Blue Recommended):'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                  {colors.map((color) => (
                    <button
                      key={color.hex}
                      type="button"
                      onClick={() => setConfig({ ...config, primaryColor: color.hex })}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-1.5 cursor-pointer hover:bg-slate-100 transition-all ${
                        config.primaryColor === color.hex ? 'border-amber-500 ring-2 ring-amber-100' : 'border-slate-200'
                      }`}
                    >
                      <span className="w-3.5 h-3.5 rounded-full block border shrink-0" style={{ backgroundColor: color.hex }} />
                      <span className="truncate text-[10px]">{color.label}</span>
                    </button>
                  ))}
                  <div className="flex items-center gap-1.5 border border-slate-200 p-1.5 rounded-xl bg-white">
                    <input 
                      type="color" 
                      value={config.primaryColor} 
                      onChange={(e) => setConfig({ ...config, primaryColor: e.target.value })}
                      className="w-7 h-7 rounded-md cursor-pointer border-none shrink-0"
                    />
                    <span className="text-[10px] text-slate-500 font-bold">{config.primaryColor}</span>
                  </div>
                </div>
              </div>

              {/* Font pairing choice */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {lang === 'ko' ? '폰트 페어링 설정:' : 'Font Style Selection:'}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'sans', label: lang === 'ko' ? '인터 & 산돌 고딕' : 'Inter (Default Sans)', desc: 'Inter & default modern typography' },
                    { id: 'sans-serif', label: lang === 'ko' ? '클래식 산스' : 'Classic Sans-Serif', desc: 'Sleek standard sans-serif system' },
                    { id: 'mono', label: 'Tech Space Mono', desc: 'JetBrains Code and mono accents' },
                    { id: 'display', label: 'Premium Outfit Serif', desc: 'Playfair Display heading beauty' }
                  ].map((fontOpt) => (
                    <button
                      key={fontOpt.id}
                      type="button"
                      onClick={() => setConfig({ ...config, fontFamily: fontOpt.id as any })}
                      className={`p-3 text-left rounded-xl border cursor-pointer transition-all ${
                        config.fontFamily === fontOpt.id ? 'border-blue-600 bg-white ring-2 ring-blue-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-800">{fontOpt.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{fontOpt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Layout core copy translation edits */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b pb-2">
                <Globe size={16} className="text-blue-500" />
                {lang === 'ko' ? '2. 메인 화면 언어별 타이틀 직관 편집' : '2. Hero Content Editor (Bilingual)'}
              </h3>

              {/* Brand Logo text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">사이트 로고 한글 (Logo KO)</label>
                  <input
                    type="text"
                    value={config.logoText_ko}
                    onChange={(e) => setConfig({ ...config, logoText_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">사이트 로고 영어 (Logo EN)</label>
                  <input
                    type="text"
                    value={config.logoText_en}
                    onChange={(e) => setConfig({ ...config, logoText_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Hero Title */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">히어로 문구 한글 (Hero Title KO)</label>
                  <input
                    type="text"
                    value={config.heroTitle_ko}
                    onChange={(e) => setConfig({ ...config, heroTitle_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">히어로 문구 영어 (Hero Title EN)</label>
                  <input
                    type="text"
                    value={config.heroTitle_en}
                    onChange={(e) => setConfig({ ...config, heroTitle_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Subtitles */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">히어로 설명 한글 (Hero Sub KO)</label>
                  <textarea
                    rows={2}
                    value={config.heroSubtitle_ko}
                    onChange={(e) => setConfig({ ...config, heroSubtitle_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">히어로 설명 영어 (Hero Sub EN)</label>
                  <textarea
                    rows={2}
                    value={config.heroSubtitle_en}
                    onChange={(e) => setConfig({ ...config, heroSubtitle_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">액션 버튼 한글 (CTA KO)</label>
                  <input
                    type="text"
                    value={config.ctaText_ko}
                    onChange={(e) => setConfig({ ...config, ctaText_ko: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">액션 버튼 영어 (CTA EN)</label>
                  <input
                    type="text"
                    value={config.ctaText_en}
                    onChange={(e) => setConfig({ ...config, ctaText_en: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => showToast(lang === 'ko' ? '디자인 설정값이 저장되었습니다.' : 'Theme settings synchronized.')}
                style={{ backgroundColor: config.primaryColor }}
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Save size={14} />
                <span>{lang === 'ko' ? '변경 사항 일괄 저장' : 'Save Theme & Design'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: SEO TOOLS & OPENGRAPH SOCIAL MEDIA PREVIEW MOCKUP */}
        {activeTab === 'seo' && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Form Input fields */}
              <div className="md:col-span-1 space-y-4">
                <h3 className="font-bold text-slate-800 text-sm border-b pb-2">
                  🌐 SEO 메타데이터 관리
                </h3>
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    검색엔진 노출 제목 (SEO Title)
                  </label>
                  <input
                    type="text"
                    value={config.seoTitle}
                    onChange={(e) => setConfig({ ...config, seoTitle: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    메타 사이트 설명 (Meta Description)
                  </label>
                  <textarea
                    rows={3}
                    value={config.seoDescription}
                    onChange={(e) => setConfig({ ...config, seoDescription: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-0.5">
                    핵심 검색 키워드 (Keywords)
                  </label>
                  <input
                    type="text"
                    value={config.seoKeywords}
                    onChange={(e) => setConfig({ ...config, seoKeywords: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    키워드는 콤마 , 로 분리해서 입력합니다.
                  </p>
                </div>
              </div>

              {/* Live Preview Display mock-ups */}
              <div className="md:col-span-2 space-y-5">
                <h3 className="font-bold text-slate-800 text-sm border-b pb-2 flex items-center gap-1.5">
                  <Share2 size={15} className="text-amber-500" />
                  {lang === 'ko' ? '검색 노출 및 SNS 공유 실시간 미리보기' : 'Real-time search engine & social mock-up'}
                </h3>

                {/* 1. Google SEO Search result preview */}
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                    1. Google Search Engine Appearance
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs text-slate-600 truncate flex items-center gap-1">
                      <span>https://futurepath.kr</span>
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1 rounded-xs">Secure</span>
                    </div>
                    <h4 className="text-blue-800 hover:underline font-semibold text-sm sm:text-base cursor-pointer line-clamp-1">
                      {config.seoTitle}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {config.seoDescription}
                    </p>
                  </div>
                </div>

                {/* 2. Facebook / OpenGraph SNS share bubble */}
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                    2. Social Media Share Card (KakaoTalk / Facebook Card Style)
                  </div>
                  <div className="border border-slate-200 rounded-xl overflow-hidden shadow-3xs max-w-sm">
                    <div className="h-40 bg-slate-100 relative overflow-hidden">
                      {/* Using first post image conceptually or Unsplash background */}
                      <img 
                        src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80" 
                        alt="SEO Card share banner" 
                        className="w-full h-full object-cover" 
                      />
                      <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center p-4">
                        <div className="text-center text-white space-y-1.5">
                          <div className="text-xs font-black tracking-widest uppercase text-blue-300">
                            {lang === 'ko' ? config.logoText_ko : config.logoText_en}
                          </div>
                          <div className="text-[10px] opacity-80 truncate max-w-xs">{config.contactEmail}</div>
                        </div>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-50 border-t border-slate-200/50">
                      <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                        futurepath.kr
                      </div>
                      <h4 className="font-bold text-slate-800 text-xs truncate mt-0.5">
                        {config.seoTitle}
                      </h4>
                      <p className="text-slate-500 text-[10px] line-clamp-2 mt-0.5 leading-snug">
                        {config.seoDescription}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Tab 4: CONTACT & DETAILS METADATA */}
        {activeTab === 'database' && (
          <div className="space-y-6">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b pb-2">
                📇 플랫폼 연락처 및 소셜 정보 편집
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">관리자 소통 이메일 (Email)</label>
                  <input
                    type="email"
                    value={config.contactEmail}
                    onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300 animate-pulse-once"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">GitHub 주소 (Repository Link)</label>
                  <input
                    type="text"
                    value={config.githubUrl}
                    onChange={(e) => setConfig({ ...config, githubUrl: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">인스타그램 링크 (Instagram)</label>
                  <input
                    type="text"
                    value={config.instagramUrl}
                    onChange={(e) => setConfig({ ...config, instagramUrl: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>
            </div>

            {/* 🔑 ADMIN PASSCODE CUSTOMIZATION */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b pb-2 flex items-center gap-1.5 text-blue-600">
                <span>🔑</span>
                <span>{lang === 'ko' ? '관리자 비밀번호 설정' : 'Admin Passcode Settings'}</span>
              </h3>
              <div className="max-w-md space-y-3">
                <p className="text-xs text-slate-600 leading-relaxed">
                  {lang === 'ko'
                    ? '관리자 콘솔 접근 시 사용하는 비밀번호(Passcode)를 변경합니다. 유저들이 임의로 내용을 변경하지 못하도록 나만의 비밀번호를 소중히 보관하여 설정해보세요.'
                    : 'Configure the passcode required to unlock the admin customizer. This guarantees unauthorized visitors cannot alter any portal configurations.'}
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    placeholder={lang === 'ko' ? '새 비밀번호' : 'New Passcode'}
                    id="new-admin-passcode-input"
                    className="flex-1 text-xs bg-white border border-slate-350 rounded-xl p-2.5 focus:ring-1 focus:ring-blue-300 focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('new-admin-passcode-input') as HTMLInputElement;
                      if (input && input.value.trim()) {
                        localStorage.setItem('futurepath_admin_passcode', input.value.trim());
                        input.value = '';
                        showToast(lang === 'ko' ? '관리자 비밀번호가 마취 설정되었습니다!' : 'Admin passcode successfully locked!');
                      } else {
                        showToast(lang === 'ko' ? '비밀번호를 바르게 입력해주세요.' : 'Please enter a valid passcode.');
                      }
                    }}
                    style={{ backgroundColor: config.primaryColor }}
                    className="px-4.5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer hover:opacity-90 transition-opacity"
                  >
                    {lang === 'ko' ? '설정' : 'Update'}
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-rose-50 border border-rose-100 p-5 rounded-2xl flex items-start gap-4">
              <div className="p-2 bg-rose-500 text-white rounded-xl">
                <AlertCircle size={20} />
              </div>
              <div>
                <h4 className="font-bold text-rose-900 text-sm">
                  {lang === 'ko' ? '데이터 보안 및 브라우저 보존' : 'Persistent Browser State (Local)'}
                </h4>
                <p className="text-xs text-rose-700/90 mt-1 leading-relaxed">
                  {lang === 'ko' 
                    ? '관리자가 실시간으로 커스터마이징하고 등록해둔 모든 게시물, 테마, 색상 설정, SEO 정보들은 브라우저 내의 LocalStorage 엔진에 완전히 동기화되어 영구적으로 보존됩니다. 따라서 창을 닫거나 컴퓨터를 껐다 켜도 작업 내역이 안전하게 안전하게 유지됩니다.' 
                    : 'Any custom internships, contests, color schemes, and meta descriptions are automatically written to LocalStorage and preserved across page refreshes for robust state management.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => showToast(lang === 'ko' ? '전체 구성 데이터가 로컬 스토리지에 동기화되었습니다.' : 'Portal variables locked to storage.')}
                style={{ backgroundColor: config.primaryColor }}
                className="px-6 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer shadow-sm flex items-center gap-1.5"
              >
                <Save size={14} />
                <span>{lang === 'ko' ? '설정 데이터 영구 저장' : 'Persist Setup State'}</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
