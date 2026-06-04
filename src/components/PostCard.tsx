/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Calendar, Building2, ExternalLink, Heart, Eye, Star, Award, Sparkles, User, MessageSquare } from 'lucide-react';
import { Post, SiteConfig } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface PostCardProps {
  key?: string;
  post: Post;
  lang: 'ko' | 'en';
  config: SiteConfig;
  onLike: (id: string) => void;
}

export default function PostCard({ post, lang, config, onLike }: PostCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [comments, setComments] = useState<{ author: string; text: string; date: string }[]>(() => {
    // Some preloaded comments for higher fidelity
    if (post.id === 'review-1') {
      return [
        { author: '정동우', text: '비전공자인데 많은 용기가 되는 글이네요! 공유 감사합니다.', date: '2026-05-21' },
        { author: 'Sophia L.', text: 'Super helpful review! Thank you for detailing the portfolio construction.', date: '2026-05-22' }
      ];
    }
    if (post.id === 'comp-1') {
      return [
        { author: '진서하', text: '퓨처패스에서 주최하는 웹 공모전이라 꼭 신청해보고 싶네요.', date: '2026-05-24' }
      ];
    }
    return [];
  });
  const [newCommentAuthor, setNewCommentAuthor] = useState('');
  const [newCommentText, setNewCommentText] = useState('');

  const title = lang === 'ko' ? post.title_ko : post.title_en;
  const description = lang === 'ko' ? post.description_ko : post.description_en;
  const organizer = lang === 'ko' ? post.organizer_ko : post.organizer_en;
  const deadline = lang === 'ko' ? post.deadline_ko : post.deadline_en;
  const tags = lang === 'ko' ? post.tags_ko : post.tags_en;

  const categoryLabels = {
    ko: {
      internship: '인턴십/체험형',
      competition: '대회',
      review: '합격후기/리뷰'
    },
    en: {
      internship: 'Internship',
      competition: 'Competition',
      review: 'Review & Tips'
    }
  };

  const getCategoryColor = (cat: typeof post.category) => {
    switch (cat) {
      case 'internship':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'competition':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'review':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  const ctaLabel = {
    ko: {
      more: '상세 정보 및 참여 팁 보기',
      close: '상세정보 닫기',
      apply: '공식 공고 및 커뮤니티 링크',
      comment: '댓글 등록',
      writeComment: '소중한 의견이나 궁금한 점을 적어주세요.',
      targetAge: '연령대: 세',
      views: '뷰',
      likes: '추천',
      rating: '추천도',
      copied: '링크가 복사되었습니다!'
    },
    en: {
      more: 'View Details & Tips',
      close: 'Close details',
      apply: 'Official Announcement / Link',
      comment: 'Post Comment',
      writeComment: 'Ask questions or leave encouragement.',
      targetAge: 'Ages: yrs',
      views: 'Views',
      likes: 'Likes',
      rating: 'Rating',
      copied: 'Link copied!'
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentAuthor.trim() || !newCommentText.trim()) return;
    
    setComments([
      ...comments,
      {
        author: newCommentAuthor,
        text: newCommentText,
        date: new Date().toISOString().split('T')[0]
      }
    ]);
    setNewCommentAuthor('');
    setNewCommentText('');
  };

  const [copied, setCopied] = useState(false);
  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(post.url || window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const primaryBtnStyle = {
    backgroundColor: config.primaryColor
  };

  const borderPointColor = {
    borderColor: `${config.primaryColor}20`
  };

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      id={`post-card-${post.id}`}
      className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-slate-100 flex flex-col h-full"
    >
      {/* Post Thumbnail Header */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
        <img 
          src={post.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=600&q=80'} 
          alt={title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-4 left-4 flex gap-1.5 flex-wrap">
          <span className={`px-3 py-1 text-xs font-semibold rounded-full border shadow-sm ${getCategoryColor(post.category)}`}>
            {categoryLabels[lang][post.category]}
          </span>
          {post.targetAge && (
            <span className="bg-slate-950/80 backdrop-blur-xs text-white text-xs px-2.5 py-1 rounded-full font-medium">
              🔑 {post.targetAge ? `Ages ${post.targetAge}` : 'All Youth'}
            </span>
          )}
        </div>

        {post.category === 'review' && post.rating && (
          <div className="absolute bottom-4 right-4 bg-amber-500 text-white px-2 py-0.5 rounded-md font-bold text-xs flex items-center gap-1 shadow-md">
            <Star size={12} fill="currentColor" /> {post.rating}.0 / 5.0
          </div>
        )}
      </div>

      {/* Card Content Area */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Organizer / Publisher */}
          <div className="flex items-center text-xs text-slate-500 gap-1.5 mb-2 font-medium">
            <Building2 size={13} className="text-slate-400" />
            <span className="truncate">{organizer}</span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-lg text-slate-900 leading-snug mb-2.5 group-hover:text-amber-600 line-clamp-2 h-14">
            {title}
          </h3>

          {/* Description Snippet */}
          <p className="text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed">
            {description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-4">
            {tags.map((tag, i) => (
              <span key={i} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2.5 py-0.5 rounded-full transition-colors">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Footer info (Views, Likes, Button) */}
        <div>
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 mb-4">
            <div className="flex items-center gap-1.5 font-medium">
              <Calendar size={13} />
              <span>{deadline}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Eye size={12} /> {post.views}
              </span>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onLike(post.id);
                }}
                className="flex items-center gap-1 text-slate-500 hover:text-red-500 transition-colors cursor-pointer group/like"
              >
                <Heart size={12} className="group-hover/like:scale-125 transition-transform" /> {post.likes}
              </button>
            </div>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              borderColor: isExpanded ? 'rgba(148, 163, 184, 0.3)' : config.primaryColor,
              color: isExpanded ? '#475569' : '#ffffff',
              backgroundColor: isExpanded ? 'transparent' : config.primaryColor
            }}
            className="w-full text-center py-2.5 px-4 rounded-xl text-sm font-semibold transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer focus:ring-2 focus:ring-blue-100"
          >
            {isExpanded ? (
              <span>{ctaLabel[lang].close}</span>
            ) : (
              <>
                <span>{ctaLabel[lang].more}</span>
                <Sparkles size={14} className="animate-pulse" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expanded Interactive Sheet (Modal Detail with Comments) */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-slate-100 bg-slate-50 overflow-hidden"
          >
            <div className="p-5 space-y-5 text-sm">
              <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-xs space-y-3">
                <h4 className="font-bold text-slate-900 border-l-4 pl-2" style={{ borderLeftColor: config.primaryColor }}>
                  {lang === 'ko' ? '📌 세부 개요 및 참여 가이드' : '📌 Program Guide & Insights'}
                </h4>
                <p className="text-slate-700 leading-relaxed text-sm whitespace-pre-line">
                  {description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
                  <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg">
                    <Building2 size={14} style={{ color: config.primaryColor }} />
                    <div>
                      <div className="font-bold text-slate-400">{lang === 'ko' ? '기관 및 주최' : 'Organizer'}</div>
                      <div className="text-slate-800 font-medium">{organizer}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-lg">
                    <Calendar size={14} style={{ color: config.primaryColor }} />
                    <div>
                      <div className="font-bold text-slate-400">{lang === 'ko' ? '일정 및 마감' : 'Timeline'}</div>
                      <div className="text-slate-800 font-medium">{deadline}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={post.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ backgroundColor: config.primaryColor }}
                    className="inline-flex items-center gap-1.5 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-xs hover:brightness-95 transition-all text-center cursor-pointer"
                  >
                    <span>{ctaLabel[lang].apply}</span>
                    <ExternalLink size={12} />
                  </a>
                  
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 bg-slate-200/75 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer relative"
                  >
                    <span>{copied ? ctaLabel[lang].copied : (lang === 'ko' ? '🔗 공유 링크 복사' : '🔗 Copy Link')}</span>
                  </button>
                </div>
              </div>

              {/* Comments Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-slate-800">
                  <h4 className="font-bold flex items-center gap-1.5">
                    <MessageSquare size={15} style={{ color: config.primaryColor }} />
                    <span>{lang === 'ko' ? `커뮤니티 대화방 (${comments.length})` : `Community Comments (${comments.length})`}</span>
                  </h4>
                  <span className="text-xs bg-slate-200/80 text-slate-600 px-2 py-0.5 rounded-sm font-semibold">Live Realtime</span>
                </div>

                {/* Comment list */}
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {comments.length === 0 ? (
                    <p className="text-xs text-slate-400 italic py-3 text-center">
                      {lang === 'ko' ? '첫 댓글을 남겨 이 정보를 격려해 주세요!' : 'Be the first to share your thoughts!'}
                    </p>
                  ) : (
                    comments.map((comment, index) => (
                      <div key={index} className="bg-white p-3 rounded-lg border border-slate-100 shadow-3xs">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                            <User size={10} className="text-slate-400" />
                            {comment.author}
                          </span>
                          <span className="text-[10px] text-slate-400">{comment.date}</span>
                        </div>
                        <p className="text-slate-600 text-xs leading-relaxed">{comment.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add comment Form */}
                <form onSubmit={handleAddComment} className="bg-white p-3 rounded-xl border border-slate-200/70 space-y-2">
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      placeholder={lang === 'ko' ? '닉네임/이름' : 'Your name'}
                      value={newCommentAuthor}
                      onChange={(e) => setNewCommentAuthor(e.target.value)}
                      className="col-span-1 text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-400"
                    />
                    <input
                      type="text"
                      required
                      placeholder={ctaLabel[lang].writeComment}
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      className="col-span-2 text-xs px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-400"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      style={{ backgroundColor: `${config.primaryColor}15`, color: config.primaryColor }}
                      className="px-3.5 py-1.5 text-[11px] font-bold rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      {ctaLabel[lang].comment}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
