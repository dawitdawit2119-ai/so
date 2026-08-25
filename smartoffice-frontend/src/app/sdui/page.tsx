'use client';

import React, { useState, useEffect } from 'react';
import { Layout, Code, Eye, Play, Sparkles, CheckCircle2 } from 'lucide-react';
import api from '@/services/api';

export default function SduiModule() {
  const [layoutName, setLayoutName] = useState('record-submission-form');
  const [sduiSchema, setSduiSchema] = useState<any>(null);

  useEffect(() => {
    fetchSduiLayout();
  }, [layoutName]);

  const fetchSduiLayout = async () => {
    try {
      const res = await api.get(`/sdui/layout/${layoutName}`);
      setSduiSchema(res.data.layout);
    } catch (err) {
      setSduiSchema({
        type: 'CONTAINER',
        title: 'Server-Driven UI Dynamic Record Form',
        components: [
          { type: 'HEADER', text: 'Official Correspondence Submission' },
          { type: 'INPUT', label: 'Record Title', placeholder: 'Enter directive subject' },
          { type: 'INPUT', label: 'Recipient Unit', placeholder: 'Enter target unit' },
          { type: 'BUTTON', label: 'Submit Record (SDUI Driven)', action: 'SUBMIT_RECORD' },
        ],
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Server-Driven UI <span className="font-semibold text-[#1a73e8]">(SDUI) Engine</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Dynamic layout engine rendering JSON schemas fetched directly from Spring Boot backend controllers.
          </p>
        </div>
        <select
          value={layoutName}
          onChange={(e) => setLayoutName(e.target.value)}
          className="px-3.5 py-2 bg-[#f8f9fa] border border-[#dadce0] rounded-xl text-xs font-semibold outline-none"
        >
          <option value="record-submission-form">Record Submission Form Schema</option>
          <option value="dms-file-viewer">DMS File Viewer Schema</option>
        </select>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Backend JSON Schema */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-3">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2 border-b pb-3">
            <Code className="w-4 h-4 text-[#1a73e8]" />
            <span>Backend Layout JSON Schema</span>
          </h3>
          <div className="p-4 bg-[#f8f9fa] border rounded-xl font-mono text-xs overflow-x-auto max-h-96">
            <pre>{JSON.stringify(sduiSchema, null, 2)}</pre>
          </div>
        </div>

        {/* Right: Live Rendered SDUI Widget */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2 border-b pb-3">
            <Eye className="w-4 h-4 text-emerald-600" />
            <span>Live Rendered Client Component</span>
          </h3>

          <div className="p-6 bg-[#f8f9fa] border border-blue-200 rounded-2xl space-y-4 text-xs">
            <h4 className="font-bold text-sm text-[#1a73e8]">{sduiSchema?.title || 'SDUI Container'}</h4>
            
            {sduiSchema?.components?.map((c: any, idx: number) => {
              if (c.type === 'HEADER') {
                return <div key={idx} className="font-semibold text-sm text-[#202124] border-b pb-1">{c.text}</div>;
              }
              if (c.type === 'INPUT') {
                return (
                  <div key={idx} className="space-y-1">
                    <label className="block font-semibold text-[#5f6368] uppercase text-[10px]">{c.label}</label>
                    <input type="text" placeholder={c.placeholder} className="w-full px-3.5 py-2 border rounded-xl text-xs outline-none bg-white" />
                  </div>
                );
              }
              if (c.type === 'BUTTON') {
                return (
                  <button key={idx} className="w-full py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl text-xs shadow-xs">
                    {c.label}
                  </button>
                );
              }
              return null;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
