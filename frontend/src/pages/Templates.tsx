import { useState, useEffect } from 'react';
import { Plus, Search, FileText, Trash2, Copy, Check } from 'lucide-react';
import { templatesAPI } from '../services/api';

interface Template {
  id: number;
  name: string;
  content: string;
  category: string | null;
  is_default: boolean;
  created_at: string;
}

export default function Templates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    content: '',
    category: '',
  });
  const [formLoading, setFormLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    loadTemplates();
  }, [filterCategory]);

  const loadTemplates = async () => {
    try {
      const params: any = {};
      if (filterCategory) params.category = filterCategory;
      
      const res = await templatesAPI.getAll(params);
      setTemplates(res.data);
    } catch (error) {
      console.error('Failed to load templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);
    
    try {
      await templatesAPI.create({
        ...formData,
        category: formData.category || undefined,
      });
      setShowModal(false);
      setFormData({ name: '', content: '', category: '' });
      loadTemplates();
    } catch (error) {
      console.error('Failed to create template:', error);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this template?')) return;
    
    try {
      await templatesAPI.delete(id);
      loadTemplates();
    } catch (error) {
      console.error('Failed to delete template:', error);
    }
  };

  const handleCopy = async (template: Template) => {
    await navigator.clipboard.writeText(template.content);
    setCopiedId(template.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCategoryBadge = (category: string | null) => {
    const colors: Record<string, string> = {
      outreach: 'bg-blue-500/20 text-blue-400',
      followup: 'bg-yellow-500/20 text-yellow-400',
      promotional: 'bg-pink-500/20 text-pink-400',
      nurture: 'bg-green-500/20 text-green-400',
    };
    return colors[category || ''] || 'bg-gray-500/20 text-gray-400';
  };

  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-white">Templates</h1>
          <p className="text-gray-400">Create and manage message templates</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary to-primary-light text-white rounded-lg hover:opacity-90 transition-all glow-primary-hover"
        >
          <Plus className="w-4 h-4" />
          New Template
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-surface border border-border rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2.5 bg-surface border border-border rounded-lg text-white focus:outline-none focus:border-primary"
        >
          <option value="">All Categories</option>
          <option value="outreach">Cold Outreach</option>
          <option value="followup">Follow Up</option>
          <option value="promotional">Promotional</option>
          <option value="nurture">Nurture</option>
        </select>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
      ) : filteredTemplates.length ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="glass rounded-xl p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-medium text-white">{template.name}</h3>
                  {template.category && (
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs mt-1 ${getCategoryBadge(template.category)}`}>
                      {template.category}
                    </span>
                  )}
                </div>
                {template.is_default && (
                  <span className="px-2 py-1 bg-primary/20 text-primary text-xs rounded-full">
                    Default
                  </span>
                )}
              </div>
              <div className="p-3 bg-surface-light rounded-lg mb-3">
                <p className="text-sm text-gray-300 whitespace-pre-wrap line-clamp-4">
                  {template.content}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleCopy(template)}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-surface-light text-gray-300 rounded-lg hover:bg-primary/20 hover:text-primary transition-colors text-sm"
                >
                  {copiedId === template.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy
                    </>
                  )}
                </button>
                {!template.is_default && (
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass rounded-xl p-12 text-center">
          <FileText className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-white mb-2">No templates yet</h3>
          <p className="text-gray-400 mb-6">Create your first template to get started</p>
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition-all"
          >
            <Plus className="w-4 h-4" />
            Create Template
          </button>
        </div>
      )}

      {/* Create Template Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          <div className="relative glass rounded-2xl p-6 w-full max-w-lg">
            <h2 className="text-xl font-heading font-bold text-white mb-6">
              Create New Template
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Template Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                  placeholder="My Template"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white"
                >
                  <option value="">Select category</option>
                  <option value="outreach">Cold Outreach</option>
                  <option value="followup">Follow Up</option>
                  <option value="promotional">Promotional</option>
                  <option value="nurture">Nurture</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Content
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="w-full px-4 py-2.5 bg-surface-light border border-border rounded-lg text-white resize-none"
                  rows={6}
                  placeholder="Hi {{name}}! I wanted to reach out about {{product}}..."
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{{name}}'}, {'{{product}}'}, {'{{benefit}}'} for personalization
                </p>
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
                  {formLoading ? 'Creating...' : 'Create Template'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
