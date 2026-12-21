import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Play, Plus, Tv, Youtube } from 'lucide-react';
import { useDola } from '../store/useDolaStore';
import type { KnowledgeItem } from '../types';
import { getYouTubeThumbnail, cn } from '../utils/helpers';
import { STATUS_META, t } from '../utils/i18n';
import { SpotlightCard } from '../components/ui/SpotlightCard';

interface YouTubeViewProps {
  onOpenItem: (item: KnowledgeItem) => void;
  onOpenCreateVideo: () => void;
}

export const YouTubeView: React.FC<YouTubeViewProps> = ({ onOpenItem, onOpenCreateVideo }) => {
  const { state } = useDola();
  const lang = state.language;
  const [tab, setTab] = useState<'all' | 'video' | 'channel'>('all');

  const ytItems = useMemo(() => {
    return state.items.filter((i) => {
      if (tab === 'all') return i.type === 'video' || i.type === 'channel' || Boolean(i.youtubeId);
      return i.type === tab;
    });
  }, [state.items, tab]);

  const totalMinutes = ytItems.reduce((acc, v) => acc + (v.durationMinutes || 0), 0);

  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-white">
            <Youtube className="h-6 w-6 text-rose-500" />
            {t(lang, 'مركز اليوتيوب والبرامج', 'YouTube & Media Hub')}
          </h1>
          <p className="text-xs text-slate-400">
            {t(
              lang,
              `${ytItems.length} فيديو وقناة محفوظة • إجمالي ${(totalMinutes / 60).toFixed(1)} ساعة مشاهدة متتبعة`,
              `${ytItems.length} videos & channels • ${(totalMinutes / 60).toFixed(1)}h tracked`
            )}
          </p>
        </div>
        <button
          onClick={onOpenCreateVideo}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.02]"
        >
          <Plus className="h-4 w-4" />
          {t(lang, 'حفظ فيديو / قناة', 'Save Video / Channel')}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {[
          { id: 'all', ar: 'الكل', en: 'All Media', Icon: Play },
          { id: 'video', ar: 'فيديوهات', en: 'Videos', Icon: Youtube },
          { id: 'channel', ar: 'قنوات وبرامج', en: 'Channels', Icon: Tv },
        ].map(({ id, ar, en, Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id as typeof tab)}
            className={cn(
              'flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all',
              tab === id
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-200'
                : 'border-white/10 bg-white/[0.04] text-slate-400 hover:text-white'
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {t(lang, ar, en)}
          </button>
        ))}
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {ytItems.map((video, idx) => (
          <motion.div
            key={video.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <SpotlightCard
              onClick={() => onOpenItem(video)}
              spotlightColor="rgba(244,63,94,0.22)"
              className="flex h-full flex-col overflow-hidden"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
                {video.youtubeId ? (
                  <img
                    src={getYouTubeThumbnail(video.youtubeId)}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-950 to-slate-950">
                    <Youtube className="h-12 w-12 text-rose-500/60" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-90 transition-opacity hover:bg-black/15">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/95 text-white shadow-xl">
                    <Play className="ms-0.5 h-5 w-5 fill-current" />
                  </div>
                </div>
                {video.durationMinutes && (
                  <span className="absolute bottom-2 end-2 flex items-center gap-1 rounded-md bg-black/80 px-2 py-0.5 font-mono text-[10px] text-white">
                    <Clock className="h-3 w-3" /> {video.durationMinutes}m
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
                  <div className="h-full bg-rose-500" style={{ width: `${video.progress}%` }} />
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-rose-300">
                    {video.channelName || 'YouTube'}
                  </span>
                  <span
                    className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                    style={{
                      color: STATUS_META[video.status].color,
                      backgroundColor: STATUS_META[video.status].bg,
                    }}
                  >
                    {lang === 'ar' ? STATUS_META[video.status].labelAr : STATUS_META[video.status].labelEn}
                  </span>
                </div>
                <h3 className="line-clamp-2 text-sm font-bold text-white">{video.title}</h3>
                <p className="mt-1.5 line-clamp-2 flex-1 text-xs text-slate-400">{video.summary}</p>
              </div>
            </SpotlightCard>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
