import React, { useState } from 'react';
import { Users, Lock, Unlock, Plus, Sparkles, Footprints, BookOpen, Key, CheckCircle2, X } from 'lucide-react';
import { PlantClubGroup } from '../../shared/types';
import { sound } from '../audio/sound';
import confetti from 'canvas-confetti';

interface PlantClubsProps {
  groups: PlantClubGroup[];
  onJoinGroup: (groupId: string, inviteCode?: string) => void;
  onCreateGroup: (group: Omit<PlantClubGroup, 'id' | 'membersCount' | 'totalMetersWalked' | 'totalSpeciesFound' | 'isMember'>) => void;
  activeClubId?: string;
  onSelectActiveClub: (groupId: string) => void;
}

export const PlantClubs: React.FC<PlantClubsProps> = ({
  groups,
  onJoinGroup,
  onCreateGroup,
  activeClubId,
  onSelectActiveClub
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinPrivateModal, setShowJoinPrivateModal] = useState<PlantClubGroup | null>(null);
  const [inputCode, setInputCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState('🌿');

  const icons = ['🌿', '🌵', '🌺', '🌲', '🍄', '🌱', '🔮', '🌾'];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    sound.playCatchFanfare();
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });

    // Generate random 6-character code for private groups
    const generatedCode = isPrivate ? Math.random().toString(36).substring(2, 8).toUpperCase() : undefined;

    onCreateGroup({
      name: name.trim(),
      description: description.trim(),
      isPrivate,
      inviteCode: generatedCode,
      ownerId: 'current_user',
      ownerName: 'You',
      icon: selectedIcon
    });

    setShowCreateModal(false);
    setName('');
    setDescription('');
  };

  const handleJoinPrivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showJoinPrivateModal) return;

    if (
      showJoinPrivateModal.inviteCode &&
      inputCode.trim().toUpperCase() !== showJoinPrivateModal.inviteCode.toUpperCase()
    ) {
      sound.playError();
      setCodeError('Incorrect invite code. Please try again!');
      return;
    }

    sound.playCatchFanfare();
    confetti({ particleCount: 50, spread: 60 });
    onJoinGroup(showJoinPrivateModal.id, inputCode.trim());
    setShowJoinPrivateModal(null);
    setInputCode('');
    setCodeError(null);
  };

  return (
    <div className="space-y-4">
      {/* Header & Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <span>Botanical Clubs & Guilds</span>
            <span className="text-[10px] font-black uppercase bg-purple-950 text-purple-300 px-2 py-0.5 rounded-full border border-purple-700">
              Multiplayer
            </span>
          </h3>
          <p className="text-xs text-zinc-400">Team up with fellow Redditors for group expeditions & raids</p>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            setShowCreateModal(true);
          }}
          className="px-3 py-1.5 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 text-white font-black text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-lg shadow-purple-950 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Create Club
        </button>
      </div>

      {/* Clubs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {groups.map((group) => {
          const isSelected = group.id === activeClubId;

          return (
            <div
              key={group.id}
              className={`p-4 rounded-3xl border transition shadow-xl flex flex-col justify-between space-y-3 ${
                isSelected
                  ? 'bg-purple-950/70 border-purple-400 shadow-purple-950/50'
                  : 'bg-zinc-900/90 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-zinc-950 border border-purple-500/50 flex items-center justify-center text-2xl shadow-inner">
                      {group.icon}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white flex items-center gap-1.5">
                        <span>{group.name}</span>
                        {group.isPrivate ? (
                          <span title="Invite Only">
                            <Lock className="w-3.5 h-3.5 text-amber-400" />
                          </span>
                        ) : (
                          <span title="Open Club">
                            <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                          </span>
                        )}
                      </h4>
                      <div className="text-[10px] text-zinc-400">{group.membersCount} Explorers Joined</div>
                    </div>
                  </div>

                  <span
                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${
                      group.isPrivate
                        ? 'bg-amber-950/80 text-amber-300 border-amber-600'
                        : 'bg-emerald-950/80 text-emerald-300 border-emerald-600'
                    }`}
                  >
                    {group.isPrivate ? 'Invite Only' : 'Open'}
                  </span>
                </div>

                <p className="text-xs text-zinc-300 mt-2.5 font-medium leading-relaxed">
                  {group.description}
                </p>

                {/* Group Stats Bar */}
                <div className="grid grid-cols-2 gap-2 mt-3 p-2 rounded-xl bg-zinc-950/80 border border-zinc-800 text-[10px] font-mono">
                  <div className="flex items-center gap-1.5 text-zinc-300">
                    <Footprints className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{(group.totalMetersWalked / 1000).toFixed(1)} km Walked</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-zinc-300">
                    <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                    <span>{group.totalSpeciesFound} Species Found</span>
                  </div>
                </div>

                {group.isPrivate && group.inviteCode && group.isMember && (
                  <div className="text-[10px] font-mono text-amber-300 mt-1.5 bg-amber-950/50 p-1.5 rounded-lg border border-amber-800 flex items-center justify-between">
                    <span>Invite Code:</span>
                    <span className="font-black tracking-widest">{group.inviteCode}</span>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-1">
                {group.isMember ? (
                  <button
                    onClick={() => {
                      sound.playClick();
                      onSelectActiveClub(group.id);
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-black uppercase tracking-wider border transition cursor-pointer flex items-center justify-center gap-1.5 ${
                      isSelected
                        ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-950'
                        : 'bg-zinc-800 text-purple-300 border-purple-800 hover:bg-zinc-700'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isSelected ? 'Active Club' : 'Select Club'}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      sound.playClick();
                      if (group.isPrivate) {
                        setShowJoinPrivateModal(group);
                      } else {
                        onJoinGroup(group.id);
                        sound.playCatchFanfare();
                        confetti({ particleCount: 40, spread: 50 });
                      }
                    }}
                    className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {group.isPrivate ? <Key className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>{group.isPrivate ? 'Enter Invite Code' : 'Join Open Club'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Club Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-purple-500 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white">Create Botanical Club</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                  Club Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Urban Fern Foragers"
                  className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl px-3 py-2 text-xs font-bold focus:border-purple-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is your club mission? (e.g. Walking weekends, sharing rare plant coordinates)"
                  rows={2}
                  className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-xl p-2.5 text-xs focus:border-purple-500 outline-none resize-none"
                  required
                />
              </div>

              {/* Icon Picker */}
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">
                  Club Emblem
                </label>
                <div className="flex gap-2">
                  {icons.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setSelectedIcon(ic)}
                      className={`w-9 h-9 rounded-xl border text-xl flex items-center justify-center cursor-pointer transition ${
                        selectedIcon === ic
                          ? 'bg-purple-950 border-purple-400 scale-110 shadow'
                          : 'bg-zinc-900 border-zinc-800'
                      }`}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Club Type: Open vs Invite-Only */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPrivate(false)}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition ${
                    !isPrivate
                      ? 'bg-emerald-950 border-emerald-500 text-emerald-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  <Unlock className="w-4 h-4" />
                  <span>Open Club</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPrivate(true)}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition ${
                    isPrivate
                      ? 'bg-amber-950 border-amber-500 text-amber-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>Invite Only</span>
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-purple-700 to-indigo-700 hover:from-purple-600 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xl cursor-pointer"
              >
                CREATE CLUB & GENERATE EMBLEM
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Join Private Club Modal */}
      {showJoinPrivateModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-zinc-950 border-2 border-amber-500 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-400" />
                <span>Join {showJoinPrivateModal.name}</span>
              </h3>
              <button
                onClick={() => {
                  setShowJoinPrivateModal(null);
                  setCodeError(null);
                }}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              This club is invite-only. Enter the 6-character code provided by a club member to join.
            </p>

            <form onSubmit={handleJoinPrivate} className="space-y-3">
              <div>
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value)}
                  placeholder="e.g. MIRAGE26"
                  maxLength={10}
                  className="w-full bg-zinc-900 border border-zinc-700 text-white font-mono text-center tracking-widest text-lg font-black rounded-xl p-3 focus:border-amber-400 outline-none uppercase"
                  required
                />
                {codeError && <p className="text-[11px] text-rose-400 mt-1 font-bold">{codeError}</p>}
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-xl cursor-pointer"
              >
                UNLOCK & JOIN CLUB
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
