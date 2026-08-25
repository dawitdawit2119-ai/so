'use client';

import React, { useState } from 'react';
import { FileText, Send, CheckCircle2, Globe, Sparkles } from 'lucide-react';
import api from '@/services/api';

export default function CmsModule() {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('DIRECTIVE');

  const [articles, setArticles] = useState([
    { id: 'ART-101', title: 'Federal Public Sector Remote Work Guidelines 2026', category: 'DIRECTIVE', status: 'PUBLISHED', date: '2026-08-24' },
    { id: 'ART-102', title: 'Press Release: Digital Transformation Strategy Approved', category: 'PRESS_RELEASE', status: 'PUBLISHED', date: '2026-08-22' },
  ]);

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/cms/publish', { title, content, category });
      setArticles([res.data.article, ...articles]);
      setTitle('');
      setContent('');
      alert('Official CMS directive published successfully!');
    } catch (err: any) {
      alert('Publication failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            CMS & <span className="font-semibold text-[#1a73e8]">Directive Publisher</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Publish official cabinet directives, executive press releases, and operational guidelines.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
        <h3 className="font-semibold text-sm text-[#202124] border-b pb-3">Publish Official Directive</h3>
        <form onSubmit={handlePublishArticle} className="space-y-3">
          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Directive Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Federal Public Sector Remote Work Guidelines"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8] text-sm"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none"
            >
              <option value="DIRECTIVE">Official Directive</option>
              <option value="PRESS_RELEASE">Press Release</option>
              <option value="ANNOUNCEMENT">Cabinet Announcement</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Content Body</label>
            <textarea
              required
              rows={4}
              placeholder="Enter directive text or markdown..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8]"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold rounded-xl shadow-xs flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Publish Directive</span>
          </button>
        </form>
      </div>

      {/* Published List */}
      <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden text-xs">
        <div className="p-4 border-b bg-[#f8f9fa] font-semibold text-sm">Published Directives</div>
        <table className="w-full text-left">
          <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b">
            <tr>
              <th className="p-3.5">ID</th>
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dadce0]">
            {articles.map((a) => (
              <tr key={a.id} className="hover:bg-[#f8f9fa]">
                <td className="p-3.5 font-mono text-[#1a73e8] font-bold">{a.id}</td>
                <td className="p-3.5 font-semibold text-sm">{a.title}</td>
                <td className="p-3.5"><span className="px-2 py-0.5 bg-blue-50 text-[#1a73e8] font-bold rounded">{a.category}</span></td>
                <td className="p-3.5"><span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 font-bold rounded-full">{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
