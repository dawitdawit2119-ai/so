'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FileText, Folder, Calendar, GitMerge, LifeBuoy, Activity, Award, 
  TrendingUp, Users, CheckCircle2, Clock, Plus, ArrowUpRight, ShieldCheck, HardDrive, Layout
} from 'lucide-react';
import api from '@/services/api';

export default function Dashboard() {
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    fetchDashboardAnalytics();
  }, []);

  const fetchDashboardAnalytics = async () => {
    try {
      const res = await api.get('/records/analytics');
      setAnalytics(res.data);
    } catch (err) {
      setAnalytics({
        totalRecords: 142,
        approvedRecords: 118,
        pendingForwardings: 24,
        storageUsedMb: 10.4,
      });
    }
  };

  const metricCards = [
    { title: 'Total Official Records', value: analytics?.totalRecords || 142, change: '+12% this week', icon: FileText, color: 'text-[#1a73e8]', bg: 'bg-[#e8f0fe]' },
    { title: 'Approved Directives', value: analytics?.approvedRecords || 118, change: '94% Approval Rate', icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { title: 'Pending BPMN Reviews', value: analytics?.pendingForwardings || 24, change: '24h SLA Active', icon: GitMerge, color: 'text-amber-600', bg: 'bg-amber-50' },
    { title: 'DMS S3 Storage Used', value: `${analytics?.storageUsedMb || 10.4} MB`, change: '5.0 GB Quota Limit', icon: HardDrive, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  const quickActions = [
    { title: 'New Record Wizard', href: '/records', icon: FileText, color: 'bg-blue-600' },
    { title: 'Direct S3 Presigned Upload', href: '/dms', icon: Folder, color: 'bg-emerald-600' },
    { title: 'Book Conference Room', href: '/bookings', icon: Calendar, color: 'bg-amber-600' },
    { title: 'Server-Driven UI Studio', href: '/sdui', icon: Layout, color: 'bg-purple-600' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#1a73e8] to-blue-700 p-6 rounded-2xl text-white shadow-md flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">SmartOffice Enterprise Executive Dashboard</h1>
          <p className="text-xs text-blue-100 mt-1">
            Real-time BI analytics, Flowable BPMN workflow queues, and Mezgeb audit trail monitoring.
          </p>
        </div>
        <div className="flex space-x-2">
          <Link href="/records" className="px-4 py-2 bg-white text-[#1a73e8] text-xs font-semibold rounded-xl shadow-xs hover:bg-blue-50 transition">
            + New Record
          </Link>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metricCards.map((m, idx) => {
          const Icon = m.icon;
          return (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-[#dadce0] shadow-xs space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-[#5f6368]">{m.title}</span>
                <div className={`w-9 h-9 rounded-xl ${m.bg} ${m.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#202124] font-mono">{m.value}</div>
                <div className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center space-x-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>{m.change}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Launch Action Shortcuts */}
      <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
        <h3 className="font-semibold text-sm text-[#202124]">Quick Operations & Launchers</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {quickActions.map((qa, idx) => {
            const Icon = qa.icon;
            return (
              <Link
                key={idx}
                href={qa.href}
                className="p-4 bg-[#f8f9fa] border border-[#dadce0] hover:border-[#1a73e8] rounded-2xl transition flex items-center space-x-3 group cursor-pointer"
              >
                <div className={`w-10 h-10 rounded-xl ${qa.color} text-white flex items-center justify-center shrink-0 shadow-xs`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <span className="font-semibold text-xs text-[#202124] group-hover:text-[#1a73e8] transition">
                    {qa.title}
                  </span>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#5f6368] group-hover:text-[#1a73e8] transition" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
