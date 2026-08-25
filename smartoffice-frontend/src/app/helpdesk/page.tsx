'use client';

import React, { useState } from 'react';
import { LifeBuoy, AlertCircle, MessageSquare, CheckCircle, ShieldAlert, Clock, Search, X } from 'lucide-react';
import api from '@/services/api';

export default function HelpdeskModule() {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('HIGH');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintResult, setComplaintResult] = useState<any>(null);
  const [showChatDrawer, setShowChatDrawer] = useState(false);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/tickets', {
        subject,
        description,
        category: 'HARDWARE',
        priority,
      });

      alert('Helpdesk support ticket submitted! 24h SLA tracking started. Ticket ID: ' + res.data.ticket.ticketId);
      setSubject('');
      setDescription('');
    } catch (err: any) {
      alert('Ticket submission failed: ' + err.message);
    }
  };

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/complaints', {
        customerName: 'Citizen User',
        contactInfo: 'user@example.com',
        unitId: 'unit-1',
        description: complaintDesc,
      });

      setComplaintResult(res.data.complaint);
      alert('Customer complaint registered! Unique Tracking Code: ' + res.data.complaint.trackingCode);
    } catch (err: any) {
      alert('Complaint failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Helpdesk & <span className="font-semibold text-[#1a73e8]">Customer Complaints</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            24h SLA deadline tracking, Chatwoot live chat relaying, and unique complaint tracking codes.
          </p>
        </div>
        <button
          onClick={() => setShowChatDrawer(true)}
          className="px-4 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center space-x-2"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Launch Live Chat Support</span>
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Helpdesk Ticket */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2 border-b border-[#dadce0] pb-3">
            <LifeBuoy className="w-4 h-4 text-[#1a73e8]" />
            <span>Submit Support Ticket (24h SLA Tracking)</span>
          </h3>

          <form onSubmit={handleCreateTicket} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">Ticket Subject</label>
              <input
                type="text"
                required
                placeholder="e.g. Printer Offline on Floor 3"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">Issue Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none"
              >
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority (SLA: 24 Hours)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">Description</label>
              <textarea
                required
                rows={3}
                placeholder="Describe the issue in detail..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold rounded-xl shadow-xs transition"
            >
              Submit Support Ticket
            </button>
          </form>
        </div>

        {/* Right: Customer Complaint */}
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2 border-b border-[#dadce0] pb-3">
            <ShieldAlert className="w-4 h-4 text-[#d93025]" />
            <span>Customer Complaint Registration</span>
          </h3>

          <form onSubmit={handleCreateComplaint} className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-[#5f6368] uppercase mb-1">Complaint Details</label>
              <textarea
                required
                rows={3}
                placeholder="Details of complaint or service delay..."
                value={complaintDesc}
                onChange={(e) => setComplaintDesc(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-[#d93025] hover:bg-red-700 text-white font-semibold rounded-xl shadow-xs transition"
            >
              Register Customer Complaint
            </button>
          </form>

          {complaintResult && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs space-y-1">
              <div className="font-bold text-[#d93025]">Complaint Registered!</div>
              <div>Tracking Code: <span className="font-mono font-bold">{complaintResult.trackingCode}</span></div>
              <div className="text-[#5f6368]">Target Unit: {complaintResult.targetUnitId}</div>
            </div>
          )}
        </div>
      </div>

      {/* Chatwoot Live Support Chat Frame Drawer */}
      {showChatDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-96 h-full shadow-2xl border-l border-[#dadce0] flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124] flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-[#1a73e8]" />
                <span>Live Chat Support Agent</span>
              </h3>
              <button onClick={() => setShowChatDrawer(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="p-4 bg-[#f8f9fa] border rounded-xl flex-1 text-xs space-y-3 overflow-y-auto">
              <div className="bg-white p-3 rounded-xl border max-w-[80%] shadow-2xs">
                Hello! How can I assist you with your SmartOffice ticket today?
              </div>
              <div className="bg-[#e8f0fe] text-[#1a73e8] p-3 rounded-xl border border-blue-200 max-w-[80%] ml-auto font-medium shadow-2xs">
                Checking status of SLA ticket TKT-9912.
              </div>
            </div>
            <div className="flex space-x-2">
              <input type="text" placeholder="Type a message..." className="flex-1 px-3 py-2 border rounded-xl text-xs outline-none" />
              <button className="px-3 py-2 bg-[#1a73e8] text-white font-semibold rounded-xl text-xs">Send</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
