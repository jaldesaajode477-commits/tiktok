import { useState, useEffect } from 'react';
import { Search, MessageSquare, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { messagesAPI } from '../services/api';

interface Message {
  id: number;
  campaign_id: number | null;
  contact_id: number;
  content: string;
  platform: string;
  status: string;
  sent_at: string | null;
  response_received: string | null;
  created_at: string;
}

export default function Messages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');

  useEffect(() => {
    loadMessages();
  }, [filterStatus, filterPlatform]);

  const loadMessages = async () => {
    try {
      const params: any = {};
      if (filterStatus) params.status = filterStatus;
      if (filterPlatform) params.platform = filterPlatform;
      
      const res = await messagesAPI.getAll(params);
      setMessages(res.data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle2 className="w-4 h-4 text-green-400" />;
      case 'delivered':
        return <CheckCircle2 className="w-4 h-4 text-blue-400" />;
      case 'read':
        return <CheckCircle2 className="w-4 h-4 text-purple-400" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-400" />;
      default:
        return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      sent: 'bg-green-500/20 text-green-400',
      delivered: 'bg-blue-500/20 text-blue-400',
      read: 'bg-purple-500/20 text-purple-400',
      failed: 'bg-red-500/20 text-red-400',
      pending: 'bg-gray-500/20 text-gray-400',
    };
    return colors[status] || colors.pending;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-white">Messages</h1>
          <p className="text-gray-400">View all sent and received messages</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search messages..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2.5 bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value="">All Status</option>
          <option value="sent">Sent</option>
          <option value="delivered">Delivered</option>
          <option value="read">Read</option>
          <option value="failed">Failed</option>
        </select>
        <select
          value={filterPlatform}
          onChange={(e) => setFilterPlatform(e.target.value)}
          className="px-4 py-2.5 bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value="">All Platforms</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
        </select>
      </div>

      {/* Messages List */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : messages.length ? (
        <div className="space-y-3">
          {messages.map((message) => (
            <div key={message.id} className="glass rounded-xl p-4">
              <div className="flex items-start gap-4">
                <div className="mt-1">
                  {getStatusIcon(message.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg">
                      {message.platform === 'instagram' ? '📸' : '🎵'}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs ${getStatusBadge(message.status)}`}>
                      {message.status}
                    </span>
                    <span className="text-xs text-gray-500">
                      {message.sent_at ? new Date(message.sent_at).toLocaleString() : ''}
                    </span>
                  </div>
                  <p className="text-white mb-2">{message.content}</p>
                  {message.response_received && (
                    <div className="p-2 bg-surface-light rounded-lg">
                      <p className="text-xs text-gray-400 mb-1">Response:</p>
                      <p className="text-sm text-green-400">{message.response_received}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-xl p-12 text-center">
          <MessageSquare className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No messages yet</h3>
          <p className="text-gray-400">Start a campaign to send messages</p>
        </div>
      )}
    </div>
  );
}
