'use client';

import React, { useState } from 'react';
import { History, Shield, Search, Lock, Filter } from 'lucide-react';
import api from '@/services/api';

export default function ChronicleModule() {
  const [logs, setLogs] = useState([
    { auditId: 'AUD-99120', action: 'RECORD_SUBMITTED', userId: 'user-123', ipAddress: '127.0.0.1', timestamp: '2026-08-25 10:14 AM', targetId: 'REC-1700000001' },
    { auditId: 'AUD-99121', action: 'RECORD_FORWARDED', userId: 'user-123', ipAddress: '127.0.0.1', timestamp: '2026-08-25 10:15 AM', targetId: 'REC-1700000001' },
    { auditId: 'AUD-99122', action: 'DIGITAL_SIGNATURE_APPLIED', userId: 'user-123', ipAddress: '127.0.0.1', timestamp: '2026-08-25 11:30 AM', targetId: 'REC-1700000001' },
  ]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Chronicle Enterprise <span className="font-semibold text-[#1a73e8]">Audit Ledger</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Immutable audit logging engine recording user actions, IP addresses, and transactional outbox events.
          </p>
        </div>
      </div>

      {/* Audit Table */}
      <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden text-xs">
        <div className="p-4 border-b bg-[#f8f9fa] flex justify-between items-center">
          <span className="font-semibold text-sm text-[#202124]">Audit Trail Records</span>
        </div>
        <table className="w-full text-left">
          <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b">
            <tr>
              <th className="p-3.5">Audit ID</th>
              <th className="p-3.5">Action Event</th>
              <th className="p-3.5">User ID</th>
              <th className="p-3.5">IP Address</th>
              <th className="p-3.5">Target Entity ID</th>
              <th className="p-3.5">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dadce0]">
            {logs.map((l) => (
              <tr key={l.auditId} className="hover:bg-[#f8f9fa]">
                <td className="p-3.5 font-mono text-[#1a73e8] font-bold">{l.auditId}</td>
                <td className="p-3.5"><span className="px-2 py-0.5 bg-blue-100 text-[#1a73e8] font-bold rounded">{l.action}</span></td>
                <td className="p-3.5 font-medium">{l.userId}</td>
                <td className="p-3.5 font-mono text-[#5f6368]">{l.ipAddress}</td>
                <td className="p-3.5 font-mono">{l.targetId}</td>
                <td className="p-3.5 text-[#5f6368]">{l.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
