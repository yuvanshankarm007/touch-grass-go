import React, { useState } from 'react';
import { X, Send, Copy, Check, Sparkles, Flame, Share2 } from 'lucide-react';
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
  const [copied, setCopied] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [postSuccess, setPostSuccess] = useState(false);

  const currentStageName = crop?.stages[plant.currentStageIndex]?.name || 'Growth Milestone';

  const defaultTitle = `[Touch Grass Day #${streak || 1}] My ${plant.nickname} reached the "${currentStageName}" stage! 🌱`;

  const defaultBody = `### 🌿 Touch Grass Garden Journey Check-In

**Plant Nickname:** ${plant.nickname} (${crop?.name || 'Flora'} - *${crop?.scientificName || 'Botanical'}*)  
**Current Milestone:** ${currentStageName} (Stage ${plant.currentStageIndex + 1} of ${crop?.stages.length || 4})  
**Outdoor Streak:** 🔥 ${streak || 1} Days Touching Grass  
**Sown Date:** ${plant.sownDate}  
**Last Watered:** ${plant.lastWateredDate}  

> *"${crop?.redditLore || 'Growing strong in the Reddit community garden!'}"*

---
*Logged natively using **Touch Grass GO** on Reddit Devvit Web. Step away from the screen and touch grass today! 🌱*`;

  const [postTitle, setPostTitle] = useState(defaultTitle);
  const [postContent, setPostContent] = useState(defaultBody);

  const handleCopyMarkdown = () => {
    sound.playClick();
    navigator.clipboard.writeText(`${postTitle}\n\n${postContent}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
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
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 }
        });
        setPostSuccess(true);
      }
    } catch {
      handleCopyMarkdown();
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 select-none">
      <div className="bg-zinc-950 border-2 border-emerald-700/80 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative shadow-2xl animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-white shadow-md shadow-orange-950">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-white">Post Journey to Reddit</h3>
            <p className="text-xs text-zinc-400">Share your real outdoor gardening streak with the community</p>
          </div>
        </div>

        {/* Post Title Input */}
        <div className="mt-4 space-y-1.5 text-xs">
          <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px]">
            Reddit Post Title:
          </label>
          <input
            type="text"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl px-3 py-2 text-sm text-white font-medium focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Markdown Body Preview */}
        <div className="mt-3 space-y-1.5 text-xs">
          <label className="font-bold text-zinc-400 uppercase tracking-wider text-[10px]">
            Markdown Content (Auto-generated with live stats):
          </label>
          <textarea
            rows={7}
            value={postContent}
            onChange={(e) => setPostContent(e.target.value)}
            className="w-full bg-zinc-900 border border-emerald-900/60 rounded-xl p-3 text-xs text-zinc-200 font-mono focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
          />
        </div>

        {/* Recent Photo Attachment Preview if available */}
        {plant.photoHistory.length > 0 && (
          <div className="mt-3 p-3 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center gap-3">
            <img
              src={plant.photoHistory[0].photoUrl}
              alt="Attached progress"
              className="w-14 h-14 rounded-xl object-cover border border-emerald-700/60"
            />
            <div className="text-xs">
              <span className="text-[10px] uppercase font-bold text-emerald-400">Attached Photo</span>
              <div className="font-bold text-white text-[11px]">{plant.photoHistory[0].stageName}</div>
              <div className="text-[10px] text-zinc-400">{plant.photoHistory[0].date}</div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-bold text-xs uppercase tracking-wider rounded-xl border border-zinc-700 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Markdown!' : 'Copy Reddit Markdown'}</span>
          </button>

          <button
            onClick={handlePublishReddit}
            disabled={isPosting}
            className="flex-1 py-3 bg-gradient-to-r from-orange-600 via-amber-600 to-emerald-600 hover:from-orange-500 hover:to-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-orange-950 flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Send className="w-4 h-4" />
            <span>{postSuccess ? 'Published! 🎉' : 'Publish to Reddit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
