'use client';

import React, { useState } from 'react';
import { Layers, Plus, Save, Trash2, CheckCircle2, ShieldCheck } from 'lucide-react';
import api from '@/services/api';

export default function SchemaStudioModule() {
  const [entityName, setEntityName] = useState('Record');
  const [attributes, setAttributes] = useState([
    { name: 'clearanceTag', type: 'STRING', required: true },
    { name: 'budgetCode', type: 'STRING', required: false },
  ]);

  const handleAddAttribute = () => {
    setAttributes([...attributes, { name: 'customAttribute', type: 'STRING', required: false }]);
  };

  const handleSaveSchema = async () => {
    try {
      await api.post('/schema', {
        entityName,
        attributes,
      });

      alert('Dynamic entity schema saved! No database migration required.');
    } catch (err: any) {
      alert('Failed to save schema: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Dynamic <span className="font-semibold text-[#1a73e8]">Schema Studio</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Zero-migration dynamic JSON schema engine allowing tenants to define custom attributes at runtime.
          </p>
        </div>
        <button
          onClick={handleSaveSchema}
          className="px-4 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center space-x-2"
        >
          <Save className="w-4 h-4" />
          <span>Save Entity Schema</span>
        </button>
      </div>

      {/* Form */}
      <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
        <div>
          <label className="block font-semibold text-[#5f6368] uppercase mb-1">Target Entity Name</label>
          <input
            type="text"
            value={entityName}
            onChange={(e) => setEntityName(e.target.value)}
            className="w-full max-w-md px-3.5 py-2 border rounded-xl outline-none font-semibold text-sm"
          />
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="font-semibold text-[#202124]">Dynamic Attribute Fields</span>
            <button
              onClick={handleAddAttribute}
              className="px-3 py-1 bg-gray-100 hover:bg-gray-200 text-[#1a73e8] font-bold rounded-lg flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Attribute Field</span>
            </button>
          </div>

          {attributes.map((attr, idx) => (
            <div key={idx} className="p-3 bg-[#f8f9fa] border rounded-xl flex items-center space-x-3">
              <input
                type="text"
                value={attr.name}
                onChange={(e) => {
                  const updated = [...attributes];
                  updated[idx].name = e.target.value;
                  setAttributes(updated);
                }}
                className="flex-1 px-3 py-1.5 border rounded-lg outline-none bg-white font-mono"
              />
              <select
                value={attr.type}
                onChange={(e) => {
                  const updated = [...attributes];
                  updated[idx].type = e.target.value;
                  setAttributes(updated);
                }}
                className="px-3 py-1.5 border rounded-lg outline-none bg-white"
              >
                <option value="STRING">STRING</option>
                <option value="NUMBER">NUMBER</option>
                <option value="BOOLEAN">BOOLEAN</option>
              </select>
              <label className="flex items-center space-x-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={attr.required}
                  onChange={(e) => {
                    const updated = [...attributes];
                    updated[idx].required = e.target.checked;
                    setAttributes(updated);
                  }}
                  className="rounded border-[#dadce0] text-[#1a73e8]"
                />
                <span className="font-semibold text-[#5f6368]">Required</span>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
