import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Plus,
  Search,
  Play,
  Pause,
  Trash2,
  Edit,
  Send,
  Users,
} from 'lucide-react';
import { campaignsAPI } from '../services/api';

interface Campaign {
  id: number;
  name: string;
  description: string | null;
  platform: string;
  campaign_type: string;
  status: string;
  message_template: string | null;
  daily_limit: number;
  monthly_limit: number;
  messages_sent: number;
  created_at: string;
}

export default function Campaigns() {
  const [searchParams] = useSearchParams();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(searchParams.get('new') === 'true');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterPlatform, setFilterPlatform] = useState<string>('');
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    platform: 'instagram',
    campaign_type: 'outreach',
    message_template: '',
    daily_limit: 50,
    monthly_limit: 1000,
  });
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    loadCampaigns();
  }, [filterStatus, filterPlatform]);

  const loadCampaigns = async () => {
    try {
      const params: any = {};
      if (filterStatus) params.status = filterStatus;
      if (filterPlatform) params.platform = filterPlatform;
      
      const res = await campaignsAPI.getAll(params);
      setCampaigns(res.data);
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      await campaignsAPI.create(formData);
      setShowModal(false);
      setFormData({
        name: '',
        description: '',
        platform: 'instagram',
        campaign_type: 'outreach',
        message_template: '',
        daily_limit: 50,
        monthly_limit: 1000,
      });
      loadCampaigns();
    } catch (error) {
      console.error('Failed to create campaign:', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      if (status === 'active') {
        await campaignsAPI.start(id);
      } else if (status === 'paused') {
        await campaignsAPI.pause(id);
      }
      loadCampaigns();
    } catch (error) {
      console.error('Failed to update campaign:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this campaign?')) return;
    
    try {
      await campaignsAPI.delete(id);
      loadCampaigns();
    } catch (error) {
      console.error('Failed to delete campaign:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-gray-500/20 text-gray-400',
      active: 'bg-green-500/20 text-green-400',
      paused: 'bg-yellow-500/20 text-yellow-400',
      completed: 'bg-blue-500/20 text-blue-400',
      failed: 'bg-red-500/20 text-red-400',
    };
    return colors[status] || colors.draft;
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <span className="text-lg">📸</span>;
      case 'tiktok':
        return <span className="text-lg">🎵</span>;
      default:
        return <span className="text-lg">📱</span>;
    }
  };

  const filteredCampaigns = campaigns.filter(campaign =>
    campaign.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-white">Campaigns</h1>
          <p className="text-gray-400">Manage your outreach and promotional campaigns</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all glow-primary-hover"
        >
          <Plus className="w-4 h-4" />
          New Campaign
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary transition-colors"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2.5 bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value="">All Status</option>
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="completed">Completed</option>
        </select>
        <select
          value={filterPlatform}
          onChange={(e) => setFilterPlatform(e.target.value)}
          className="px-4 py-2.5 bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value="">All Platforms</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="both">Both</option>
        </select>
      </div>

      {/* Campaign Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : filteredCampaigns.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCampaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="glass rounded-xl p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getPlatformIcon(campaign.platform)}
                  <div>
                    <h3 className="font-medium text-white">{campaign.name}</h3>
                    <p className="text-xs text-gray-400 capitalize">
                      {campaign.campaign_type}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(campaign.status)}`}>
                  {campaign.status}
                </span>
              </div>
              
              {campaign.description && (
                <p className="text-sm text-gray-400 mb-3 line-clamp-2">
                  {campaign.description}
                </p>
              )}
              
              <div className="flex items-center gap-4 text-sm text-gray-400 mb-4">
                <span className="flex items-center gap-1">
                  <Send className="w-4 h-4" />
                  {campaign.messages_sent} sent
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {campaign.daily_limit}/day
                </span>
              </div>
              
              <div className="flex items-center gap-2">
                <Link
                  to={`/campaigns/${campaign.id}`}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-surface-light text-white rounded-lg hover:bg-primary/20 transition-colors text-sm"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </Link>
                {campaign.status === 'draft' && (
                  <button
                    onClick={() => handleStatusChange(campaign.id, 'active')}
                    className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                {campaign.status === 'active' && (
                  <button
                    onClick={() => handleStatusChange(campaign.id, 'paused')}
                    className="p-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-colors"
                  >
                    <Pause className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => handleDelete(campaign.id)}
                  className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-xl p-12 text-center">
          <Send className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No campaigns yet</h3>
          <p className="text-gray-400 mb-6">Create your first campaign to start automating your outreach</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Campaign
          </button>
        </div>
      )}

      {/* Create Campaign Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-heading font-bold text-white mb-6">
              Create New Campaign
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Campaign Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary"
                  placeholder="My Outreach Campaign"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary resize-none"
                  rows={3}
                  placeholder="Optional description..."
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Platform
                  </label>
                  <select
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white focus:outline-none focus:border-primary"
                  >
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="both">Both</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Campaign Type
                  </label>
                  <select
                    value={formData.campaign_type}
                    onChange={(e) => setFormData({ ...formData, campaign_type: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white focus:outline-none focus:border-primary"
                  >
                    <option value="outreach">Cold Outreach</option>
                    <option value="followup">Follow Up</option>
                    <option value="promotional">Promotional</option>
                    <option value="nurture">Nurture</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Message Template
                </label>
                <textarea
                  value={formData.message_template}
                  onChange={(e) => setFormData({ ...formData, message_template: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary resize-none"
                  rows={4}
                  placeholder="Hi {{name}}! I wanted to reach out about {{product}}..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{{name}}'}, {'{{product}}'}, {'{{benefit}}'} for personalization
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Daily Limit
                  </label>
                  <input
                    type="number"
                    value={formData.daily_limit}
                    onChange={(e) => setFormData({ ...formData, daily_limit: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white focus:outline-none focus:border-primary"
                    min={1}
                    max={500}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Monthly Limit
                  </label>
                  <input
                    type="number"
                    value={formData.monthly_limit}
                    onChange={(e) => setFormData({ ...formData, monthly_limit: parseInt(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white focus:outline-none focus:border-primary"
                    min={1}
                    max={10000}
                  />
                </div>
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-lg hover:bg-surface-light transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all disabled:opacity-50"
                >
                  {formLoading ? 'Creating...' : 'Create Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
