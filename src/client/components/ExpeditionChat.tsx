import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Users, Sparkles, MapPin, Smile, Check } from 'lucide-react';
import { ChatMessage } from '../../shared/types';
import { sound } from '../audio/sound';

interface ExpeditionChatProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, channelId: string) => void;
  username: string;
  activeClubName?: string;
}

export const ExpeditionChat: React.FC<ExpeditionChatProps> = ({
  messages,
  onSendMessage,
  username,
  activeClubName
}) => {
  const [activeChannel, setActiveChannel] = useState<'global' | 'local' | 'club'>('global');
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeChannel]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sound.playClick();
    onSendMessage(inputText.trim(), activeChannel);
    setInputText('');
  };

  const filteredMessages = messages.filter((m) => {
    if (activeChannel === 'club') return m.channelId === 'club';
    if (activeChannel === 'local') return m.channelId === 'local';
    return m.channelId === 'global' || !m.channelId;
  });

  const quickPhrases = [
    '🌿 Anyone near the botanical gardens right now?',
    '✨ Just caught a Variegated Monstera in AR!',
    '💧 Contributed my daily droplet to the 500-drop tree!',
    '🚶 1.5 km walked today towards the Fern spore hatch!'
  ];

  return (
    <div className="flex flex-col h-[520px] rounded-3xl bg-zinc-950 border-2 border-emerald-900/60 shadow-2xl overflow-hidden">
      {/* Channel Switcher Header */}
      <div className="p-3 border-b border-emerald-900/50 bg-emerald-950/70 backdrop-blur-md flex items-center justify-between">
        <div className="flex gap-1.5 text-xs">
          <button
            onClick={() => {
              sound.playClick();
              setActiveChannel('global');
            }}
            className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
              activeChannel === 'global'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow'
                : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
            }`}
          >
            #global-trail
          </button>

          <button
            onClick={() => {
              sound.playClick();
              setActiveChannel('local');
            }}
            className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
              activeChannel === 'local'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow'
                : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
            }`}
          >
            #local-radar (5km)
          </button>

          {activeClubName && (
            <button
              onClick={() => {
                sound.playClick();
                setActiveChannel('club');
              }}
              className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border transition cursor-pointer ${
                activeChannel === 'club'
                  ? 'bg-purple-600 text-white border-purple-400 shadow'
                  : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
              }`}
            >
              👥 {activeClubName}
            </button>
          )}
        </div>

        <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live Chat</span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3 overflow-y-auto space-y-3">
        {filteredMessages.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            No messages in this channel yet. Say hello to fellow explorers!
          </div>
        ) : (
          filteredMessages.map((msg) => {
            const isMe = msg.username === username;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-zinc-400 px-1">
                  <span className={`font-bold ${isMe ? 'text-emerald-400' : 'text-zinc-300'}`}>
                    {isMe ? 'You' : msg.username}
                  </span>
                  <span>•</span>
                  <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div
                  className={`max-w-[85%] p-2.5 rounded-2xl text-xs leading-relaxed shadow ${
                    isMe
                      ? 'bg-emerald-700 text-white rounded-tr-none'
                      : 'bg-zinc-900 border border-emerald-950 text-zinc-200 rounded-tl-none'
                  }`}
                >
                  <p>{msg.text}</p>

                  {/* Attachment Card if present */}
                  {msg.attachment && (
                    <div className="mt-2 p-2 rounded-xl bg-black/40 border border-white/20 flex items-center gap-2">
                      {msg.attachment.photoUrl ? (
                        <img src={msg.attachment.photoUrl} alt="attachment" className="w-8 h-8 rounded-lg object-cover" />
                      ) : (
                        <span className="text-base">🌱</span>
                      )}
                      <div className="text-[10px] font-bold text-white truncate">
                        {msg.attachment.title}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Phrase Pills */}
      <div className="px-3 py-1.5 bg-zinc-900/60 border-t border-zinc-800 flex gap-1.5 overflow-x-auto scrollbar-none">
        {quickPhrases.map((phrase, idx) => (
          <button
            key={idx}
            onClick={() => {
              sound.playClick();
              onSendMessage(phrase, activeChannel);
            }}
            className="px-2.5 py-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-[10px] text-zinc-300 hover:text-white shrink-0 cursor-pointer transition"
          >
            {phrase}
          </button>
        ))}
      </div>

      {/* Message Input Bar */}
      <form onSubmit={handleSend} className="p-3 bg-zinc-950 border-t border-emerald-900/60 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Message #${activeChannel === 'club' ? activeClubName : activeChannel}...`}
          className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:border-emerald-500 outline-none"
        />

        <button
          type="submit"
          className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg cursor-pointer transition active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
