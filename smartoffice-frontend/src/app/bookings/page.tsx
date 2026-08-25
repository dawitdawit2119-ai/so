'use client';

import React, { useState } from 'react';
import { Calendar, Clock, CreditCard, ShieldCheck, Tag, Zap, CheckCircle2, DollarSign, ListOrdered, X } from 'lucide-react';
import api from '@/services/api';

export default function BookingModule() {
  const [resourceId, setResourceId] = useState('ROOM_CONF_A');
  const [durationHours, setDurationHours] = useState(4);
  const [loyaltyTier, setLoyaltyTier] = useState(3);
  const [isBulk, setIsBulk] = useState(true);
  const [pricingResult, setPricingResult] = useState<any>(null);
  const [showInstallmentModal, setShowInstallmentModal] = useState(false);

  const handleCalculatePrice = async () => {
    try {
      const res = await api.post('/bookings/calculate-price', {
        resourceId,
        durationHours: Number(durationHours),
        userLoyaltyTier: Number(loyaltyTier),
        isBulk,
      });

      setPricingResult(res.data.pricing);
    } catch (err: any) {
      alert('Price calculation failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Resource & Room <span className="font-semibold text-[#1a73e8]">Booking Portal</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            PostgreSQL <code className="bg-gray-100 px-1.5 py-0.5 rounded text-[#1a73e8] font-mono">tstzrange</code> exclusion constraints hardware-enforced double booking prevention.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Discount & Price Calculator */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2 border-b border-[#dadce0] pb-3">
            <Tag className="w-4 h-4 text-[#1a73e8]" />
            <span>Dynamic Discount & Price Calculator</span>
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">Select Resource</label>
              <select 
                value={resourceId} 
                onChange={(e) => setResourceId(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none text-xs"
              >
                <option value="ROOM_CONF_A">Conference Room A ($100/hr)</option>
                <option value="ROOM_EXEC_BOARD">Executive Boardroom ($250/hr)</option>
                <option value="EQUIP_PROJECTOR">4K Laser Projector ($25/hr)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">Duration (Hours)</label>
              <input
                type="number"
                value={durationHours}
                onChange={(e) => setDurationHours(Number(e.target.value))}
                className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl outline-none font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">User Loyalty Tier</label>
              <select 
                value={loyaltyTier} 
                onChange={(e) => setLoyaltyTier(Number(e.target.value))}
                className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl outline-none"
              >
                <option value={1}>Tier 1 (Standard Rate)</option>
                <option value={2}>Tier 2 (Silver 5% Off)</option>
                <option value={3}>Tier 3 (Gold 10% Off)</option>
              </select>
            </div>

            <label className="flex items-center space-x-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={isBulk}
                onChange={(e) => setIsBulk(e.target.checked)}
                className="rounded border-[#dadce0] text-[#1a73e8]"
              />
              <span className="font-semibold text-[#202124]">Apply Bulk Duration Discount (15% Off for 4+ Hours)</span>
            </label>

            <button
              onClick={handleCalculatePrice}
              className="w-full py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold rounded-xl shadow-xs transition"
            >
              Calculate Net Rate Breakdown
            </button>
          </div>

          {pricingResult && (
            <div className="p-4 bg-[#e8f0fe] border border-blue-200 rounded-xl text-xs space-y-2">
              <div className="flex justify-between text-[#5f6368]">
                <span>Gross Rate:</span>
                <span className="font-mono">${pricingResult.grossAmount}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Total Discount ({pricingResult.discountPercent}%):</span>
                <span className="font-mono">-${pricingResult.discountAmount}</span>
              </div>
              <div className="flex justify-between text-[#202124] font-bold text-sm pt-2 border-t border-blue-200">
                <span>Net Payable Total:</span>
                <span className="font-mono text-[#1a73e8]">${pricingResult.netAmount}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Active Reservations & Installments */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2 border-b border-[#dadce0] pb-3">
            <Calendar className="w-4 h-4 text-[#1a73e8]" />
            <span>Active Reservations & Installments</span>
          </h3>

          <div className="space-y-3">
            <div className="p-4 border border-[#dadce0] rounded-2xl space-y-3 text-xs hover:border-[#1a73e8] transition">
              <div className="flex justify-between items-center">
                <span className="font-mono font-bold text-[#1a73e8]">BOOK-482910</span>
                <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-700 font-bold rounded-full text-[10px]">
                  HARDWARE RESERVED
                </span>
              </div>
              <div className="font-bold text-sm text-[#202124]">Executive Board Strategy Session</div>
              <div className="text-[#5f6368] flex items-center space-x-1 font-medium">
                <Clock className="w-3.5 h-3.5" />
                <span>14:00 - 18:00 (4 Hours)</span>
              </div>
              <div className="pt-2 border-t border-[#dadce0] flex justify-between items-center text-[11px]">
                <span className="text-[#5f6368]">Installment 1 of 2: $200 (PAID)</span>
                <button
                  onClick={() => setShowInstallmentModal(true)}
                  className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-[#1a73e8] font-bold rounded-lg"
                >
                  View Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Installment Payment Schedule Breakdown Modal */}
      {showInstallmentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Installment Schedule</h3>
              <button onClick={() => setShowInstallmentModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 border rounded-xl flex justify-between items-center bg-emerald-50 border-emerald-200">
                <div>
                  <div className="font-bold text-emerald-700">Installment 1: $200.00</div>
                  <div className="text-[10px] text-emerald-600">Paid on 2026-08-25</div>
                </div>
                <span className="px-2 py-0.5 bg-emerald-200 text-emerald-800 font-bold text-[10px] rounded-md">PAID</span>
              </div>
              <div className="p-3 border rounded-xl flex justify-between items-center bg-amber-50 border-amber-200">
                <div>
                  <div className="font-bold text-amber-800">Installment 2: $200.00</div>
                  <div className="text-[10px] text-amber-700">Due on 2026-09-01</div>
                </div>
                <span className="px-2 py-0.5 bg-amber-200 text-amber-900 font-bold text-[10px] rounded-md">PENDING</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
