import { useState, useEffect, useRef } from 'react';
import { Bell, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface FarsightReminder {
  id: string;
  prediction_id: string;
  remind_at: string;
  topic?: string;
}

interface RecentVideo {
  id: string;
  subject_name: string;
  tier: string;
  created_at: string;
}

interface CreditBalance {
  balance: number;
  tier: string;
}

function formatRelativeTime(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'yesterday';
  return `${diffDays}d ago`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function NotificationCenter() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [reminders, setReminders] = useState<FarsightReminder[]>([]);
  const [recentVideos, setRecentVideos] = useState<RecentVideo[]>([]);
  const [creditBalance, setCreditBalance] = useState<CreditBalance | null>(null);
  const [badgeCount, setBadgeCount] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const fetchNotifications = async () => {
    if (!user) return;

    const { data: remindersData } = await supabase
      .from('farsight_reminders')
      .select(`
        id,
        prediction_id,
        remind_at,
        farsight_predictions (
          topic
        )
      `)
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .order('remind_at', { ascending: true })
      .limit(5);

    if (remindersData) {
      const formattedReminders = remindersData.map((r: any) => ({
        id: r.id,
        prediction_id: r.prediction_id,
        remind_at: r.remind_at,
        topic: r.farsight_predictions?.topic
      }));
      setReminders(formattedReminders);
      setBadgeCount(formattedReminders.length);
    }

    const { data: videosData } = await supabase
      .from('videos')
      .select('id, subject_name, tier, created_at')
      .eq('user_email', user.email)
      .order('created_at', { ascending: false })
      .limit(5);

    if (videosData) {
      setRecentVideos(videosData);
    }

    const { data: credits } = await supabase
      .from('credit_balance')
      .select('balance, tier')
      .eq('user_id', user.id)
      .maybeSingle();

    if (credits) {
      setCreditBalance(credits);
    } else {
      setCreditBalance(null);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  useEffect(() => {
    if (!localStorage.getItem('vb_bell_seen')) {
      const timer = setTimeout(() => {
        setShowTooltip(true);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, []);


  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const handleCancelReminder = async (reminderId: string) => {
    await supabase
      .from('farsight_reminders')
      .update({ status: 'cancelled' })
      .eq('id', reminderId);

    fetchNotifications();
  };

  const navigateToPricing = () => {
    window.history.pushState({}, '', '/pricing');
    window.dispatchEvent(new PopStateEvent('popstate'));
    setIsOpen(false);
  };

  if (!user) return null;

  return (
    <>
      <div style={{ position: 'relative' }}>
        <button
          onClick={() => {
            setShowTooltip(false);
            localStorage.setItem('vb_bell_seen', 'true');
            setIsOpen(!isOpen);
          }}
          className="relative p-2 text-gray-300 hover:text-white transition-colors"
          aria-label="Notifications"
        >
          <Bell className={`w-5 h-5 ${showTooltip ? 'animate-pulse' : ''}`} />
          {badgeCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {badgeCount}
            </span>
          )}
        </button>
        {showTooltip && (
          <div
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: '0',
              zIndex: 300,
              background: '#0e7490',
              color: 'white',
              borderRadius: '8px',
              padding: '12px 14px',
              minWidth: '220px',
              maxWidth: '260px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
            }}
          >
            <div style={{ fontWeight: 600, fontSize: '13px' }}>
              🔔 Reminders & Activity
            </div>
            <div style={{ opacity: 0.85, fontSize: '11px', marginTop: '4px' }}>
              Track your Farsight reminders, recent videos, and credits
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
                localStorage.setItem('vb_bell_seen', 'true');
              }}
              style={{
                marginTop: '10px',
                display: 'block',
                width: '100%',
                background: 'white',
                color: '#0e7490',
                fontWeight: 600,
                fontSize: '11px',
                padding: '4px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
                border: 'none'
              }}
            >
              Got it ✓
            </button>
          </div>
        )}
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/60"
            style={{ zIndex: 199 }}
            onClick={() => setIsOpen(false)}
          />
          <div
            ref={panelRef}
            className="bg-[#0a0f1a] border-l border-white/10 shadow-2xl overflow-y-auto"
            style={{ position: 'fixed', top: 0, right: 0, height: '100vh', width: '380px', zIndex: 200 }}
          >
          <div className="sticky top-0 bg-[#0a0f1a] border-b border-white/10 p-4 flex items-center justify-between">
            <h2 className="font-heading font-bold text-lg text-white">Notifications</h2>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-6">
            <section>
              <h3 className="font-semibold text-sm text-gray-400 mb-3 flex items-center gap-2">
                <span>🔔</span> Upcoming Reminders
              </h3>
              {reminders.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No upcoming reminders</p>
              ) : (
                <div className="space-y-2">
                  {reminders.map((reminder) => (
                    <div
                      key={reminder.id}
                      className="bg-white/5 rounded-lg p-3 border border-white/10 hover:border-cyan-500/30 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-sm font-medium text-white line-clamp-2 flex-1">
                          {reminder.topic || 'Prediction'}
                        </p>
                        <button
                          onClick={() => handleCancelReminder(reminder.id)}
                          className="text-xs text-gray-400 hover:text-red-400 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                      <p className="text-xs text-cyan-400">
                        {formatDate(reminder.remind_at)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h3 className="font-semibold text-sm text-gray-400 mb-3 flex items-center gap-2">
                <span>🎬</span> Recent Videos
              </h3>
              {recentVideos.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No recent videos</p>
              ) : (
                <div className="space-y-2">
                  {recentVideos.map((video) => (
                    <div
                      key={video.id}
                      className="bg-white/5 rounded-lg p-3 border border-white/10"
                    >
                      <p className="text-sm font-medium text-white mb-1">
                        {video.subject_name}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span className="capitalize">{video.tier} tier</span>
                        <span>{formatRelativeTime(video.created_at)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h3 className="font-semibold text-sm text-gray-400 mb-3 flex items-center gap-2">
                <span>⚡</span> Credit Balance
              </h3>
              {creditBalance ? (
                <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-lg p-4 border border-cyan-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-2xl font-bold text-white">
                        {creditBalance.balance} credits
                      </p>
                      <p className="text-xs text-gray-400 capitalize">{creditBalance.tier}</p>
                    </div>
                  </div>
                  <button
                    onClick={navigateToPricing}
                    className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold rounded-lg hover:scale-105 transition-transform"
                  >
                    Get More Credits
                  </button>
                </div>
              ) : (
                <div className="bg-white/5 rounded-lg p-4 border border-white/10 text-center">
                  <p className="text-sm text-gray-400 mb-3">0 credits</p>
                  <button
                    onClick={navigateToPricing}
                    className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-sm font-semibold rounded-lg hover:scale-105 transition-transform"
                  >
                    Get More Credits
                  </button>
                </div>
              )}
            </section>
          </div>
        </div>
        </>
      )}
    </>
  );
}
