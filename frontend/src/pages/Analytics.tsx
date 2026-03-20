import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { TrendingUp, MessageSquare, Users, Send, Target } from 'lucide-react';
import { analyticsAPI } from '../services/api';

interface AnalyticsData {
  total_messages_sent: number;
  total_messages_delivered: number;
  total_messages_read: number;
  total_responses: number;
  total_conversions: number;
  response_rate: number;
  conversion_rate: number;
  messages_by_date: Array<{
    date: string;
    sent: number;
    delivered: number;
    read: number;
    responses: number;
  }>;
  messages_by_platform: Record<string, number>;
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);

  useEffect(() => {
    loadAnalytics();
  }, [days]);

  const loadAnalytics = async () => {
    try {
      const res = await analyticsAPI.get(days);
      setAnalytics(res.data);
    } catch (error) {
      console.error('Failed to load analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const platformData = analytics ? [
    { name: 'Instagram', value: analytics.messages_by_platform.instagram || 0, color: '#E4405F' },
    { name: 'TikTok', value: analytics.messages_by_platform.tiktok || 0, color: '#000000' },
  ].filter(d => d.value > 0) : [];

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-white">Analytics</h1>
          <p className="text-gray-400">Track your performance and ROI</p>
        </div>
        <select
          value={days}
          onChange={(e) => setDays(parseInt(e.target.value))}
          className="px-4 py-2.5 bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-primary" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <TrendingUp className="w-4 h-4" />
              +12%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{analytics?.total_messages_sent || 0}</p>
          <p className="text-sm text-gray-400">Messages Sent</p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-green-400" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <TrendingUp className="w-4 h-4" />
              +8%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{analytics?.response_rate || 0}%</p>
          <p className="text-sm text-gray-400">Response Rate</p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-secondary" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <TrendingUp className="w-4 h-4" />
              +5%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{analytics?.total_responses || 0}</p>
          <p className="text-sm text-gray-400">Total Responses</p>
        </div>

        <div className="glass rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-accent" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <TrendingUp className="w-4 h-4" />
              +3%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{analytics?.conversion_rate || 0}%</p>
          <p className="text-sm text-gray-400">Conversion Rate</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Messages Over Time */}
        <div className="glass rounded-xl p-5">
          <h2 className="text-lg font-heading font-semibold text-white mb-4">
            Messages Over Time
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.messages_by_date || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis 
                  dataKey="date" 
                  stroke="#94A3B8" 
                  fontSize={12}
                  tickFormatter={formatDate}
                />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1A1A2E',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#F8FAFC' }}
                  labelFormatter={formatDate}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sent"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  name="Sent"
                />
                <Line
                  type="monotone"
                  dataKey="delivered"
                  stroke="#10B981"
                  strokeWidth={2}
                  name="Delivered"
                />
                <Line
                  type="monotone"
                  dataKey="responses"
                  stroke="#EC4899"
                  strokeWidth={2}
                  name="Responses"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Platform Distribution */}
        <div className="glass rounded-xl p-5">
          <h2 className="text-lg font-heading font-semibold text-white mb-4">
            Platform Distribution
          </h2>
          <div className="h-64">
            {platformData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={platformData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1A1A2E',
                      border: '1px solid #334155',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                No data available
              </div>
            )}
          </div>
        </div>

        {/* Daily Performance */}
        <div className="glass rounded-xl p-5 lg:col-span-2">
          <h2 className="text-lg font-heading font-semibold text-white mb-4">
            Daily Performance
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.messages_by_date?.slice(-14) || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis 
                  dataKey="date" 
                  stroke="#94A3B8" 
                  fontSize={12}
                  tickFormatter={formatDate}
                />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1A1A2E',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                  labelFormatter={formatDate}
                />
                <Legend />
                <Bar dataKey="sent" fill="#7C3AED" name="Sent" radius={[4, 4, 0, 0]} />
                <Bar dataKey="delivered" fill="#10B981" name="Delivered" radius={[4, 4, 0, 0]} />
                <Bar dataKey="responses" fill="#EC4899" name="Responses" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
