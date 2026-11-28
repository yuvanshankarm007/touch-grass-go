import React, { useState } from 'react';
import { X, Send, Copy, Check, Sparkles, Flame, Share2, Grid } from 'lucide-react';
import { sound } from '../audio/sound';
import { GardenPlant, Flora } from '../../shared/types';
import confetti from 'canvas-confetti';

interface RedditPostJourneyProps {
  plant: GardenPlant;
  crop?: Flora;
  streak: number;
  onClose: () => void;
}

export const RedditPostJourney: React.FC<RedditPostJourneyProps> = ({
  plant,
  crop,
  streak,
  onClose
}) => {
  const [copiedType, setCopiedType] = useState<'grid' | 'post' | null>(null);
  const [isPosting, setIsPosting] = useState(false);
  const [postSuccess, setPostSuccess] = useState(false);

  const currentStageName = crop?.stages[plant.currentStageIndex]?.name || 'Growth Milestone';
  const totalStages = crop?.stages.length || 4;

  // Build Wordle-style emoji progress bar (e.g. 🟩🟩🟩⬜)
  const stageEmojis = Array.from({ length: totalStages }, (_, i) =>
    i <= plant.currentStageIndex ? '🟩' : '⬜'
  ).join('');

  // 1. Wordle-style spoiler-free share grid (perfect for Reddit comment threads!)
  const wordleShareGrid = `🌱 TOUCH GRASS GO • Day #${streak || 1}
🔥 Outdoor Streak: ${streak || 1} Days
🪴 ${plant.nickname}: ${stageEmojis} (${currentStageName})
💧 Subreddit Canopy: Contributed Droplet
🏆 Badge: [Certified Grass Toucher]
https://reddit.com/r/TouchGrassDev`;

  // 2. Full formatted top-level Reddit post
  const defaultTitle = `[Touch Grass Day #${streak || 1}] My ${plant.nickname} reached the "${currentStageName}" stage! 🌱`;

  const defaultBody = `### 🌿 Touch Grass Garden Journey Check-In

**Plant Nickname:** ${plant.nickname} (${crop?.name || 'Flora'} - *${crop?.scientificName || 'Botanical'}*)  
**Current Milestone:** ${currentStageName} (Stage ${plant.currentStageIndex + 1} of ${totalStages})  
**Growth Progress:** ${stageEmojis}  
**Outdoor Streak:** 🔥 ${streak || 1} Days Touching Grass  
**Sown Date:** ${plant.sownDate}  
**Last Watered:** ${plant.lastWateredDate}  

> *"${crop?.redditLore || 'Growing strong in the Reddit community garden!'}"*

---
*Logged natively using **Touch Grass GO** on Reddit Devvit Web. Step away from the screen and touch grass today! 🌱*`;

  const [postTitle, setPostTitle] = useState(defaultTitle);
  const [postContent, setPostContent] = useState(defaultBody);

  const handleCopyGrid = () => {
    sound.playClick();
    navigator.clipboard.writeText(wordleShareGrid);
    setCopiedType('grid');
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handleCopyFullPost = () => {
    sound.playClick();
    navigator.clipboard.writeText(`${postTitle}\n\n${postContent}`);
    setCopiedType('post');
    setTimeout(() => setCopiedType(null), 2500);
  };

  const handlePublishReddit = async () => {
    setIsPosting(true);
    sound.playWaterDrop();

    try {
      const res = await fetch('/api/reddit/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: postTitle,
          body: postContent
        })
      });
      const data = await res.json();

      if (data.success) {
        sound.playCatchFanfare();
        confetti({
          particleCount: 75,
          spread: 75,
          origin: { y: 0.6 }
        });
        setPostSuccess(true);
      }
    } catch {
      handleCopyFullPost();
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none">
      <div className="bg-zinc-950 border-2 border-emerald-700/80 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 relative shadow-2xl animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-md shadow-orange-950">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">Share Journey on Reddit</h3>
            <p className="text-xs text-zinc-400">Viral loop sharing for comment threads & subreddits</p>
          </div>
        </div>

        {/* 1. Wordle-Style Spoiler-Free Share Grid Box */}
        <div className="mt-4 p-4 rounded-2xl bg-zinc-900 border-2 border-emerald-600/50 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Grid className="w-3.5 h-3.5" /> Wordle-Style Reddit Comment Grid
            </span>
            <button
              onClick={handleCopyGrid}
              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition shadow-sm"
            >
              {copiedType === 'grid' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copiedType === 'grid' ? 'Copied Grid!' : 'Copy Grid'}</span>
            </button>
          </div>

          <pre className="text-xs text-zinc-200 font-mono bg-black/60 p-3 rounded-xl border border-zinc-800 whitespace-pre-wrap leading-relaxed">
            {wordleShareGrid}
          </pre>
        </div>

        {/* 2. Full Top-Level Reddit Post Section */}
        <div className="mt-4 space-y-2 text-xs">
          <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px] block">
            Top-Level Subreddit Post Title:
          </label>
          <input
            type="text"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl px-3 py-2 text-xs text-white font-medium focus:outline-none focus:border-emerald-500"
          />

          <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px] block pt-1">
            Markdown Body with Live Care Stats:
          </label>
          <textarea
            rows={5}
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl p-3 text-xs text-zinc-300 font-mono focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
          />
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex gap-2">
          <button
            onClick={handleCopyFullPost}
            className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-bold text-xs uppercase tracking-wider rounded-xl border border-zinc-700 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            {copiedType === 'post' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedType === 'post' ? 'Copied Full Post!' : 'Copy Full Post'}</span>
          </button>

          <button
            onClick={handlePublishReddit}
            disabled={isPosting}
            className="flex-1 py-3 bg-gradient-to-r from-orange-600 via-amber-600 to-emerald-600 hover:from-orange-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-orange-950 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Send className="w-4 h-4" />
            <span>{postSuccess ? 'Published! 🎉' : 'Publish to Reddit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
