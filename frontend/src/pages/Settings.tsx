import { useState, useEffect } from 'react';
import { Link2, Unlink, Check, AlertCircle, User } from 'lucide-react';
import { accountsAPI } from '../services/api';
import { useAuth } from '../App';

interface AccountStatus {
  tiktok: { connected: boolean; username: string | null };
  instagram: { connected: boolean; username: string | null };
}

export default function Settings() {
  const { user, logout } = useAuth();
  const [accounts, setAccounts] = useState<AccountStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [showConnectModal, setShowConnectModal] = useState<string | null>(null);
  const [connectForm, setConnectForm] = useState({ username: '' });

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const res = await accountsAPI.getStatus();
      setAccounts(res.data);
    } catch (error) {
      console.error('Failed to load accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (platform: string) => {
    if (!connectForm.username.trim()) return;
    
    setConnecting(platform);
    try {
      await accountsAPI.connect({
        platform,
        username: connectForm.username.trim(),
      });
      setShowConnectModal(null);
      setConnectForm({ username: '' });
      loadAccounts();
    } catch (error) {
      console.error('Failed to connect account:', error);
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (platform: string) => {
    if (!confirm(`Are you sure you want to disconnect your ${platform} account?`)) return;
    
    try {
      await accountsAPI.disconnect(platform);
      loadAccounts();
    } catch (error) {
      console.error('Failed to disconnect account:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-heading font-bold text-white">Settings</h1>
        <p className="text-gray-400">Manage your account and integrations</p>
      </div>

      {/* Profile Section */}
      <div className="glass rounded-xl p-6">
        <h2 className="text-lg font-heading font-semibold text-white mb-4 flex items-center gap-2">
          <User className="w-5 h-5" />
          Profile
        </h2>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl text-white font-bold">
            {user?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div>
            <p className="text-lg font-medium text-white">{user?.username}</p>
            <p className="text-gray-400">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Social Accounts */}
      <div className="glass rounded-xl p-6">
        <h2 className="text-lg font-heading font-semibold text-white mb-4 flex items-center gap-2">
          <Link2 className="w-5 h-5" />
          Connected Accounts
        </h2>
        <p className="text-gray-400 text-sm mb-6">
          Connect your TikTok and Instagram accounts to start automating your outreach
        </p>

        {loading ? (
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="space-y-4">
            {/* Instagram */}
            <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-pink-500/20 flex items-center justify-center text-2xl">
                  📸
                </div>
                <div>
                  <p className="font-medium text-white">Instagram</p>
                  {accounts?.instagram?.connected ? (
                    <p className="text-sm text-green-400 flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      Connected as @{accounts.instagram.username}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-400">Not connected</p>
                  )}
                </div>
              </div>
              {accounts?.instagram?.connected ? (
                <button
                  onClick={() => handleDisconnect('instagram')}
                  className="flex items-center gap-2 px-4 py-2 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                >
                  <Unlink className="w-4 h-4" />
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={() => setShowConnectModal('instagram')}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all"
                >
                  <Link2 className="w-4 h-4" />
                  Connect
                </button>
              )}
            </div>

            {/* TikTok */}
            <div className="flex items-center justify-between p-4 bg-surface-light rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-black flex items-center justify-center text-2xl border border-gray-700">
                  🎵
                </div>
                <div>
                  <p className="font-medium text-white">TikTok</p>
                  {accounts?.tiktok?.connected ? (
                    <p className="text-sm text-green-400 flex items-center gap-1">
                      <Check className="w-4 h-4" />
                      Connected as @{accounts.tiktok.username}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-400">Not connected</p>
                  )}
                </div>
              </div>
              {accounts?.tiktok?.connected ? (
                <button
                  onClick={() => handleDisconnect('tiktok')}
                  className="flex items-center gap-2 px-4 py-2 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
                >
                  <Unlink className="w-4 h-4" />
                  Disconnect
                </button>
              ) : (
                <button
                  onClick={() => setShowConnectModal('tiktok')}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all"
                >
                  <Link2 className="w-4 h-4" />
                  Connect
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="glass rounded-xl p-6 border border-red-500/20">
        <h2 className="text-lg font-heading font-semibold text-red-400 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          Danger Zone
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          Once you log out, you'll need to log in again to access your account.
        </p>
        <button
          onClick={logout}
          className="px-4 py-2 border border-red-500/50 text-red-400 rounded-lg hover:bg-red-500/10 transition-colors"
        >
          Log Out
        </button>
      </div>

      {/* Connect Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowConnectModal(null)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-xl font-heading font-bold text-white mb-4">
              Connect {showConnectModal === 'instagram' ? 'Instagram' : 'TikTok'}
            </h2>
            <p className="text-gray-400 text-sm mb-6">
              Enter your {showConnectModal === 'instagram' ? 'Instagram' : 'TikTok'} username to connect your account.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={connectForm.username}
                  onChange={(e) => setConnectForm({ username: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  placeholder={showConnectModal === 'instagram' ? 'your_username' : 'your_tiktok_username'}
                />
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowConnectModal(null)}
                  className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-lg hover:bg-surface-light"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleConnect(showConnectModal)}
                  disabled={!!connecting || !connectForm.username.trim()}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                >
                  {connecting ? 'Connecting...' : 'Connect'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
