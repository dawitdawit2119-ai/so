'use client';

import React, { useState } from 'react';
import { DollarSign, Tag, Calendar, Percent, CheckCircle2, ShieldCheck } from 'lucide-react';
import api from '@/services/api';

export default function RentCalculatorModule() {
  const [propertyType, setPropertyType] = useState('OFFICE_SPACE_A');
  const [months, setMonths] = useState(12);
  const [loyaltyTier, setLoyaltyTier] = useState(3);
  const [result, setResult] = useState<any>(null);

  const handleCalculateRent = async () => {
    try {
      const res = await api.post('/rent-calculator/calculate', {
        propertyType,
        leaseDurationMonths: Number(months),
        userLoyaltyTier: Number(loyaltyTier),
      });

      setResult(res.data.rentCalculation);
    } catch (err: any) {
      alert('Rent calculation failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Property <span className="font-semibold text-[#1a73e8]">Rent & Lease Simulator</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Dynamic lease rate calculator with user loyalty tier discounts and installment schedules.
          </p>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Input Form */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
          <h3 className="font-semibold text-sm text-[#202124] border-b pb-3">Lease Calculator Inputs</h3>
          
          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Property Type</label>
            <select
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none"
            >
              <option value="OFFICE_SPACE_A">Executive Office Suite A ($1,500/mo)</option>
              <option value="COMMERCIAL_HALL">Commercial Event Hall ($3,000/mo)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Lease Duration (Months)</label>
            <input
              type="number"
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl outline-none font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Tenant Loyalty Tier</label>
            <select
              value={loyaltyTier}
              onChange={(e) => setLoyaltyTier(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none"
            >
              <option value={1}>Tier 1 (Standard Rate)</option>
              <option value={2}>Tier 2 (Silver 5% Off)</option>
              <option value={3}>Tier 3 (Gold 10% Off)</option>
            </select>
          </div>

          <button
            onClick={handleCalculateRent}
            className="w-full py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold rounded-xl shadow-xs transition"
          >
            Calculate Total Lease & Discount
          </button>
        </div>

        {/* Right: Results */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
          <h3 className="font-semibold text-sm text-[#202124] border-b pb-3">Net Lease Summary</h3>

          {result ? (
            <div className="p-5 bg-[#e8f0fe] border border-blue-200 rounded-2xl space-y-3 text-xs">
              <div className="flex justify-between text-[#5f6368]">
                <span>Gross Monthly Total ({months} Mos):</span>
                <span className="font-mono">${result.grossRentTotal}</span>
              </div>
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Loyalty Discount ({result.discountPercent}%):</span>
                <span className="font-mono">-${result.discountAmount}</span>
              </div>
              <div className="flex justify-between text-[#202124] font-bold text-sm pt-2 border-t border-blue-200">
                <span>Net Payable Lease Total:</span>
                <span className="font-mono text-[#1a73e8]">${result.netRentTotal}</span>
              </div>
            </div>
          ) : (
            <div className="p-8 border border-dashed rounded-2xl text-center text-xs text-[#5f6368]">
              Click "Calculate Total Lease" to view breakdown.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
