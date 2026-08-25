'use client';

import React from 'react';
import { Award, Target, CheckCircle2, TrendingUp, Users, Calendar } from 'lucide-react';

export default function PerformanceModule() {
  const okrs = [
    {
      id: 'OKR-1',
      objective: 'Modernize Cabinet Correspondence & Digital Mezgeb Archiving',
      unit: 'Federal Cabinet Directorate',
      progress: 85,
      keyResults: [
        { name: 'Migrate 100% of physical letters to PDF with Amharic QR validation', progress: 90 },
        { name: 'Achieve zero-data loss with transactional outbox event publishing', progress: 80 },
      ],
      supervisor: 'Minister of Technology',
      signedOff: true,
    },
    {
      id: 'OKR-2',
      objective: 'Optimize Resource Reservation Efficiency',
      unit: 'Facilities & Logistics',
      progress: 60,
      keyResults: [
        { name: 'Enforce PostgreSQL tstzrange double booking prevention', progress: 100 },
        { name: 'Automate loyalty tier and duration discount calculations', progress: 40 },
      ],
      supervisor: 'Head of Logistics',
      signedOff: false,
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Performance & <span className="font-semibold text-[#1a73e8]">OKRs</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Organizational Objectives, Key Results completion meters, and supervisor sign-offs.
          </p>
        </div>
      </div>

      {/* OKR Cards */}
      <div className="space-y-4">
        {okrs.map((okr) => (
          <div key={okr.id} className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="px-2.5 py-0.5 bg-blue-100 text-[#1a73e8] font-bold text-[10px] rounded-full uppercase">
                  {okr.unit}
                </span>
                <h3 className="text-base font-semibold text-[#202124]">{okr.objective}</h3>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-[#1a73e8] font-mono">{okr.progress}%</span>
                <div className="text-[10px] text-[#5f6368]">Overall Completion</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-[#f8f9fa] rounded-full overflow-hidden border border-[#dadce0]">
              <div className="h-full bg-[#1a73e8] rounded-full" style={{ width: `${okr.progress}%` }}></div>
            </div>

            {/* Key Results */}
            <div className="space-y-2 pt-2 text-xs">
              <span className="font-semibold text-[#5f6368] uppercase text-[10px]">Key Results</span>
              {okr.keyResults.map((kr, idx) => (
                <div key={idx} className="p-3 bg-[#f8f9fa] border border-[#dadce0] rounded-xl flex items-center justify-between">
                  <span className="font-medium text-[#202124]">{kr.name}</span>
                  <span className="font-mono font-bold text-[#1a73e8]">{kr.progress}%</span>
                </div>
              ))}
            </div>

            {/* Supervisor Sign-Off */}
            <div className="pt-3 border-t border-[#dadce0] flex justify-between items-center text-xs">
              <span className="text-[#5f6368]">Supervisor: <strong>{okr.supervisor}</strong></span>
              {okr.signedOff ? (
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 font-bold rounded-lg flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Supervisor Signed Off</span>
                </span>
              ) : (
                <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-bold rounded-lg">
                  Pending Sign-Off
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
