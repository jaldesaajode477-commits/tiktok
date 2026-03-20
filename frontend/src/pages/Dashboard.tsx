import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Send,
  MessageSquare,
  Users,
  TrendingUp,
  ArrowUpRight,
  Plus,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { analyticsAPI, accountsAPI, campaignsAPI } from '../services/api';

interface DashboardStats {
  total_messages_sent: number;
  response_rate: number;
  conversion_rate: number;
  active_campaigns: number;
  total_contacts: number;
  recent_activity: Array<{
    id: number;
    contact_name: string;
    username: string;
    content: string;
    status: string;
    platform: string;
    created_at: string;
  }>;
}

interface AccountStatus {
  tiktok: { connected: boolean; username: string | null };
  instagram: { connected: boolean; username: string | null };
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [accounts, setAccounts] = useState<AccountStatus | null>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, accountsRes, campaignsRes, analyticsRes] = await Promise.all([
        analyticsAPI.getDashboard(),
        accountsAPI.getStatus(),
        campaignsAPI.getAll({ status: 'active' }),
        analyticsAPI.get(7),
      ]);

      setStats(statsRes.data);
      setAccounts(accountsRes.data);
      setCampaigns(campaignsRes.data.slice(0, 5));
      
      // Format chart data
      const formattedData = analyticsRes.data.messages_by_date.map((item: any) => ({
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sent: item.sent,
        responses: item.responses,
      }));
      setChartData(formattedData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    return platform === 'instagram' ? '📸' : '🎵';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'text-green-400';
      case 'delivered':
        return 'text-blue-400';
      case 'read':
        return 'text-purple-400';
      case 'failed':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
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
          <h1 className="text-2xl font-heading font-bold text-white">Dashboard</h1>
          <p className="text-gray-400">Welcome back! Here's your overview.</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/campaigns?new=true"
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all glow-primary-hover"
          >
            <Plus className="w-4 h-4" />
            New Campaign
          </Link>
        </div>
      </div>

      {/* Platform Connection Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center text-2xl">
              📸
            </div>
            <div>
              <p className="text-white font-medium">Instagram</p>
              <p className="text-sm text-gray-400">
                {accounts?.instagram?.connected
                  ? `@${accounts.instagram.username}`
                  : 'Not connected'}
              </p>
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm ${
              accounts?.instagram?.connected
                ? 'bg-green-500/20 text-green-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {accounts?.instagram?.connected ? 'Connected' : 'Disconnected'}
          </div>
        </div>

        <div className="glass rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center text-2xl">
              🎵
            </div>
            <div>
              <p className="text-white font-medium">TikTok</p>
              <p className="text-sm text-gray-400">
                {accounts?.tiktok?.connected
                  ? `@${accounts.tiktok.username}`
                  : 'Not connected'}
              </p>
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm ${
              accounts?.tiktok?.connected
                ? 'bg-green-500/20 text-green-400'
                : 'bg-red-500/20 text-red-400'
            }`}
          >
            {accounts?.tiktok?.connected ? 'Connected' : 'Disconnected'}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
              <Send className="w-5 h-5 text-primary" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              12%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{stats?.total_messages_sent || 0}</p>
          <p className="text-sm text-gray-400">Messages Sent</p>
        </div>

        <div className="glass rounded-xl p-5 animate-fade-in stagger-1">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-secondary" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              8%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{stats?.response_rate || 0}%</p>
          <p className="text-sm text-gray-400">Response Rate</p>
        </div>

        <div className="glass rounded-xl p-5 animate-fade-in stagger-2">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-accent" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              5%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{stats?.conversion_rate || 0}%</p>
          <p className="text-sm text-gray-400">Conversion Rate</p>
        </div>

        <div className="glass rounded-xl p-5 animate-fade-in stagger-3">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <span className="flex items-center text-green-400 text-sm">
              <ArrowUpRight className="w-4 h-4" />
              15%
            </span>
          </div>
          <p className="text-2xl font-bold text-white">{stats?.total_contacts || 0}</p>
          <p className="text-sm text-gray-400">Total Contacts</p>
        </div>
      </div>

      {/* Chart & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 glass rounded-xl p-5">
          <h2 className="text-lg font-heading font-semibold text-white mb-4">
            Messages Overview (Last 7 Days)
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1A1A2E',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: '#F8FAFC' }}
                />
                <Line
                  type="monotone"
                  dataKey="sent"
                  stroke="#7C3AED"
                  strokeWidth={2}
                  dot={{ fill: '#7C3AED' }}
                  name="Sent"
                />
                <Line
                  type="monotone"
                  dataKey="responses"
                  stroke="#EC4899"
                  strokeWidth={2}
                  dot={{ fill: '#EC4899' }}
                  name="Responses"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass rounded-xl p-5">
          <h2 className="text-lg font-heading font-semibold text-white mb-4">
            Recent Activity
          </h2>
          <div className="space-y-3">
            {stats?.recent_activity?.length ? (
              stats.recent_activity.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-3 rounded-lg bg-surface-light"
                >
                  {getStatusIcon(activity.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">
                      {activity.contact_name}
                    </p>
                    <p className="text-xs text-gray-400 truncate">
                      {activity.content}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {getPlatformIcon(activity.platform)}
                      </span>
                      <span className={`text-xs ${getStatusColor(activity.status)}`}>
                        {activity.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-sm text-center py-8">
                No recent activity
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Active Campaigns */}
      <div className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-semibold text-white">Active Campaigns</h2>
          <Link
            to="/campaigns"
            className="text-sm text-primary hover:text-primary-light transition-colors"
          >
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {campaigns.length ? (
            campaigns.map((campaign) => (
              <Link
                key={campaign.id}
                to={`/campaigns/${campaign.id}`}
                className="p-4 rounded-lg bg-surface-light hover:bg-surface-light/80 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white font-medium truncate">
                    {campaign.name}
                  </span>
                  <span className="text-lg">{getPlatformIcon(campaign.platform)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 capitalize">{campaign.campaign_type}</span>
                  <span className="text-primary">{campaign.messages_sent} sent</span>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full text-center py-8">
              <p className="text-gray-400 mb-4">No active campaigns</p>
              <Link
                to="/campaigns?new=true"
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all"
              >
                <Plus className="w-4 h-4" />
                Create Campaign
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
