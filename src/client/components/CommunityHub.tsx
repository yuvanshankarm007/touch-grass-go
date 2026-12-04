import React, { useState, useEffect } from 'react';
import { MapPin, MessageSquare, Users, Trophy, Sparkles, Dna, ShieldAlert } from 'lucide-react';
import { PlantSpottingsFeed } from './PlantSpottingsFeed';
import { ExpeditionChat } from './ExpeditionChat';
import { PlantClubs } from './PlantClubs';
import { BotanicalCompetitions } from './BotanicalCompetitions';
import { GreenhouseAlchemist } from './GreenhouseAlchemist';
import { BlightRaid } from './BlightRaid';
import { PlantSpotting, ChatMessage, PlantClubGroup, BotanicalCompetition, GardenPlant } from '../../shared/types';
import { sound } from '../audio/sound';
import { useI18n } from '../i18n/I18nContext';

interface CommunityHubProps {
  username: string;
  currentCoords: { lat: number; lng: number };
  metersWalked: number;
  unlockedIds?: string[];
  onAddHybridToGarden?: (plant: GardenPlant) => void;
}

type CommunitySection = 'spottings' | 'chat' | 'clubs' | 'competitions' | 'alchemist' | 'raid';
const VALID_SECTIONS: readonly CommunitySection[] = ['spottings', 'chat', 'clubs', 'competitions', 'alchemist', 'raid'];

export const CommunityHub: React.FC<CommunityHubProps> = ({
  username,
  currentCoords,
  metersWalked,
  unlockedIds = [],
  onAddHybridToGarden
}) => {
  const { t } = useI18n();
  const [activeSection, setActiveSection] = useState<CommunitySection>(() => {
    if (typeof window !== 'undefined') {
      const param = new URLSearchParams(window.location.search).get('section') as CommunitySection | null;
      if (param && VALID_SECTIONS.includes(param)) return param;
    }
    return 'spottings';
  });

  // Pre-seeded realistic Spottings Feed
  const [spottings, setSpottings] = useState<PlantSpotting[]>([
    {
      id: 'spot-1',
      userId: 'user_botanical_beast',
      username: 'u/BotanicalBeast',
      floraId: 'monstera',
      floraName: 'Monstera Deliciosa',
      variant: 'Variegated',
      photoUrl:
        'data:image/svg+xml;utf8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340"><defs><linearGradient id="bg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#052e16"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="600" height="340" fill="url(#bg1)"/><circle cx="300" cy="170" r="115" fill="#10b981" opacity="0.16"/><path d="M300 55 C215 55 165 130 175 215 C225 250 285 265 300 285 C315 265 375 250 425 215 C435 130 385 55 300 55 Z" fill="#10b981"/><path d="M235 135 L295 145 L235 165 Z M365 135 L305 145 L365 165 Z M225 185 L295 190 L235 210 Z M375 185 L305 190 L365 210 Z" fill="#ecfdf5" opacity="0.75"/><text x="24" y="312" fill="#6ee7b7" font-family="monospace" font-size="16" font-weight="bold">FIELD SNAP • MONSTERA VARIEGATED • 13.0852°N</text></svg>'
        ),
      notes: 'Discovered a stunning Variegated specimen growing along the park perimeter wall! Leaves are thriving in filtered sunlight.',
      coords: { lat: 13.0852, lng: 80.2731, locationName: 'Victoria Park Walk' },
      upvotes: 38,
      hasUpvoted: false,
      createdAt: '2026-11-29T10:15:00Z',
      sharedToReddit: true
    },
    {
      id: 'spot-2',
      userId: 'user_chlorophyll_queen',
      username: 'u/ChlorophyllQueen',
      floraId: 'ghostorchid',
      floraName: 'Ghost Orchid',
      variant: 'Mirage',
      photoUrl:
        'data:image/svg+xml;utf8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340"><defs><linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#090d16"/></linearGradient></defs><rect width="600" height="340" fill="url(#bg2)"/><circle cx="300" cy="160" r="120" fill="#c084fc" opacity="0.2"/><path d="M300 70 C275 110 215 115 210 165 C255 170 285 195 300 260 C315 195 345 170 390 165 C385 115 325 110 300 70 Z" fill="#e9d5ff"/><circle cx="300" cy="145" r="16" fill="#a855f7"/><text x="24" y="312" fill="#d8b4fe" font-family="monospace" font-size="16" font-weight="bold">FIELD SNAP • GHOST ORCHID MIRAGE • 13.0811°N</text></svg>'
        ),
      notes: 'NO WAY!! Hatched an ultra-rare Spectral Mirage Ghost Orchid after completing my 2km morning walk! Check the purple aura glow.',
      coords: { lat: 13.0811, lng: 80.2688, locationName: 'High Canopy Trail' },
      upvotes: 94,
      hasUpvoted: true,
      createdAt: '2026-11-29T08:30:00Z',
      sharedToReddit: true
    },
    {
      id: 'spot-3',
      userId: 'user_succulent_sage',
      username: 'u/SucculentSage',
      floraId: 'snakeplant',
      floraName: 'Snake Plant',
      variant: 'Chrome',
      notes: 'Found wild Sansevieria thriving in direct sidewalk sunlight. Perfectly drought resistant.',
      coords: { lat: 13.0845, lng: 80.2715, locationName: 'East Avenue Streetway' },
      upvotes: 19,
      hasUpvoted: false,
      createdAt: '2026-11-29T07:12:00Z',
      sharedToReddit: false
    }
  ]);

  // Pre-seeded Live Chat
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      channelId: 'global',
      userId: 'user_botanical_beast',
      username: 'u/BotanicalBeast',
      text: 'Good morning explorers! Today is Day #18 of the Reddit Daily Challenge. Who is heading out to touch grass?',
      createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString()
    },
    {
      id: 'msg-2',
      channelId: 'global',
      userId: 'user_chlorophyll_queen',
      username: 'u/ChlorophyllQueen',
      text: 'Just completed 2.4 km on the East Trail! Hatched my spore incubator into a Ghost Orchid ✨',
      createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString()
    },
    {
      id: 'msg-3',
      channelId: 'local',
      userId: 'user_succulent_sage',
      username: 'u/SucculentSage',
      text: 'Anyone within 3km of Victoria Park? There are 3 wild spawns around the botanical hydration stop right now!',
      createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString()
    }
  ]);

  // Pre-seeded Clubs (Open vs Invite-Only)
  const [groups, setGroups] = useState<PlantClubGroup[]>([
    {
      id: 'club-1',
      name: 'Urban Foragers Guild',
      description: 'Public community of city hikers identifying edible herbs, vegetables, and sidewalk foliage.',
      isPrivate: false,
      ownerId: 'user_botanical_beast',
      ownerName: 'u/BotanicalBeast',
      icon: '🌿',
      membersCount: 128,
      totalMetersWalked: 42500,
      totalSpeciesFound: 10,
      isMember: true
    },
    {
      id: 'club-2',
      name: 'Succulent & Arid Explorers',
      description: 'Focusing on drought-tolerant succulents, cacti, and desert botanicals.',
      isPrivate: false,
      ownerId: 'user_succulent_sage',
      ownerName: 'u/SucculentSage',
      icon: '🌵',
      membersCount: 84,
      totalMetersWalked: 28100,
      totalSpeciesFound: 8,
      isMember: false
    },
    {
      id: 'club-3',
      name: 'Mirage Spore Seekers',
      description: 'Invite-only elite expedition hunting the rarest Deluge variants (Shadow, Chrome & Mirage).',
      isPrivate: true,
      inviteCode: 'MIRAGE26',
      ownerId: 'user_chlorophyll_queen',
      ownerName: 'u/ChlorophyllQueen',
      icon: '🔮',
      membersCount: 16,
      totalMetersWalked: 64200,
      totalSpeciesFound: 10,
      isMember: false
    }
  ]);

  const [activeClubId, setActiveClubId] = useState<string>('club-1');

  // Pre-seeded Active Competitions
  const [competitions, setCompetitions] = useState<BotanicalCompetition[]>([
    {
      id: 'comp-1',
      title: 'Weekend 5K Green Stride',
      category: 'distance',
      description: 'Walk the most distance outdoors in the real world to hatch spores and discover wild plants.',
      targetMetric: 'Meters Walked',
      endsInHours: 14,
      rewardBadge: 'Golden Trail Blazer 🥇',
      rewardXp: 500,
      leaderboard: [
        { rank: 1, username: 'u/ChlorophyllQueen', score: 6420, unit: 'm' },
        { rank: 2, username: 'u/BotanicalBeast', score: 4850, unit: 'm' },
        { rank: 3, username: username || 'NatureLover', score: metersWalked || 2150, unit: 'm', isCurrentUser: true },
        { rank: 4, username: 'u/SucculentSage', score: 1820, unit: 'm' },
        { rank: 5, username: 'u/PothosPal', score: 1410, unit: 'm' }
      ]
    },
    {
      id: 'comp-2',
      title: 'Mirage & Shadow Bounty Hunt',
      category: 'variant_hunt',
      description: 'Earn points by discovering and catching rare Deluge variants (Variegated, Chrome, Shadow, Mirage).',
      targetMetric: 'Bounty Points',
      endsInHours: 42,
      rewardBadge: 'Master Harvester Trophy 🏆',
      rewardXp: 800,
      leaderboard: [
        { rank: 1, username: 'u/BotanicalBeast', score: 320, unit: 'pts' },
        { rank: 2, username: 'u/ChlorophyllQueen', score: 280, unit: 'pts' },
        { rank: 3, username: 'u/SucculentSage', score: 190, unit: 'pts' },
        { rank: 4, username: username || 'NatureLover', score: 140, unit: 'pts', isCurrentUser: true }
      ]
    },
    {
      id: 'comp-3',
      title: 'Subreddit Canopy Water Race',
      category: 'watering',
      description: 'Clubs compete to contribute the most daily water droplets to bloom the 500-drop Snoo Blossom.',
      targetMetric: 'Water Droplets',
      endsInHours: 68,
      rewardBadge: 'Emerald Canopy Crest 🌿',
      rewardXp: 400,
      leaderboard: [
        { rank: 1, username: 'Urban Foragers Guild', score: 142, unit: 'drops' },
        { rank: 2, username: 'Succulent & Arid Explorers', score: 98, unit: 'drops' },
        { rank: 3, username: 'Mirage Spore Seekers', score: 86, unit: 'drops' }
      ]
    }
  ]);

  // Sync with Devvit Redis backend on mount
  useEffect(() => {
    async function loadCommunityData() {
      try {
        const [spotRes, chatRes, groupRes] = await Promise.all([
          fetch('/api/spottings').then((r) => r.json()).catch(() => null),
          fetch('/api/chat/messages?channelId=global').then((r) => r.json()).catch(() => null),
          fetch('/api/groups').then((r) => r.json()).catch(() => null)
        ]);

        if (spotRes?.success && Array.isArray(spotRes.spottings) && spotRes.spottings.length > 0) {
          setSpottings((prev) => {
            const serverIds = new Set(spotRes.spottings.map((s: any) => s.id));
            const uniqueLocal = prev.filter((s) => !serverIds.has(s.id));
            return [...spotRes.spottings, ...uniqueLocal];
          });
        }

        if (chatRes?.success && Array.isArray(chatRes.messages) && chatRes.messages.length > 0) {
          setMessages((prev) => {
            const serverIds = new Set(chatRes.messages.map((m: any) => m.id));
            const uniqueLocal = prev.filter((m) => !serverIds.has(m.id));
            return [...uniqueLocal, ...chatRes.messages];
          });
        }

        if (groupRes?.success && Array.isArray(groupRes.groups) && groupRes.groups.length > 0) {
          setGroups((prev) => {
            const serverIds = new Set(groupRes.groups.map((g: any) => g.id));
            const uniqueLocal = prev.filter((g) => !serverIds.has(g.id));
            return [...groupRes.groups, ...uniqueLocal];
          });
        }
      } catch (err) {
        console.warn('Community server data fetch fallback to local:', err);
      }
    }
    loadCommunityData();
  }, []);

  // Handlers
  const handleAddSpotting = async (newSpotting: Omit<PlantSpotting, 'id' | 'upvotes' | 'createdAt'>) => {
    const spotting: PlantSpotting = {
      ...newSpotting,
      id: `spot-${Date.now()}`,
      upvotes: 1,
      hasUpvoted: true,
      createdAt: new Date().toISOString()
    };
    setSpottings([spotting, ...spottings]);

    try {
      await fetch('/api/spottings/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSpotting)
      });
    } catch (e) {
      console.warn('Offline fallback for spotting post:', e);
    }
  };

  const handleUpvoteSpotting = async (spottingId: string) => {
    setSpottings((prev) =>
      prev.map((s) => {
        if (s.id === spottingId) {
          const nextUpvoted = !s.hasUpvoted;
          return {
            ...s,
            upvotes: s.upvotes + (nextUpvoted ? 1 : -1),
            hasUpvoted: nextUpvoted
          };
        }
        return s;
      })
    );

    try {
      await fetch('/api/spottings/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spottingId })
      });
    } catch (e) {
      console.warn('Offline fallback for spotting vote:', e);
    }
  };

  const handleSendMessage = async (text: string, channelId: string) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      channelId,
      userId: 'current_user',
      username,
      text,
      createdAt: new Date().toISOString()
    };
    setMessages((prev) => [...prev, newMsg]);

    try {
      await fetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channelId, text })
      });
    } catch (e) {
      console.warn('Offline fallback for chat send:', e);
    }

    // Simulated responsive trainer reply after 2 seconds
    setTimeout(() => {
      const replies = [
        'Awesome catch! Marking that location on my map.',
        'Great progress! Keep that outdoor streak going 🔥',
        'Just added my water drop to the tree too!',
        'Has anyone checked the north greenway yet?'
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];
      const botMsg: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        channelId,
        userId: 'bot_trainer',
        username: 'u/BotanicalBeast',
        text: randomReply,
        createdAt: new Date().toISOString()
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 2000);
  };

  const handleJoinGroup = async (groupId: string, inviteCode?: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id === groupId) {
          return {
            ...g,
            membersCount: g.membersCount + 1,
            isMember: true
          };
        }
        return g;
      })
    );
    setActiveClubId(groupId);

    try {
      await fetch('/api/groups/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clubId: groupId, inviteCode })
      });
    } catch (e) {
      console.warn('Offline fallback for club join:', e);
    }
  };

  const handleCreateGroup = (
    newGroup: Omit<PlantClubGroup, 'id' | 'membersCount' | 'totalMetersWalked' | 'totalSpeciesFound' | 'isMember'>
  ) => {
    const group: PlantClubGroup = {
      ...newGroup,
      id: `club-${Date.now()}`,
      membersCount: 1,
      totalMetersWalked: metersWalked,
      totalSpeciesFound: 3,
      isMember: true
    };
    setGroups([group, ...groups]);
    setActiveClubId(group.id);
  };

  const activeClub = groups.find((g) => g.id === activeClubId);

  return (
    <div className="space-y-4">
      {/* 6-Tab Community Navigation Bar */}
      <div className="grid grid-cols-6 gap-1 p-1 bg-zinc-950 border border-emerald-900/60 rounded-2xl shadow-xl">
        <button
          onClick={() => {
            sound.playClick();
            setActiveSection('spottings');
          }}
          className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition cursor-pointer ${
            activeSection === 'spottings'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>{t('socialFeed')}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveSection('chat');
          }}
          className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition cursor-pointer ${
            activeSection === 'chat'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{t('socialChat')}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveSection('clubs');
          }}
          className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition cursor-pointer ${
            activeSection === 'clubs'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-950'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t('socialClubs')}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveSection('competitions');
          }}
          className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition cursor-pointer ${
            activeSection === 'competitions'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-950'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>{t('socialTourneys')}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveSection('alchemist');
          }}
          className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition cursor-pointer ${
            activeSection === 'alchemist'
              ? 'bg-teal-600 text-white shadow-md shadow-teal-950'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Dna className="w-3.5 h-3.5" />
          <span>{t('socialGenetics')}</span>
        </button>

        <button
          onClick={() => {
            sound.playClick();
            setActiveSection('raid');
          }}
          className={`py-2 px-1 rounded-xl text-[9px] font-black uppercase tracking-wider flex flex-col items-center gap-1 transition cursor-pointer ${
            activeSection === 'raid'
              ? 'bg-rose-600 text-white shadow-md shadow-rose-950'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>{t('socialRaid')}</span>
        </button>
      </div>

      {/* Section Content */}
      <div className="pt-1">
        {activeSection === 'spottings' && (
          <PlantSpottingsFeed
            spottings={spottings}
            onAddSpotting={handleAddSpotting}
            onUpvoteSpotting={handleUpvoteSpotting}
            currentCoords={currentCoords}
            username={username}
          />
        )}

        {activeSection === 'chat' && (
          <ExpeditionChat
            messages={messages}
            onSendMessage={handleSendMessage}
            username={username}
            activeClubName={activeClub?.name}
          />
        )}

        {activeSection === 'clubs' && (
          <PlantClubs
            groups={groups}
            onJoinGroup={handleJoinGroup}
            onCreateGroup={handleCreateGroup}
            activeClubId={activeClubId}
            onSelectActiveClub={setActiveClubId}
          />
        )}

        {activeSection === 'competitions' && (
          <BotanicalCompetitions
            competitions={competitions}
            username={username}
          />
        )}

        {activeSection === 'alchemist' && (
          <GreenhouseAlchemist
            unlockedIds={unlockedIds}
            onAddHybridToGarden={(plant) => {
              if (onAddHybridToGarden) onAddHybridToGarden(plant);
            }}
          />
        )}

        {activeSection === 'raid' && (
          <BlightRaid metersWalked={metersWalked} username={username} />
        )}
      </div>
    </div>
  );
};
