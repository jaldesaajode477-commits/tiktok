import { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Upload,
  Download,
  Trash2,
  Users,
} from 'lucide-react';
import { contactsAPI } from '../services/api';

interface Contact {
  id: number;
  name: string;
  username: string;
  platform: string;
  email: string | null;
  phone: string | null;
  tags: string | null;
  notes: string | null;
  status: string;
  created_at: string;
}

export default function Contacts() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    platform: 'instagram',
    email: '',
    phone: '',
    tags: '',
    notes: '',
  });
  const [formLoading, setFormLoading] = useState(false);
  const [importModal, setImportModal] = useState(false);
  const [importData, setImportData] = useState('');

  useEffect(() => {
    loadContacts();
  }, [filterPlatform]);

  const loadContacts = async () => {
    try {
      const params: any = {};
      if (filterPlatform) params.platform = filterPlatform;
      
      const res = await contactsAPI.getAll(params);
      setContacts(res.data);
    } catch (error) {
      console.error('Failed to load contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      await contactsAPI.create({
        ...formData,
        email: formData.email || null,
        phone: formData.phone || null,
        tags: formData.tags || null,
        notes: formData.notes || null,
      });
      setShowModal(false);
      setFormData({
        name: '',
        username: '',
        platform: 'instagram',
        email: '',
        phone: '',
        tags: '',
        notes: '',
      });
      loadContacts();
    } catch (error) {
      console.error('Failed to create contact:', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    try {
      await contactsAPI.delete(id);
      loadContacts();
    } catch (error) {
      console.error('Failed to delete contact:', error);
    }
  };

  const handleImport = async () => {
    try {
      // Parse CSV-like data
      const lines = importData.trim().split('\n');
      const newContacts = lines.map(line => {
        const [name, username, platform, email, phone, tags] = line.split(',').map(s => s.trim());
        return {
          name: name || username || 'Unknown',
          username: username || name || 'unknown',
          platform: platform || 'instagram',
          email: email || undefined,
          phone: phone || undefined,
          tags: tags || undefined,
        };
      });
      
      await contactsAPI.import(newContacts);
      setImportModal(false);
      setImportData('');
      loadContacts();
    } catch (error) {
      console.error('Failed to import contacts:', error);
    }
  };

  const handleExport = async () => {
    try {
      const res = await contactsAPI.exportCSV();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'contacts.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Failed to export contacts:', error);
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-white">Contacts</h1>
          <p className="text-gray-400">Manage your audience and target lists</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setImportModal(true)}
            className="flex items-center gap-2 px-4 py-2 border border-border text-gray-300 rounded-lg hover:bg-surface-light transition-colors"
          >
            <Upload className="w-4 h-4" />
            Import
          </button>
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-border text-gray-300 rounded-lg hover:bg-surface-light transition-colors"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all glow-primary-hover"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary"
          />
        </div>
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

      {/* Contacts Table */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : filteredContacts.length ? (
        <div className="glass rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-surface-light">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Name</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Username</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Platform</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Tags</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-400">Status</th>
                <th className="px-4 py-3 text-right text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredContacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-surface-light/50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm">
                        {contact.name.charAt(0)}
                      </div>
                      <span className="text-white font-medium">{contact.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-300">@{contact.username}</td>
                  <td className="px-4 py-3">
                    <span className="text-lg">
                      {contact.platform === 'instagram' ? '📸' : '🎵'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {contact.tags && (
                      <div className="flex gap-1 flex-wrap">
                        {contact.tags.split(',').map((tag, i) => (
                          <span key={i} className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
                            {tag.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      contact.status === 'active' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(contact.id)}
                      className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="glass rounded-xl p-12 text-center">
          <Users className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No contacts yet</h3>
          <p className="text-gray-400 mb-6">Add your first contact to get started</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            Add Contact
          </button>
        </div>
      )}

      {/* Add Contact Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-heading font-bold text-white mb-6">
              Add New Contact
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Platform</label>
                <select
                  value={formData.platform}
                  onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                >
                  <option value="instagram">Instagram</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Tags</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  placeholder="lead, customer, prospect"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white resize-none"
                  rows={2}
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-lg hover:bg-surface-light"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 disabled:opacity-50"
                >
                  {formLoading ? 'Adding...' : 'Add Contact'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {importModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setImportModal(false)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-heading font-bold text-white mb-4">
              Import Contacts
            </h2>
            <p className="text-gray-400 text-sm mb-4">
              Enter contact data in CSV format (one per line):<br/>
              name, username, platform, email, phone, tags
            </p>
            <textarea
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              className="w-full px-4 py-3 bg-surface-light border border-border rounded-lg text-white resize-none font-mono text-sm"
              rows={8}
              placeholder="John Doe, johndoe, instagram, john@example.com, ,lead&#10;Jane Smith, janesmith, tiktok, jane@example.com, ,customer"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setImportModal(false)}
                className="flex-1 px-4 py-2.5 border border-border text-gray-300 rounded-lg hover:bg-surface-light"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={!importData.trim()}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 disabled:opacity-50"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
