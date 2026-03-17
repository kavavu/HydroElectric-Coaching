/**
 * HydroElite Coaching - Public Sessions Page
 * Displays all swimming sessions in a clean grid with skill-level badges
 */
import { useState, useEffect } from 'react';
import { sessionsApi } from '../utils/api';
import { whatsappActions } from '../utils/whatsapp';
import { CardGridSkeleton } from '../components/Skeleton';

/**
 * Session Card Component
 */
const SessionCard = ({ session }) => {
  const getLevelColor = (level) => {
    const colors = {
      'Beginner': {
        badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        icon: 'text-emerald-400',
        gradient: 'from-emerald-500/10 to-teal-500/10',
      },
      'Intermediate': {
        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        icon: 'text-amber-400',
        gradient: 'from-amber-500/10 to-orange-500/10',
      },
      'Advanced': {
        badge: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
        icon: 'text-rose-400',
        gradient: 'from-rose-500/10 to-pink-500/10',
      },
    };
    return colors[level] || {
      badge: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
      icon: 'text-slate-400',
      gradient: 'from-slate-500/10 to-gray-500/10',
    };
  };

  const levelStyle = getLevelColor(session.level);

  return (
    <div className="group relative bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden hover:border-cyan-500/30 transition-all duration-300 hover:-translate-y-1">
      {/* Card Header with Gradient */}
      <div className={`h-32 bg-gradient-to-br ${levelStyle.gradient} flex items-center justify-center relative overflow-hidden`}>
        {/* Decorative pattern */}
        <div className="absolute inset-0 opacity-30">
          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0 50 Q 25 30 50 50 T 100 50" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-white/20" />
            <path d="M0 60 Q 25 40 50 60 T 100 60" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-white/20" />
          </svg>
        </div>
        
        {/* Level Icon */}
        <div className={`relative z-10 ${levelStyle.icon}`}>
          <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
          </svg>
        </div>

        {/* Level Badge */}
        <div className="absolute top-4 right-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${levelStyle.badge}`}>
            {session.level}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6">
        {/* Title & Price */}
        <div className="flex justify-between items-start gap-4 mb-3">
          <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors">
            {session.name}
          </h3>
          <div className="text-right">
            <p className="text-cyan-400 font-bold">KSh {Number(session.price).toLocaleString()}</p>
            <p className="text-slate-500 text-xs">per session</p>
          </div>
        </div>

        {/* Description */}
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">
          {session.description || 'Professional swimming coaching with certified instructors.'}
        </p>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{session.duration_minutes || 60} min</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>Max {session.max_participants || 10}</span>
          </div>
        </div>

        {/* Schedule */}
        <div className="flex items-start gap-2 text-slate-400 text-sm mb-5 p-3 bg-white/5 rounded-xl">
          <svg className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="line-clamp-2">{session.schedule}</span>
        </div>

        {/* CTA Button */}
        <button
          onClick={() => whatsappActions.bookSession(session)}
          className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          Book via WhatsApp
        </button>
      </div>
    </div>
  );
};

/**
 * Filter Button Component
 */
const FilterButton = ({ label, active, onClick, count }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
      active
        ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/25'
        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10 border border-white/10'
    }`}
  >
    {label}
    {count !== undefined && (
      <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${active ? 'bg-white/20' : 'bg-white/10'}`}>
        {count}
      </span>
    )}
  </button>
);

/**
 * Main Public Sessions Page
 */
const PublicSessions = () => {
  const [sessions, setSessions] = useState([]);
  const [filteredSessions, setFilteredSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');

  // Fetch sessions on mount
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        setLoading(true);
        const data = await sessionsApi.getAll();
        setSessions(data.sessions || []);
        setFilteredSessions(data.sessions || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  // Filter sessions when filter changes
  useEffect(() => {
    if (activeFilter === 'All') {
      setFilteredSessions(sessions);
    } else {
      setFilteredSessions(sessions.filter(s => s.level === activeFilter));
    }
  }, [activeFilter, sessions]);

  // Get unique levels and counts
  const levels = ['All', ...new Set(sessions.map(s => s.level))];
  const getLevelCount = (level) => 
    level === 'All' ? sessions.length : sessions.filter(s => s.level === level).length;

  return (
    <div className="min-h-screen">
      {/* Hero Header */}
      <section className="relative py-20 md:py-28 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/30 via-blue-950 to-slate-900" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
            Swimming <span className="text-cyan-400">Sessions</span>
          </h1>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto">
            Choose from our range of professional swimming programs designed for all skill levels. 
            From water confidence to competitive training.
          </p>
        </div>
      </section>

      {/* Sessions Grid Section */}
      <section className="py-12 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-10 justify-center">
            {levels.map((level) => (
              <FilterButton
                key={level}
                label={level}
                active={activeFilter === level}
                onClick={() => setActiveFilter(level)}
                count={getLevelCount(level)}
              />
            ))}
          </div>

          {/* Loading State */}
          {loading && (
            <div className="py-8">
              <CardGridSkeleton count={6} />
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 bg-red-500/10 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Failed to Load Sessions</h3>
              <p className="text-slate-400 mb-6">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-semibold rounded-xl transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && filteredSessions.length === 0 && (
            <div className="text-center py-16">
              <div className="w-20 h-20 mx-auto mb-6 bg-white/5 rounded-full flex items-center justify-center">
                <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No Sessions Found</h3>
              <p className="text-slate-400">
                {activeFilter === 'All' 
                  ? 'There are no sessions available at the moment.' 
                  : `No ${activeFilter} sessions available.`}
              </p>
            </div>
          )}

          {/* Sessions Grid */}
          {!loading && !error && filteredSessions.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSessions.map((session) => (
                <SessionCard key={session.id} session={session} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section className="py-16 bg-slate-950/50 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="p-6">
              <div className="w-14 h-14 mx-auto mb-4 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Certified Instructors</h3>
              <p className="text-slate-400 text-sm">All our coaches are certified and experienced in teaching swimmers of all levels.</p>
            </div>
            <div className="p-6">
              <div className="w-14 h-14 mx-auto mb-4 bg-cyan-500/10 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Flexible Scheduling</h3>
              <p className="text-slate-400 text-sm">Morning, afternoon, and evening sessions available to fit your schedule.</p>
            </div>
            <div className="p-6">
              <div className="w-14 h-14 mx-auto mb-4 bg-violet-500/10 rounded-2xl flex items-center justify-center">
                <svg className="w-7 h-7 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Progress Tracking</h3>
              <p className="text-slate-400 text-sm">Regular assessments to track your improvement and adjust training accordingly.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PublicSessions;
