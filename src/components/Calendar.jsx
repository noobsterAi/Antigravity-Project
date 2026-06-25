import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Trash2, 
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  Eye,
  X
} from 'lucide-react';

export default function Calendar({ scheduledQueue = [], onDeletePost, showToast }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedPost, setSelectedPost] = useState(null);

  // Month navigation helpers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Calendar calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayIndex = new Date(year, month, 1).getDay(); // Day of week (0-6)
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Create grid cells
  const calendarCells = [];

  // 1. Previous month filler cells
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    calendarCells.push({
      dayNum: daysInPrevMonth - i,
      isCurrentMonth: false,
      dateObj: new Date(year, month - 1, daysInPrevMonth - i)
    });
  }

  // 2. Current month cells
  for (let i = 1; i <= daysInMonth; i++) {
    calendarCells.push({
      dayNum: i,
      isCurrentMonth: true,
      dateObj: new Date(year, month, i)
    });
  }

  // 3. Next month filler cells to make 42 grid cells (6 rows * 7 days)
  const totalCells = 42;
  const remainingCells = totalCells - calendarCells.length;
  for (let i = 1; i <= remainingCells; i++) {
    calendarCells.push({
      dayNum: i,
      isCurrentMonth: false,
      dateObj: new Date(year, month + 1, i)
    });
  }

  // Filter posts for a specific date cell
  const getPostsForDate = (date) => {
    return scheduledQueue.filter(post => {
      const postDate = new Date(post.scheduleDate);
      return postDate.getDate() === date.getDate() &&
             postDate.getMonth() === date.getMonth() &&
             postDate.getFullYear() === date.getFullYear();
    });
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatFullDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="calendar-view-container">
      {/* Left side: Month Grid */}
      <div className="glass-card">
        <div className="calendar-header">
          <div className="logo-container">
            <CalendarIcon size={18} style={{ color: 'var(--accent-cyan)' }} />
            <h3 className="calendar-month-title">{monthNames[month]} {year}</h3>
          </div>
          <div className="calendar-nav-btns">
            <button onClick={handlePrevMonth} className="calendar-nav-btn">
              <ChevronLeft size={16} />
            </button>
            <button onClick={handleNextMonth} className="calendar-nav-btn">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="calendar-grid">
          {/* Weekday headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="calendar-day-label">{day}</div>
          ))}

          {/* Grid Cells */}
          {calendarCells.map((cell, idx) => {
            const postsOnDate = getPostsForDate(cell.dateObj);
            const isToday = new Date().toDateString() === cell.dateObj.toDateString();
            
            return (
              <div 
                key={idx} 
                className={`calendar-cell ${!cell.isCurrentMonth ? 'different-month' : ''} ${isToday ? 'today' : ''}`}
              >
                <span className="calendar-cell-num">{cell.dayNum}</span>
                <div className="calendar-cell-dots">
                  {postsOnDate.slice(0, 2).map(post => {
                    let dotClass = 'dot-blog';
                    if (post.contentType === 'twitter') dotClass = 'dot-twitter';
                    if (post.contentType === 'linkedin') dotClass = 'dot-linkedin';
                    
                    return (
                      <div 
                        key={post.id} 
                        className={`calendar-dot ${dotClass}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedPost(post);
                        }}
                        style={{ cursor: 'pointer' }}
                        title={post.title}
                      >
                        {post.contentType === 'twitter' ? 'X' : post.contentType === 'linkedin' ? 'LinkedIn' : 'Blog'}: {post.title}
                      </div>
                    );
                  })}
                  {postsOnDate.length > 2 && (
                    <div className="calendar-dot" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', fontSize: '0.6rem', textAlign: 'center' }}>
                      + {postsOnDate.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right side: Detailed Scheduled Queue */}
      <div className="glass-card queue-card">
        <h3 className="chart-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={18} style={{ color: 'var(--accent-cyan)' }} /> Schedule Queue
        </h3>
        
        <div className="queue-list">
          {scheduledQueue.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No posts scheduled. Go to Creator to plan content.
            </div>
          ) : (
            // Sort queue chronologically
            [...scheduledQueue]
              .sort((a, b) => new Date(a.scheduleDate) - new Date(b.scheduleDate))
              .map(post => {
                let badgeStyle = { background: 'rgba(79, 172, 254, 0.15)', color: 'var(--accent-blue)', border: '1px solid rgba(79, 172, 254, 0.2)' };
                if (post.contentType === 'twitter') {
                  badgeStyle = { background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-cyan)', border: '1px solid rgba(0, 242, 254, 0.2)' };
                } else if (post.contentType === 'linkedin') {
                  badgeStyle = { background: 'rgba(127, 0, 255, 0.15)', color: 'var(--accent-purple)', border: '1px solid rgba(127, 0, 255, 0.2)' };
                }

                return (
                  <div key={post.id} className="queue-item">
                    <div className="queue-item-meta">
                      <span className="queue-item-badge" style={badgeStyle}>
                        {post.contentType === 'twitter' ? 'Twitter/X' : post.contentType === 'linkedin' ? 'LinkedIn' : 'Blog'}
                      </span>
                      <span>{formatTime(post.scheduleDate)}</span>
                    </div>
                    <div className="queue-item-title" title={post.title}>
                      {post.title}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                      {new Date(post.scheduleDate).toLocaleDateString()}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <button 
                        onClick={() => setSelectedPost(post)} 
                        className="btn btn-secondary" 
                        style={{ width: 'auto', padding: '0.2rem 0.5rem', fontSize: '0.75rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}
                      >
                        <Eye size={12} /> View
                      </button>
                      <button 
                        onClick={() => {
                          onDeletePost(post.id);
                          showToast('Post removed from queue', 'success');
                        }}
                        className="queue-delete-btn"
                        style={{ position: 'static', background: 'transparent', padding: '0.2rem', marginLeft: 'auto' }}
                        title="Delete schedule"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
          )}
        </div>
      </div>

      {/* Selected Post Modal (Lightbox Detail Preview) */}
      {selectedPost && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 5, 8, 0.85)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2000,
          padding: '1.5rem'
        }} onClick={() => setSelectedPost(null)}>
          <div className="glass-card" style={{
            maxWidth: '600px',
            width: '100%',
            maxHeight: '85vh',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            position: 'relative'
          }} onClick={e => e.stopPropagation()}>
            <button 
              onClick={() => setSelectedPost(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              <X size={18} />
            </button>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
              <span className="queue-item-badge" style={{
                fontSize: '0.7rem',
                padding: '0.15rem 0.4rem',
                borderRadius: '4px',
                background: selectedPost.contentType === 'twitter' ? 'rgba(0, 242, 254, 0.15)' : selectedPost.contentType === 'linkedin' ? 'rgba(127, 0, 255, 0.15)' : 'rgba(79, 172, 254, 0.15)',
                color: selectedPost.contentType === 'twitter' ? 'var(--accent-cyan)' : selectedPost.contentType === 'linkedin' ? 'var(--accent-purple)' : 'var(--accent-blue)',
              }}>
                {selectedPost.contentType === 'twitter' ? 'Twitter/X Thread' : selectedPost.contentType === 'linkedin' ? 'LinkedIn' : 'Blog Article'}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                SEO: {selectedPost.seoScore}/100
              </span>
            </div>

            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 700 }}>
              {selectedPost.title}
            </h2>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)',
              padding: '0.5rem',
              background: 'rgba(0,0,0,0.15)',
              borderRadius: '6px',
              border: '1px solid var(--border-color)'
            }}>
              <Clock size={14} style={{ color: 'var(--accent-cyan)' }} />
              Scheduled for: <strong>{formatFullDate(selectedPost.scheduleDate)}</strong>
            </div>

            <div style={{
              background: 'rgba(0, 0, 0, 0.2)',
              border: '1px solid var(--border-color)',
              borderRadius: '0.5rem',
              padding: '1rem',
              fontSize: '0.9rem',
              whiteSpace: 'pre-wrap',
              maxHeight: '300px',
              overflowY: 'auto',
              color: 'var(--text-primary)',
              lineHeight: 1.6
            }}>
              {selectedPost.body}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(`Title: ${selectedPost.title}\n\n${selectedPost.body}`);
                  showToast('Copied content to clipboard', 'success');
                }}
                className="btn btn-secondary" 
                style={{ flex: 1 }}
              >
                Copy Content
              </button>
              <button 
                onClick={() => setSelectedPost(null)}
                className="btn" 
                style={{ flex: 1 }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
