import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Send,
  Play,
  Pause,
  Users,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { campaignsAPI, contactsAPI, messagesAPI } from '../services/api';

interface Campaign {
  id: number;
  name: string;
  description: string | null;
  platform: string;
  campaign_type: string;
  status: string;
  message_template: string;
  daily_limit: number;
  monthly_limit: number;
  messages_sent: number;
  created_at: string;
}

export default function CampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showAIModal, setShowAIModal] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<number[]>([]);
  const [messageTemplate, setMessageTemplate] = useState('');
  const [aiPrompt, setAiPrompt] = useState({
    type: 'outreach',
    tone: 'professional',
    name: '',
    product: '',
    benefit: '',
  });
  const [generatedMessage, setGeneratedMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (id) {
      loadCampaignData();
    }
  }, [id]);

  const loadCampaignData = async () => {
    try {
      const [campaignRes, contactsRes] = await Promise.all([
        campaignsAPI.getById(parseInt(id!)),
        contactsAPI.getAll({ limit: 50 }),
      ]);
      setCampaign(campaignRes.data);
      setContacts(contactsRes.data);
      setMessageTemplate(campaignRes.data.message_template || '');
    } catch (error) {
      console.error('Failed to load campaign:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    try {
      if (status === 'active') {
        await campaignsAPI.start(parseInt(id!));
      } else if (status === 'paused') {
        await campaignsAPI.pause(parseInt(id!));
      }
      loadCampaignData();
    } catch (error) {
      console.error('Failed to update campaign:', error);
    }
  };

  const handleSendMessages = async () => {
    if (selectedContacts.length === 0) return;
    
    setSending(true);
    try {
      await messagesAPI.sendBulk({
        campaign_id: parseInt(id!),
        contact_ids: selectedContacts,
        message_template: messageTemplate,
      });
      setShowSendModal(false);
      setSelectedContacts([]);
      loadCampaignData();
    } catch (error) {
      console.error('Failed to send messages:', error);
    } finally {
      setSending(false);
    }
  };

  const handleGenerateAI = async () => {
    try {
      const res = await messagesAPI.generate({
        template_type: aiPrompt.type,
        tone: aiPrompt.tone,
        name: aiPrompt.name,
        product: aiPrompt.product,
        benefit: aiPrompt.benefit,
        platform: campaign?.platform || 'instagram',
      });
      setGeneratedMessage(res.data.message);
    } catch (error) {
      console.error('Failed to generate message:', error);
    }
  };

  const handleUseAIMessage = () => {
    setMessageTemplate(generatedMessage);
    setShowAIModal(false);
  };

  const toggleContact = (contactId: number) => {
    setSelectedContacts(prev => 
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      draft: 'bg-gray-500/20 text-gray-400',
      active: 'bg-green-500/20 text-green-400',
      paused: 'bg-yellow-500/20 text-yellow-400',
      completed: 'bg-blue-500/20 text-blue-400',
    };
    return colors[status] || colors.draft;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400">Campaign not found</p>
        <Link to="/campaigns" className="text-primary hover:text-primary-light mt-2 inline-block">
          Back to Campaigns
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/campaigns"
          className="p-2 rounded-lg bg-surface hover:bg-surface-light transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-heading font-bold text-white">{campaign.name}</h1>
            <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadge(campaign.status)}`}>
              {campaign.status}
            </span>
          </div>
          <p className="text-gray-400">{campaign.description || 'No description'}</p>
        </div>
        <div className="flex gap-2">
          {campaign.status === 'draft' && (
            <button
              onClick={() => handleStatusChange('active')}
              className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30"
            >
              <Play className="w-4 h-4" />
              Start
            </button>
          )}
          {campaign.status === 'active' && (
            <button
              onClick={() => handleStatusChange('paused')}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <Send className="w-5 h-5 text-primary" />
            <span className="text-gray-400">Messages Sent</span>
          </div>
          <p className="text-3xl font-bold text-white">{campaign.messages_sent}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-secondary" />
            <span className="text-gray-400">Available Contacts</span>
          </div>
          <p className="text-3xl font-bold text-white">{contacts.length}</p>
        </div>
        <div className="glass rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-5 h-5 text-accent" />
            <span className="text-gray-400">Daily Limit</span>
          </div>
          <p className="text-3xl font-bold text-white">{campaign.daily_limit}</p>
        </div>
      </div>

      {/* Message Template */}
      <div className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-semibold text-white">Message Template</h2>
          <button
            onClick={() => setShowAIModal(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-secondary to-pink-400 text-white rounded-lg text-sm hover:opacity-90"
          >
            <Sparkles className="w-4 h-4" />
            AI Generate
          </button>
        </div>
        <textarea
          value={messageTemplate}
          onChange={(e) => setMessageTemplate(e.target.value)}
          className="w-full px-4 py-3 bg-surface-light border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary resize-none"
          rows={4}
          placeholder="Hi {{name}}! I wanted to reach out about {{product}}..."
        />
        <p className="text-xs text-gray-500 mt-2">
          Use {'{{name}}'}, {'{{product}}'}, {'{{benefit}}'} for personalization
        </p>
      </div>

      {/* Contacts & Send */}
      <div className="glass rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-semibold text-white">
            Select Contacts to Send
          </h2>
          <button
            onClick={() => setShowSendModal(true)}
            disabled={selectedContacts.length === 0 || campaign.status !== 'active'}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            Send to {selectedContacts.length} Contacts
          </button>
        </div>
        
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {contacts.map((contact) => (
            <label
              key={contact.id}
              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                selectedContacts.includes(contact.id)
                  ? 'bg-primary/20 border border-primary'
                  : 'bg-surface-light hover:bg-surface-light/80'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedContacts.includes(contact.id)}
                onChange={() => toggleContact(contact.id)}
                className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
              />
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm">
                {contact.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-white font-medium">{contact.name}</p>
                <p className="text-xs text-gray-400">@{contact.username}</p>
              </div>
              <span className="text-lg">
                {contact.platform === 'instagram' ? '📸' : contact.platform === 'tiktok' ? '🎵' : '📱'}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Send Modal */}
      {showSendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSendModal(false)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-heading font-bold text-white mb-4">
              Confirm Sending
            </h2>
            <p className="text-gray-400 mb-6">
              Are you sure you want to send this message to {selectedContacts.length} contacts?
            </p>
            <div className="p-3 bg-surface-light rounded-lg mb-6">
              <p className="text-sm text-gray-400 mb-2">Message preview:</p>
              <p className="text-white text-sm line-clamp-4">{messageTemplate}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowSendModal(false)}
                className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-lg hover:bg-surface-light"
              >
                Cancel
              </button>
              <button
                onClick={handleSendMessages}
                disabled={sending}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 disabled:opacity-50"
              >
                {sending ? 'Sending...' : 'Send Messages'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Generate Modal */}
      {showAIModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowAIModal(false)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-heading font-bold text-white mb-6">
              <Sparkles className="w-5 h-5 inline mr-2 text-secondary" />
              AI Message Generator
            </h2>
            
            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Message Type
                  </label>
                  <select
                    value={aiPrompt.type}
                    onChange={(e) => setAiPrompt({ ...aiPrompt, type: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  >
                    <option value="outreach">Cold Outreach</option>
                    <option value="followup">Follow Up</option>
                    <option value="promotional">Promotional</option>
                    <option value="nurture">Nurture</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Tone
                  </label>
                  <select
                    value={aiPrompt.tone}
                    onChange={(e) => setAiPrompt({ ...aiPrompt, tone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  >
                    <option value="professional">Professional</option>
                    <option value="casual">Casual</option>
                    <option value="friendly">Friendly</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Recipient Name
                </label>
                <input
                  type="text"
                  value={aiPrompt.name}
                  onChange={(e) => setAiPrompt({ ...aiPrompt, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  placeholder="John"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Product/Service
                </label>
                <input
                  type="text"
                  value={aiPrompt.product}
                  onChange={(e) => setAiPrompt({ ...aiPrompt, product: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  placeholder="our new product"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Key Benefit
                </label>
                <input
                  type="text"
                  value={aiPrompt.benefit}
                  onChange={(e) => setAiPrompt({ ...aiPrompt, benefit: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  placeholder="it can help you save time"
                />
              </div>
            </div>
            
            {generatedMessage && (
              <div className="p-4 bg-surface-light rounded-lg mb-6">
                <p className="text-sm text-gray-400 mb-2">Generated message:</p>
                <p className="text-white">{generatedMessage}</p>
              </div>
            )}
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowAIModal(false)}
                className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-lg hover:bg-surface-light"
              >
                Cancel
              </button>
              {!generatedMessage ? (
                <button
                  onClick={handleGenerateAI}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-secondary to-pink-400 text-white rounded-lg hover:opacity-90"
                >
                  Generate
                </button>
              ) : (
                <button
                  onClick={handleUseAIMessage}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90"
                >
                  Use This Message
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
