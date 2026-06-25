import React from 'react';
import { 
  BookOpen, 
  Calendar, 
  TrendingUp, 
  Activity,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

export default function Dashboard({ posts = [], scheduledQueue = [], onViewTab }) {
  // Calculations
  const totalPostsCount = posts.length;
  const queueCount = scheduledQueue.length;
  
  // Calculate average SEO score
  const avgSeoScore = totalPostsCount > 0 
    ? Math.round(posts.reduce((sum, p) => sum + (p.seoScore || 0), 0) / totalPostsCount)
    : 0;

  // Projected monthly traffic (simple compounding formula for presentation)
  const projectedTraffic = totalPostsCount > 0
    ? totalPostsCount * 145 + queueCount * 75
    : 0;

  // Render SEO Badge dynamic class
  const getSeoClass = (score) => {
    if (score >= 80) return 'trend-up';
    if (score >= 50) return 'trend-up'; // Orange/average
    return 'trend-down';
  };

  // Mock points for our custom SVG line chart (6 intervals: Mon-Sat)
  const chartPoints = [
    { label: 'Mon', traffic: 120, posts: 2 },
    { label: 'Tue', traffic: 340, posts: 4 },
    { label: 'Wed', traffic: 290, posts: 3 },
    { label: 'Thu', traffic: 510, posts: 6 },
    { label: 'Fri', traffic: 680, posts: 8 },
    { label: 'Sat', traffic: projectedTraffic || 750, posts: totalPostsCount || 10 }
  ];

  // Map data to SVG viewport (Width 600, Height 180)
  const maxTraffic = Math.max(...chartPoints.map(p => p.traffic), 1000);
  const svgWidth = 600;
  const svgHeight = 180;
  const padding = 25;

  const pointsString = chartPoints.map((p, index) => {
    const x = padding + (index * (svgWidth - padding * 2)) / (chartPoints.length - 1);
    const y = svgHeight - padding - (p.traffic * (svgHeight - padding * 2)) / maxTraffic;
    return `${x},${y}`;
  }).join(' ');

  // Create area path string by closing the path at the bottom
  const startX = padding;
  const startY = svgHeight - padding;
  const endX = svgWidth - padding;
  const endY = svgHeight - padding;
  const areaPathString = `M${startX},${startY} L${pointsString} L${endX},${endY} Z`;

  return (
    <div>
      {/* Metrics Row */}
      <div className="dashboard-grid">
        {/* Metric 1 */}
        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Total Content Created</span>
            <div className="kpi-icon" style={{ background: 'rgba(79, 172, 254, 0.1)', color: '#4facfe' }}>
              <BookOpen size={18} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{totalPostsCount}</div>
            <div className="kpi-footer">
              <span className="trend-up">
                <ArrowUpRight size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> +12%
              </span>
              <span style={{ color: 'var(--text-muted)' }}>from last week</span>
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Scheduled Queue</span>
            <div className="kpi-icon" style={{ background: 'rgba(0, 242, 254, 0.1)', color: '#00f2fe' }}>
              <Calendar size={18} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{queueCount}</div>
            <div className="kpi-footer">
              <span style={{ color: 'var(--accent-cyan)' }}>Next post today</span>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Average SEO Score</span>
            <div className="kpi-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div>
            <div className="kpi-value">{avgSeoScore}/100</div>
            <div className="kpi-footer">
              <span className={getSeoClass(avgSeoScore)}>
                {avgSeoScore >= 80 ? 'Excellent Rating' : avgSeoScore >= 50 ? 'Needs Tweaks' : 'Optimize Content'}
              </span>
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-card kpi-card">
          <div className="kpi-header">
            <span>Projected Monthly Traffic</span>
            <div className="kpi-icon" style={{ background: 'rgba(127, 0, 255, 0.1)', color: '#7f00ff' }}>
              <Activity size={18} />
            </div>
          </div>
          <div>
            <div className="kpi-value">
              {projectedTraffic.toLocaleString()} <span style={{ fontSize: '1rem', fontWeight: 400 }}>views</span>
            </div>
            <div className="kpi-footer">
              <span className="trend-up" style={{ color: 'var(--accent-cyan)' }}>
                Est. Value: ${(projectedTraffic * 0.08).toFixed(2)} / mo
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts & Feeds Row */}
      <div className="charts-row">
        {/* Custom SVG Traffic Growth Chart */}
        <div className="glass-card chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Organic Traffic Value Projection</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-time growth projection model</span>
          </div>
          <div className="chart-body">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="chart-svg">
              <defs>
                <linearGradient id="chart-gradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--accent-blue)" />
                  <stop offset="100%" stopColor="var(--accent-cyan)" />
                </linearGradient>
                <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 1, 2, 3].map((val) => {
                const y = padding + (val * (svgHeight - padding * 2)) / 3;
                return (
                  <line 
                    key={val}
                    x1={padding} 
                    y1={y} 
                    x2={svgWidth - padding} 
                    y2={y} 
                    className="chart-grid-line"
                  />
                );
              })}

              {/* Area path */}
              {totalPostsCount > 0 && (
                <path d={areaPathString} className="chart-area" />
              )}

              {/* Line path */}
              {totalPostsCount > 0 && (
                <polyline points={pointsString} className="chart-line" />
              )}

              {/* Data points dots */}
              {totalPostsCount > 0 && chartPoints.map((p, index) => {
                const x = padding + (index * (svgWidth - padding * 2)) / (chartPoints.length - 1);
                const y = svgHeight - padding - (p.traffic * (svgHeight - padding * 2)) / maxTraffic;
                return (
                  <circle 
                    key={index}
                    cx={x} 
                    cy={y} 
                    r="5" 
                    fill="var(--bg-primary)"
                    stroke="var(--accent-cyan)"
                    strokeWidth="2.5"
                    style={{ cursor: 'pointer' }}
                  />
                );
              })}

              {/* X Axis Labels */}
              {chartPoints.map((p, index) => {
                const x = padding + (index * (svgWidth - padding * 2)) / (chartPoints.length - 1);
                return (
                  <text 
                    key={index}
                    x={x} 
                    y={svgHeight - 5} 
                    fill="var(--text-muted)"
                    fontSize="9"
                    textAnchor="middle"
                  >
                    {p.label}
                  </text>
                );
              })}
            </svg>

            {totalPostsCount === 0 && (
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: '0.5rem',
                background: 'rgba(8, 9, 12, 0.5)'
              }}>
                <Sparkles size={24} style={{ color: 'var(--accent-cyan)' }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Create content to initialize traffic projection models.
                </span>
                <button 
                  onClick={() => onViewTab('creator')}
                  className="btn" 
                  style={{ width: 'auto', padding: '0.4rem 1rem', fontSize: '0.8rem', marginTop: '0.5rem' }}
                >
                  Generate Content
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recent Generated Content Feed */}
        <div className="glass-card feed-card">
          <h3 className="chart-title">Recent Activity Log</h3>
          <div className="feed-list">
            {posts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                No publishing actions logged yet.
              </div>
            ) : (
              posts.slice(0, 5).map((post) => (
                <div key={post.id} className="feed-item">
                  <div 
                    className="feed-platform"
                    style={{
                      color: post.contentType === 'twitter' ? 'var(--accent-cyan)' : post.contentType === 'linkedin' ? 'var(--accent-purple)' : 'var(--accent-blue)',
                      background: post.contentType === 'twitter' ? 'rgba(0, 242, 254, 0.08)' : post.contentType === 'linkedin' ? 'rgba(127, 0, 255, 0.08)' : 'rgba(79, 172, 254, 0.08)'
                    }}
                  >
                    {post.contentType === 'twitter' ? 'X' : post.contentType === 'linkedin' ? 'In' : 'B'}
                  </div>
                  <div className="feed-details">
                    <div className="feed-title">{post.title || 'Untitled Post'}</div>
                    <div className="feed-time">
                      Score: {post.seoScore}/100 • {new Date(post.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
