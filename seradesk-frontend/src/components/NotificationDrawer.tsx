'use client';

import React from 'react';
import { Bell, CheckCircle2, AlertTriangle, Clock, X, ArrowRight } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NotificationDrawer({ isOpen, onClose }: NotificationDrawerProps) {
  if (!isOpen) return null;

  const notifications = [
    {
      id: 'NOTIF-1',
      title: 'Record Forwarded to Your Unit',
      message: 'Record ETH/GOV/2026/00042/SEC was forwarded to Ministry of Revenue.',
      time: '10 minutes ago',
      type: 'INFO',
    },
    {
      id: 'NOTIF-2',
      title: 'BPMN Task Pending Review',
      message: 'Manager approval required for "Annual Department Strategy Resolution".',
      time: '1 hour ago',
      type: 'WARNING',
    },
    {
      id: 'NOTIF-3',
      title: 'Helpdesk SLA Countdown',
      message: 'Ticket TKT-9912 SLA deadline expires in 4 hours.',
      time: '2 hours ago',
      type: 'ALERT',
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-xs z-50 flex justify-end">
      <div className="bg-white w-96 h-full shadow-2xl border-l border-[#dadce0] flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 border-b border-[#dadce0] flex items-center justify-between bg-[#f8f9fa]">
          <div className="flex items-center space-x-2">
            <Bell className="w-5 h-5 text-[#1a73e8]" />
            <h3 className="font-semibold text-sm text-[#202124]">Platform Notifications</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-200 rounded-full text-[#5f6368]">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className="p-3 bg-[#f8f9fa] border border-[#dadce0] rounded-xl hover:bg-blue-50/50 transition cursor-pointer space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-medium text-xs text-[#202124]">{n.title}</span>
                <span className="text-[10px] text-[#5f6368]">{n.time}</span>
              </div>
              <p className="text-xs text-[#5f6368] leading-snug">{n.message}</p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#dadce0] bg-[#f8f9fa] text-center">
          <button onClick={onClose} className="text-xs font-semibold text-[#1a73e8] hover:underline flex items-center justify-center space-x-1 mx-auto">
            <span>Mark all as read</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
