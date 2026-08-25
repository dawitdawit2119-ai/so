'use client';

import React from 'react';
import { User, ShieldCheck, Building2, Award, Key, X } from 'lucide-react';

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function UserProfileModal({ isOpen, onClose }: UserProfileModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Profile Header */}
        <div className="p-6 bg-gradient-to-r from-[#1a73e8] to-blue-700 text-white flex items-center space-x-4 relative">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="w-16 h-16 rounded-full bg-white text-[#1a73e8] font-bold text-2xl flex items-center justify-center shadow-lg">
            U
          </div>
          <div>
            <h3 className="font-semibold text-lg">Senior Cabinet Secretary</h3>
            <p className="text-xs text-blue-100">user-123@ethiopia.gov.et</p>
            <span className="inline-block mt-1 px-2.5 py-0.5 bg-white/20 text-white text-[10px] font-bold rounded-full uppercase">
              ABAC Security Level 5
            </span>
          </div>
        </div>

        {/* Profile Details */}
        <div className="p-5 space-y-4 text-xs text-[#202124]">
          <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-xl border border-[#dadce0]">
            <Building2 className="w-5 h-5 text-[#1a73e8] shrink-0" />
            <div>
              <span className="text-[10px] text-[#5f6368] font-semibold uppercase">Organizational Unit</span>
              <p className="font-medium text-sm">Federal Cabinet & Directorate of Innovation</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-xl border border-[#dadce0]">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <span className="text-[10px] text-[#5f6368] font-semibold uppercase">Assigned Roles & Candidate Groups</span>
              <p className="font-medium">MANAGERS, RECORD_OFFICERS, CABINET_APPROVERS</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-3 bg-[#f8f9fa] rounded-xl border border-[#dadce0]">
            <Key className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <span className="text-[10px] text-[#5f6368] font-semibold uppercase">ABAC Attributes</span>
              <p className="font-mono text-[11px]">clearanceLevel: HIGH, region: ETH-ADDIS, maxBudget: $500,000</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#dadce0] bg-[#f8f9fa] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-xl shadow-xs"
          >
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
}
