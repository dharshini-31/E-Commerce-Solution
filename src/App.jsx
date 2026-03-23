import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import { 
  LayoutDashboard, Layers, MessageSquareReply, AlertTriangle, 
  BarChart3, Settings, Search, Bell, User, ChevronUp, ChevronDown,
  TrendingUp, TrendingDown, Star, MessageSquare, AlertCircle, Play, 
  CheckCircle, ArrowRight
} from 'lucide-react';
import './App.css';

// --- Mock Data ---

const sentimentData = [
  { name: 'Jan', positive: 4000, neutral: 2400, negative: 1200 },
  { name: 'Feb', positive: 3000, neutral: 1398, negative: 1800 },
  { name: 'Mar', positive: 2000, neutral: 5800, negative: 2200 },
  { name: 'Apr', positive: 2780, neutral: 3908, negative: 1500 },
  { name: 'May', positive: 1890, neutral: 4800, negative: 2800 },
  { name: 'Jun', positive: 2390, neutral: 3800, negative: 2100 },
  { name: 'Jul', positive: 3490, neutral: 4300, negative: 1900 },
];

const resolutionData = [
  { name: 'Auto-Replied', value: 85, color: '#10b981' }, // success
  { name: 'Escalated', value: 15, color: '#ef4444' }, // danger
];

const clustersData = [
  { id: 1, name: 'Late Delivery', count: 1245, percentage: 85, tag: 'delivery' },
  { id: 2, name: 'Product Quality', count: 856, percentage: 65, tag: 'quality' },
  { id: 3, name: 'Damaged Packaging', count: 432, percentage: 40, tag: 'packaging' },
  { id: 4, name: 'Refund Request', count: 210, percentage: 25, tag: 'refund' },
];

const escalationsData = [
  { 
    id: 101, 
    customer: 'Sarah J.', 
    time: '10 mins ago', 
    title: 'Legal Threat Over Defective Item', 
    text: 'The battery exploded after 2 days of use. I demand a full refund and compensation or I will contact my lawyer.',
    tag: 'quality'
  },
  { 
    id: 102, 
    customer: 'M. Sharma', 
    time: '45 mins ago', 
    title: 'Missing Items in Order', 
    text: 'I ordered 5 items but only received 3. The box was sealed but empty space inside. Extremely disappointed.',
    tag: 'delivery'
  },
  { 
    id: 103, 
    customer: 'David W.', 
    time: '2 hours ago', 
    title: 'Wrong Color Delivered Twice', 
    text: 'This is the second time I received the red variant instead of black. Your auto-replacement system is broken.',
    tag: 'quality'
  }
];

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clusters', label: 'Review Clusters', icon: Layers },
    { id: 'auto-replies', label: 'Auto-Replies', icon: MessageSquareReply },
    { id: 'escalations', label: 'Escalations', icon: AlertTriangle },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Star size={24} strokeWidth={2.5} />
        </div>
        <h1>ReviewIQ</h1>
      </div>

      <nav className="nav-menu">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button 
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

const Topbar = () => {
  return (
    <header className="topbar">
      <div className="search-bar">
        <Search size={18} color="var(--text-muted)" />
        <input type="text" placeholder="Search reviews, clusters, or customers..." />
      </div>

      <div className="topbar-actions">
        <button className="action-btn">
          <Bell size={20} />
          <span className="badge">3</span>
        </button>
        
        <div className="profile">
          <img src="https://ui-avatars.com/api/?name=Admin+User&background=6366f1&color=fff" alt="Admin Avatar" className="avatar" />
          <div className="profile-info">
            <span className="profile-name">Alex Dept</span>
            <span className="profile-role">Store Owner</span>
          </div>
          <ChevronDown size={16} color="var(--text-muted)" style={{marginLeft: '4px'}} />
        </div>
      </div>
    </header>
  );
};

const MetricCard = ({ title, value, trend, isUp, icon: Icon, colorClass }) => (
  <div className="metric-card">
    <div className="metric-header">
      <span className="metric-title">{title}</span>
      <div className={`metric-icon ${colorClass}`}>
        <Icon size={20} />
      </div>
    </div>
    <div className="metric-value">{value}</div>
    <div className="metric-trend">
      {isUp ? <TrendingUp size={16} className="trend-up" /> : <TrendingDown size={16} className="trend-down" />}
      <span className={isUp ? 'trend-up' : 'trend-down'}>{trend}</span>
      <span>vs last month</span>
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="custom-tooltip">
        <p className="label">{`Month: ${label}`}</p>
        {payload.map((entry, index) => (
          <p key={index} className="value" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const DashboardContent = () => {
  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h2>Overview Intelligence</h2>
          <p>Real-time analysis of multi-platform customer feedback</p>
        </div>
        <div className="period-selector">
          <button className="period-btn">7D</button>
          <button className="period-btn active">30D</button>
          <button className="period-btn">3M</button>
          <button className="period-btn">YTD</button>
        </div>
      </div>

      {/* Top Metrics Grid */}
      <div className="metrics-grid">
        <MetricCard 
          title="Total Aggregated Reviews" 
          value="12,482" 
          trend="+14.5%" 
          isUp={true} 
          icon={MessageSquare} 
          colorClass="blue" 
        />
        <MetricCard 
          title="Auto-Resolved" 
          value="85.2%" 
          trend="+5.2%" 
          isUp={true} 
          icon={CheckCircle} 
          colorClass="green" 
        />
        <MetricCard 
          title="Critical Escalations" 
          value="342" 
          trend="-12.1%" 
          isUp={false} 
          icon={AlertCircle} 
          colorClass="red" 
        />
        <MetricCard 
          title="Global Sentiment Score" 
          value="7.8/10" 
          trend="+0.4" 
          isUp={true} 
          icon={Star} 
          colorClass="purple" 
        />
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Sentiment Trend Analysis</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sentimentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPositive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorNegative" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" tick={{fill: 'var(--text-muted)'}} axisLine={false} tickLine={false} />
                <YAxis stroke="var(--text-muted)" tick={{fill: 'var(--text-muted)'}} axisLine={false} tickLine={false} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorPositive)" />
                <Area type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorNegative)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">AI Resolution Status</h3>
          </div>
          <div className="chart-container" style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <ResponsiveContainer width="100%" height="80%">
              <PieChart>
                <Pie
                  data={resolutionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {resolutionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip 
                  contentStyle={{ background: 'rgba(10, 10, 15, 0.95)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: '#fff' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div style={{display: 'flex', gap: '1.5rem', marginTop: '1rem'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <div style={{width: '10px', height: '10px', borderRadius: '50%', background: '#10b981'}}></div>
                <span style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Auto-Replied (85%)</span>
              </div>
              <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <div style={{width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444'}}></div>
                <span style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>Escalated (15%)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column List Section */}
      <div className="dashboard-row">
        {/* Left: Clusters */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Top Review Clusters</h3>
            <button className="btn btn-outline" style={{display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.25rem 0.75rem'}}>
              View All <ArrowRight size={14} />
            </button>
          </div>
          <div className="cluster-list">
            {clustersData.map(cluster => (
              <div key={cluster.id} className="cluster-item">
                <div className="cluster-info">
                  <div className="cluster-name">
                    {cluster.name}
                    <span className={`tag tag-${cluster.tag}`}>{cluster.tag}</span>
                  </div>
                  <span className="cluster-count">{cluster.count} reviews</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{width: `${cluster.percentage}%`}}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Escalations */}
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title" style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              Real-Time Escalations
              <span style={{background: 'var(--danger-bg)', color: 'var(--danger)', padding: '0.1rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem'}}>3 Action Required</span>
            </h3>
          </div>
          <div className="escalation-list">
            {escalationsData.map(escalation => (
              <div key={escalation.id} className="escalation-item">
                <AlertCircle className="escalation-icon" size={20} />
                <div className="escalation-content">
                  <div className="escalation-header">
                    <span className="escalation-title">{escalation.title}</span>
                    <span className="escalation-time">{escalation.time}</span>
                  </div>
                  <p className="escalation-text">{escalation.text}</p>
                  <div className="escalation-actions">
                    <button className="btn btn-primary">Reply Personally</button>
                    <button className="btn btn-outline">Assign to Support</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

// --- More Mock Data ---

const platformsData = [
  { name: 'Amazon', value: 4500, color: '#FF9900' },
  { name: 'Shopify', value: 3200, color: '#95BF47' },
  { name: 'Google', value: 2100, color: '#4285F4' },
  { name: 'Flipkart', value: 2682, color: '#2874F0' },
];

const emotionData = [
  { subject: 'Satisfaction', A: 120, B: 110, fullMark: 150 },
  { subject: 'Engagement', A: 98, B: 130, fullMark: 150 },
  { subject: 'Trust', A: 86, B: 130, fullMark: 150 },
  { subject: 'Frustration', A: 25, B: 40, fullMark: 150 },
  { subject: 'Excitement', A: 110, B: 90, fullMark: 150 },
];

const autoReplyRules = [
  { id: 1, cluster: 'Late Delivery', trigger: 'Delivery delay > 3 days', response: 'We apologize for the delay in your shipment. Our logistics team is working to resolve this. A 10% discount has been applied to your next order.' },
  { id: 2, cluster: 'Refund Inquiry', trigger: 'Keywords: refund, money back', response: 'Standard refund processing takes 5-7 business days. You can track your refund status in the My Orders section.' },
  { id: 3, cluster: 'Product Setup', trigger: 'Keywords: how to, manual', response: 'You can find the setup guide and video tutorials at reviewiq.ai/setup. Let us know if you need further help!' },
];

const platformIntegrations = [
  { id: 1, name: 'Amazon US', status: 'Connected', lastSync: '2 mins ago', icon: '📦' },
  { id: 2, name: 'Shopify Store', status: 'Connected', lastSync: '15 mins ago', icon: '🛍️' },
  { id: 3, name: 'Google Reviews', status: 'Error', lastSync: '2 hours ago', icon: '🔍' },
  { id: 4, name: 'Flipkart', status: 'Connected', lastSync: '5 mins ago', icon: '🛒' },
];

// --- New Components ---

const ClustersContent = () => (
  <div className="dashboard-content">
    <div className="dashboard-header">
      <div className="dashboard-title">
        <h2>Smart Review Clusters</h2>
        <p>AI-grouped feedback based on semantic similarity</p>
      </div>
      <button className="btn btn-primary">+ New Manual Cluster</button>
    </div>
    
    <div className="metrics-grid">
      {clustersData.map(cluster => (
        <div key={cluster.id} className="panel">
          <div className="panel-header">
            <h3 className="panel-title">{cluster.name}</h3>
            <span className={`tag tag-${cluster.tag}`}>{cluster.tag}</span>
          </div>
          <div style={{fontSize: '1.5rem', fontWeight: 'bold', margin: '0.5rem 0'}}>{cluster.count}</div>
          <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem'}}>
            Confidence Score: <span style={{color: 'var(--success)'}}>94%</span>
          </p>
          <div className="progress-bar" style={{marginBottom: '1rem'}}>
            <div className="progress-fill" style={{width: `${cluster.percentage}%`}}></div>
          </div>
          <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>
            "Product arrived 4 days late, box was crushed but item was okay."
          </div>
        </div>
      ))}
    </div>
  </div>
);

const AutoRepliesContent = () => (
  <div className="dashboard-content">
    <div className="dashboard-header">
      <div className="dashboard-title">
        <h2>Auto-Response Center</h2>
        <p>Manage AI response templates and automation rules</p>
      </div>
      <div style={{display: 'flex', gap: '1rem'}}>
        <span style={{display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem'}}>
          <div style={{width: 12, height: 12, borderRadius: '50%', background: 'var(--success)'}}></div> System Active
        </span>
      </div>
    </div>

    <div className="panel">
      <table style={{width: '100%', borderCollapse: 'collapse'}}>
        <thead>
          <tr style={{textAlign: 'left', borderBottom: 'var(--glass-border)'}}>
            <th style={{padding: '1rem', color: 'var(--text-muted)'}}>CLUSTER</th>
            <th style={{padding: '1rem', color: 'var(--text-muted)'}}>TRIGGER CONDITION</th>
            <th style={{padding: '1rem', color: 'var(--text-muted)'}}>RESPONSE TEMPLATE</th>
            <th style={{padding: '1rem', color: 'var(--text-muted)'}}>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {autoReplyRules.map(rule => (
            <tr key={rule.id} style={{borderBottom: 'var(--glass-border)'}}>
              <td style={{padding: '1rem', fontWeight: 500}}>{rule.cluster}</td>
              <td style={{padding: '1rem', fontSize: '0.85rem'}}>{rule.trigger}</td>
              <td style={{padding: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', maxWidth: '300px'}}>
                {rule.response}
              </td>
              <td style={{padding: '1rem'}}>
                <span style={{color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600}}>LIVE</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

const EscalationsContent = () => (
  <div className="dashboard-content">
    <div className="dashboard-header">
      <div className="dashboard-title">
        <h2>Critical Escalation Queue</h2>
        <p>High-priority issues requiring personal intervention</p>
      </div>
      <div style={{display: 'flex', gap: '1rem'}}>
         <button className="btn btn-outline">Filter: Unresolved</button>
         <button className="btn btn-outline">Export CSV</button>
      </div>
    </div>

    <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
      {escalationsData.map(esc => (
        <div key={esc.id} className="panel" style={{borderLeft: '4px solid var(--danger)'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem'}}>
            <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
              <div style={{width: 40, height: 40, borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <User size={20} />
              </div>
              <div>
                <div style={{fontWeight: 600}}>{esc.customer}</div>
                <div style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>{esc.time} • Order #ORD-9921</div>
              </div>
            </div>
            <span className={`tag tag-${esc.tag}`}>{esc.tag}</span>
          </div>
          <h4 style={{marginBottom: '0.5rem'}}>{esc.title}</h4>
          <p style={{color: 'var(--text-secondary)', marginBottom: '1.5rem'}}>{esc.text}</p>
          <div style={{display: 'flex', gap: '1rem'}}>
            <button className="btn btn-primary">Open Conversation</button>
            <button className="btn btn-outline">Dismiss</button>
            <button className="btn btn-outline">Flag as Spam</button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const AnalyticsContent = () => (
  <div className="dashboard-content">
    <div className="dashboard-header">
      <div className="dashboard-title">
        <h2>Advanced Analytics</h2>
        <p>Deep dive into customer sentiment and behavior</p>
      </div>
    </div>

    <div className="metrics-grid">
       <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Platform Distribution</h3>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" />
                <YAxis stroke="var(--text-muted)" />
                <RechartsTooltip contentStyle={{background: '#13141c', border: 'none', borderRadius: '8px'}} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {platformsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
       </div>

       <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">Emotion Analysis</h3>
          </div>
          <div className="chart-container" style={{display: 'flex', justifyContent: 'center'}}>
            {/* Replaced with a simpler bar chart for variety since radar chart is complex to style perfectly here */}
             <ResponsiveContainer width="100%" height="100%">
              <BarChart data={emotionData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="subject" type="category" stroke="var(--text-muted)" width={100} />
                <RechartsTooltip contentStyle={{background: '#13141c', border: 'none'}} />
                <Bar dataKey="A" fill="var(--accent-primary)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
       </div>
    </div>

    <div className="panel">
      <div className="panel-header">
        <h3 className="panel-title">Keyword Sentiment Cloud</h3>
      </div>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: '0.75rem', padding: '1rem'}}>
        {['expensive', 'fast shipping', 'broken', 'high quality', 'worth it', 'bad service', 'user friendly', 'noisy', 'eco-friendly'].map(kw => (
          <span key={kw} style={{
            padding: '0.5rem 1rem', 
            borderRadius: 'var(--radius-full)', 
            background: kw.includes('fast') || kw.includes('quality') || kw.includes('worth') ? 'var(--success-bg)' : kw.includes('broken') || kw.includes('bad') ? 'var(--danger-bg)' : 'var(--bg-secondary)',
            color: kw.includes('fast') || kw.includes('quality') || kw.includes('worth') ? 'var(--success)' : kw.includes('broken') || kw.includes('bad') ? 'var(--danger)' : 'var(--text-secondary)',
            fontSize: kw.length > 8 ? '1rem' : '0.8rem',
            fontWeight: 600
          }}>
            {kw}
          </span>
        ))}
      </div>
    </div>
  </div>
);

const SettingsContent = () => (
  <div className="dashboard-content">
    <div className="dashboard-header">
      <div className="dashboard-title">
        <h2>System Settings</h2>
        <p>Configure platform integrations and AI behavioral models</p>
      </div>
    </div>

    <div className="dashboard-row">
      <div className="panel">
        <h3 className="panel-title" style={{marginBottom: '1.5rem'}}>Platform Integrations</h3>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          {platformIntegrations.map(plat => (
            <div key={plat.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)'}}>
              <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                <span style={{fontSize: '1.5rem'}}>{plat.icon}</span>
                <div>
                  <div style={{fontWeight: 500}}>{plat.name}</div>
                  <div style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Last sync: {plat.lastSync}</div>
                </div>
              </div>
              <span style={{fontSize: '0.8rem', color: plat.status === 'Connected' ? 'var(--success)' : 'var(--danger)', fontWeight: 600}}>
                {plat.status}
              </span>
            </div>
          ))}
          <button className="btn btn-outline" style={{marginTop: '1rem'}}>+ Add New Platform</button>
        </div>
      </div>

      <div className="panel">
        <h3 className="panel-title" style={{marginBottom: '1.5rem'}}>AI Governance</h3>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1.5rem'}}>
          <div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
              <span style={{fontSize: '0.9rem', fontWeight: 500}}>Auto-Response Confidence Threshold</span>
              <span style={{color: 'var(--accent-primary)'}}>85%</span>
            </div>
            <input type="range" style={{width: '100%', accentColor: 'var(--accent-primary)'}} defaultValue="85" />
          </div>
          
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <div style={{fontWeight: 500, fontSize: '0.9rem'}}>Escalate Negative Sentiment</div>
              <div style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Automatically flag reviews with sentiment {'<'} 3/10</div>
            </div>
            <div style={{width: 40, height: 20, background: 'var(--accent-primary)', borderRadius: 20, position: 'relative'}}>
              <div style={{width: 16, height: 16, background: '#fff', borderRadius: '50%', position: 'absolute', right: 2, top: 2}}></div>
            </div>
          </div>

          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <div style={{fontWeight: 500, fontSize: '0.9rem'}}>Multi-Language Support</div>
              <div style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Translate and analyze non-English reviews</div>
            </div>
            <div style={{width: 40, height: 20, background: 'var(--bg-secondary)', borderRadius: 20, position: 'relative'}}>
              <div style={{width: 16, height: 16, background: '#fff', borderRadius: '50%', position: 'absolute', left: 2, top: 2}}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <DashboardContent />;
      case 'clusters': return <ClustersContent />;
      case 'auto-replies': return <AutoRepliesContent />;
      case 'escalations': return <EscalationsContent />;
      case 'analytics': return <AnalyticsContent />;
      case 'settings': return <SettingsContent />;
      default: return <DashboardContent />;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="main-content">
        <Topbar />
        {renderContent()}
      </div>
    </div>
  );
};

export default App;
