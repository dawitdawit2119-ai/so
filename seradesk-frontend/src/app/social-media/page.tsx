'use client';

import React, { useState } from 'react';
import { Share2, Send, CheckCircle2, Globe, MessageSquare } from 'lucide-react';
import api from '@/services/api';

export default function SocialMediaModule() {
  const [content, setContent] = useState('');
  const [channels, setChannels] = useState(['TWITTER', 'TELEGRAM']);

  const handlePostDirective = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/social-media/publish', {
        content,
        targetChannels: channels,
      });

      alert('Directive dispatched across selected social channels (Twitter/X, Telegram)!');
      setContent('');
    } catch (err: any) {
      alert('Publishing failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Social Media <span className="font-semibold text-[#1a73e8]">Relay Hub</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Multi-channel broadcaster publishing cabinet directives to official Twitter/X, Facebook, and Telegram channels.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
        <h3 className="font-semibold text-sm text-[#202124] border-b pb-3">Cross-Post Announcement</h3>
        <form onSubmit={handlePostDirective} className="space-y-3">
          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Social Announcement Post Text</label>
            <textarea
              required
              rows={4}
              placeholder="Enter text to broadcast across social media handles..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8]"
            />
          </div>

          <div className="flex space-x-4 pt-1">
            <label className="flex items-center space-x-2 cursor-pointer font-semibold">
              <input type="checkbox" defaultChecked className="rounded border-[#dadce0] text-[#1a73e8]" />
              <span>Twitter / X (@EthiopiaGov)</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer font-semibold">
              <input type="checkbox" defaultChecked className="rounded border-[#dadce0] text-[#1a73e8]" />
              <span>Telegram Channel</span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer font-semibold">
              <input type="checkbox" defaultChecked className="rounded border-[#dadce0] text-[#1a73e8]" />
              <span>Facebook Official Page</span>
            </label>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold rounded-xl shadow-xs flex items-center space-x-2"
          >
            <Send className="w-4 h-4" />
            <span>Broadcast Across Social Channels</span>
          </button>
        </form>
      </div>
    </div>
  );
}
