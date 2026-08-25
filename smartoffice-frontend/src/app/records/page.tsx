'use client';

import React, { useState, useEffect } from 'react';
import { 
  FileText, Plus, Search, Filter, Forward, MessageSquare, 
  Stamp, Shield, AlertCircle, CheckCircle, Eye, Printer, X, Archive,
  History, ArrowRight, CheckCircle2, ChevronRight, CornerDownRight, Tag,
  Users, Inbox, Send, AlertTriangle, ArrowUpRight, Check, Layers, Building2, Calendar
} from 'lucide-react';
import api from '@/services/api';

export default function RecordModule() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'ALL' | 'INCOMING' | 'OUTGOING' | 'TEAM' | 'ARCHIVE' | 'ESCALATED'>('ALL');

  // Main Records Dataset State
  const [records, setRecords] = useState<any[]>([
    {
      id: 'REC-1700000001',
      referenceNumber: 'ETH/GOV/2026/00042/SEC',
      title: 'National Digital Platform Exemption Directive',
      recipient: 'Ministry of Revenue',
      senderUnitId: 'Ministry of Innovation',
      targetUnitId: 'Ministry of Revenue',
      isSecured: true,
      isUrgent: true,
      submittedDate: '2026-08-25',
      amharicSubmittedDate: 'ነሐሴ 19 ቀን 2018 ዓ.ም.',
      status: 'SUBMITTED',
      tags: ['SECURED', 'CABINET_RESOLUTION'],
    },
    {
      id: 'REC-1700000002',
      referenceNumber: 'ETH/GOV/2026/00043',
      title: 'Annual Department Strategy Resolution',
      recipient: 'Federal Cabinet Office',
      senderUnitId: 'Ministry of Innovation',
      targetUnitId: 'Federal Cabinet Office',
      isSecured: false,
      isUrgent: false,
      submittedDate: '2026-08-24',
      amharicSubmittedDate: 'ነሐሴ 18 ቀን 2018 ዓ.ም.',
      status: 'APPROVED',
      tags: ['STRATEGY', 'INTER_MINISTERIAL'],
    },
  ]);

  // Common Amharic Remarks List
  const [commonRemarks, setCommonRemarks] = useState<string[]>([
    'ለውሳኔ የቀረበ (Submitted for Decision)',
    'ለእውቀት ይሁን (For Information Only)',
    'አጣርተው ያቅርቡ (Investigate & Report Back)',
    'በአስቸኳይ ይፈጸም (Urgent Action Required)',
    'ለቀጣይ ክትትል (For Follow-Up)',
  ]);

  // Modal / Drawer Toggles
  const [showWizardModal, setShowWizardModal] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [showTeamModal, setShowTeamModal] = useState(false);
  const [showForwardDrawer, setShowForwardDrawer] = useState(false);
  const [showCommentDrawer, setShowCommentDrawer] = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [showIncomingModal, setShowIncomingModal] = useState(false);
  const [showOutgoingModal, setShowOutgoingModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);
  const [showPdfModal, setShowPdfModal] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [recordHistory, setRecordHistory] = useState<any>(null);

  // Creation Form Input States
  const [title, setTitle] = useState('');
  const [recipient, setRecipient] = useState('');
  const [senderUnit, setSenderUnit] = useState('Ministry of Innovation');
  const [targetUnit, setTargetUnit] = useState('Ministry of Revenue');
  const [prefix, setPrefix] = useState('ETH/GOV');
  const [suffix, setSuffix] = useState('SEC');
  const [isSecured, setIsSecured] = useState(false);
  const [isUrgent, setIsUrgent] = useState(false);
  const [skipOneLevel, setSkipOneLevel] = useState(false);
  const [preferredLanguage, setPreferredLanguage] = useState('AMHARIC');
  const [selectedTags, setSelectedTags] = useState<string[]>(['CABINET_RESOLUTION']);

  // Team Joint Submission State
  const [teamTitle, setTeamTitle] = useState('');
  const [teamMembers, setTeamMembers] = useState('user-101, user-102, user-103');

  // Forwarding Form State
  const [targetPosition, setTargetPosition] = useState('Director General');
  const [forwardRemark, setForwardRemark] = useState('');

  // Comment State
  const [commentText, setCommentText] = useState('');

  // Signature Form State
  const [signatureHash, setSignatureHash] = useState('SHA256-78A90B32EF');
  const [stampType, setStampType] = useState('OFFICIAL_SEAL');

  // Incoming / Outgoing Form State
  const [receivingUnit, setReceivingUnit] = useState('Registry Office');
  const [senderInfo, setSenderInfo] = useState('External Embassy Office');
  const [receivers, setReceivers] = useState('Ministry of Finance, Prime Minister Office');

  // Escalation Form State
  const [supervisorPosition, setSupervisorPosition] = useState('POSITION-SUPERVISOR-01');
  const [escalateReason, setEscalateReason] = useState('Review SLA deadline exceeded by 48 hours.');

  // Archiving Form State
  const [boxId, setBoxId] = useState('BOX-2026-A1');

  // PDF Preview Payload
  const [pdfPayload, setPdfPayload] = useState<any>(null);

  useEffect(() => {
    fetchRecordsAndRemarks();
  }, []);

  const fetchRecordsAndRemarks = async () => {
    try {
      const resData = await api.get('/records/analytics');
      if (resData.data && resData.data.recentRecords) {
        setRecords(resData.data.recentRecords);
      }
      const remarksRes = await api.get('/records/common-remarks');
      if (remarksRes.data && remarksRes.data.commonRemarks) {
        setCommonRemarks(remarksRes.data.commonRemarks);
      }
    } catch (err) {
      console.log('Using default records and remarks');
    }
  };

  const fetchRecordHistory = async (recordId: string) => {
    try {
      const res = await api.get(`/records/${recordId}/history`);
      setRecordHistory(res.data);
    } catch (err) {
      setRecordHistory({
        recordId,
        tags: ['SECURED', 'ETHIOPIAN_GOV'],
        forwardHistory: [
          { forwardedBy: 'user-123', targetUnit: 'Ministry of Revenue', timestamp: '2026-08-25 10:15', remark: 'ለውሳኔ የቀረበ' }
        ],
        comments: [
          { author: 'Senior Cabinet Secretary', comment: 'Approved for priority processing.', timestamp: '2026-08-25 11:00' }
        ]
      });
    }
  };

  // 1. Submit Record
  const handleCreateRecordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/records', {
        title,
        recipient,
        senderUnitId: senderUnit,
        targetUnitId: targetUnit,
        prefix,
        suffix,
        isSecured,
        isUrgent,
        skipOneLevel,
        preferredLanguage,
        tags: selectedTags,
        attributes: {},
      });

      const newRec = res.data.record;
      setRecords([newRec, ...records]);
      setShowWizardModal(false);
      setWizardStep(1);
      alert('Record created successfully! Reference No: ' + newRec.referenceNumber);
    } catch (err: any) {
      alert('Record creation failed: ' + (err.response?.data?.message || err.message));
    }
  };

  // 2. Render Amharic PDF Letter
  const handlePreviewPdf = async () => {
    try {
      const res = await api.post('/records/render-pdf', {
        referenceNumber: prefix + '/2026/00099/' + suffix,
        senderName: 'Ministry of Innovation & Technology',
        recipientName: recipient || 'Target Ministry',
        subject: title || 'Official Letter Subject',
        bodyHtml: '<p>We hereby submit the formal documentation request for cabinet review.</p>',
        language: preferredLanguage,
      });

      setPdfPayload(res.data.pdfRender);
      setShowPdfModal(true);
    } catch (err: any) {
      alert('PDF render failed: ' + err.message);
    }
  };

  // 3. Team Submission
  const handleTeamSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const memberList = teamMembers.split(',').map(s => s.trim());
      const res = await api.post('/records/team-submissions', {
        title: teamTitle,
        teamMemberUserIds: memberList,
      });

      alert('Collaborative team joint record submission initiated! Sub ID: ' + res.data.teamSubmission.submissionId);
      setShowTeamModal(false);
    } catch (err: any) {
      alert('Team submission failed: ' + err.message);
    }
  };

  // 4. Forward Record
  const handleForwardRecord = async () => {
    try {
      await api.post('/records/forward', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        targetUnitId: targetUnit,
        targetPositionId: targetPosition,
        remark: forwardRemark,
      });

      alert('Record forwarded to ' + targetUnit + '!');
      setShowForwardDrawer(false);
    } catch (err: any) {
      alert('Forwarding failed: ' + err.message);
    }
  };

  // 5. Add Comment
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/records/comments', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        comment: commentText,
      });

      alert('Collaborator discussion comment added!');
      setCommentText('');
      fetchRecordHistory(selectedRecord?.id || 'REC-1700000001');
    } catch (err: any) {
      alert('Comment failed: ' + err.message);
    }
  };

  // 6 & 7. Digital Signature & Seal Stamp
  const handleSignAndStamp = async () => {
    try {
      await api.post('/records/sign', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        signatureHash,
      });
      await api.post('/records/stamp', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        stampType,
        officialUnitId: 'MIN-INNOVATION',
      });

      alert('Digital signature and official seal stamp applied!');
      setShowSignModal(false);
    } catch (err: any) {
      alert('Signing failed: ' + err.message);
    }
  };

  // 8. Incoming Record Instance
  const handleIncomingRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/records/incoming', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        receivingUnitId: receivingUnit,
        senderInfo,
      });

      alert('Incoming external correspondence registered! Instance ID: ' + res.data.instance.instanceId);
      setShowIncomingModal(false);
    } catch (err: any) {
      alert('Incoming registration failed: ' + err.message);
    }
  };

  // 9. Outgoing Record Instance
  const handleOutgoingRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const receiverList = receivers.split(',').map(s => s.trim());
      const res = await api.post('/records/outgoing', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        sendingUnitId: senderUnit,
        receivers: receiverList,
      });

      alert('Outgoing mail dispatched to receivers! Instance ID: ' + res.data.instance.instanceId);
      setShowOutgoingModal(false);
    } catch (err: any) {
      alert('Outgoing dispatch failed: ' + err.message);
    }
  };

  // 10. Record Box Archiving
  const handleArchiveRecord = async () => {
    try {
      await api.post('/records/archive', {
        boxId,
        recordId: selectedRecord?.id || 'REC-1700000001',
      });

      alert('Record archived into Record Box ' + boxId + '!');
      setShowArchiveModal(false);
    } catch (err: any) {
      alert('Archiving failed: ' + err.message);
    }
  };

  // 11. Escalate to Supervisor
  const handleEscalateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/records/escalate', {
        recordId: selectedRecord?.id || 'REC-1700000001',
        currentPositionId: 'POSITION-[#1]',
        supervisorPositionId: supervisorPosition,
        reason: escalateReason,
      });

      alert('Record review escalated to supervisor position! Escalation ID: ' + res.data.escalation.escalationId);
      setShowEscalateModal(false);
    } catch (err: any) {
      alert('Escalation failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Action Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Official <span className="font-semibold text-[#1a73e8]">Records Correspondence Suite</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Complete 14-endpoint correspondence suite: Amharic PDF letters, joint team submissions, incoming/outgoing mail dispatch, supervisor escalations, and Mezgeb audit trail.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowTeamModal(true)}
            className="px-3.5 py-2.5 bg-white border border-[#dadce0] hover:bg-[#f8f9fa] text-[#202124] text-xs font-semibold rounded-xl flex items-center space-x-1.5 shadow-2xs"
          >
            <Users className="w-4 h-4 text-[#1a73e8]" />
            <span>Joint Team Submission</span>
          </button>
          <button
            onClick={() => { setWizardStep(1); setShowWizardModal(true); }}
            className="px-4 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Official Record Wizard</span>
          </button>
        </div>
      </div>

      {/* Record Workspace Navigation Tabs */}
      <div className="flex border-b border-[#dadce0] bg-white px-4 rounded-2xl shadow-xs space-x-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('ALL')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'ALL' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>All Correspondence Records</span>
        </button>

        <button
          onClick={() => setActiveTab('INCOMING')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'INCOMING' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Inbox className="w-4 h-4 text-cyan-600" />
          <span>Incoming External Mail</span>
        </button>

        <button
          onClick={() => setActiveTab('OUTGOING')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'OUTGOING' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Send className="w-4 h-4 text-indigo-600" />
          <span>Outgoing Mail Dispatch</span>
        </button>

        <button
          onClick={() => setActiveTab('TEAM')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'TEAM' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Users className="w-4 h-4 text-[#1a73e8]" />
          <span>Joint Team Submissions</span>
        </button>

        <button
          onClick={() => setActiveTab('ARCHIVE')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'ARCHIVE' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Archive className="w-4 h-4 text-amber-600" />
          <span>Record Box Archives</span>
        </button>

        <button
          onClick={() => setActiveTab('ESCALATED')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'ESCALATED' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-red-600" />
          <span>Supervisor Escalations</span>
        </button>
      </div>

      {/* Main Records Data Table */}
      <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#dadce0] flex items-center justify-between bg-[#f8f9fa]">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5f6368]" />
            <input
              type="text"
              placeholder="Search reference numbers, titles, recipients..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-[#dadce0] rounded-xl text-xs outline-none focus:border-[#1a73e8]"
            />
          </div>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-[#f8f9fa] text-[#5f6368] font-semibold uppercase border-b border-[#dadce0]">
            <tr>
              <th className="p-3.5">Reference Sequence</th>
              <th className="p-3.5">Title & Recipient</th>
              <th className="p-3.5">Ethiopian Amharic Date</th>
              <th className="p-3.5">Security Flags</th>
              <th className="p-3.5">Status</th>
              <th className="p-3.5 text-right">Endpoint Operations</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dadce0] text-[#202124]">
            {records.map((r) => (
              <tr key={r.id} className="hover:bg-[#f8f9fa] transition">
                <td className="p-3.5 font-mono text-xs font-bold text-[#1a73e8]">
                  {r.referenceNumber}
                </td>
                <td className="p-3.5">
                  <div className="font-semibold text-sm">{r.title}</div>
                  <div className="text-xs text-[#5f6368]">To: {r.recipient}</div>
                </td>
                <td className="p-3.5 text-xs text-[#5f6368] font-medium">
                  {r.amharicSubmittedDate}
                </td>
                <td className="p-3.5">
                  <div className="flex space-x-1.5">
                    {r.isSecured && (
                      <span className="px-2 py-0.5 bg-red-100 text-[#d93025] text-[10px] font-bold rounded-md uppercase">
                        SECURED
                      </span>
                    )}
                    {r.isUrgent && (
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-bold rounded-md uppercase">
                        URGENT
                      </span>
                    )}
                  </div>
                </td>
                <td className="p-3.5">
                  <span className="px-2.5 py-1 bg-blue-100 text-[#1a73e8] font-bold text-[11px] rounded-full">
                    {r.status}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <div className="flex items-center justify-end space-x-1">
                    <button 
                      onClick={() => { setSelectedRecord(r); setShowForwardDrawer(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-[#1a73e8]" 
                      title="Forward Record"
                    >
                      <Forward className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); fetchRecordHistory(r.id); setShowCommentDrawer(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-blue-600" 
                      title="Collaborator Comments"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); setShowSignModal(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-emerald-600" 
                      title="Sign & Stamp"
                    >
                      <Stamp className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); setShowIncomingModal(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-cyan-600" 
                      title="Incoming Registration"
                    >
                      <Inbox className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); setShowOutgoingModal(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-indigo-600" 
                      title="Outgoing Dispatch"
                    >
                      <Send className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); setShowEscalateModal(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-red-600" 
                      title="Escalate to Supervisor"
                    >
                      <AlertTriangle className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); fetchRecordHistory(r.id); setShowAuditDrawer(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-purple-600" 
                      title="Audit History"
                    >
                      <History className="w-4 h-4" />
                    </button>

                    <button 
                      onClick={() => { setSelectedRecord(r); setShowArchiveModal(true); }}
                      className="p-1.5 hover:bg-gray-200 rounded-lg text-[#5f6368] hover:text-amber-600" 
                      title="Archive to Box"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 1. Multi-Step Record Creation Wizard Modal */}
      {showWizardModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#dadce0] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-[#dadce0] flex items-center justify-between bg-[#f8f9fa]">
              <div>
                <h3 className="font-semibold text-base text-[#202124]">Create Official Record - Step {wizardStep} of 3</h3>
                <p className="text-xs text-[#5f6368]">Generate official correspondence sequence with Amharic calendar conversion</p>
              </div>
              <button onClick={() => setShowWizardModal(false)} className="text-[#5f6368] hover:text-[#202124]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 border-b border-[#dadce0] text-center text-xs font-semibold">
              <div className={`p-2.5 border-r border-[#dadce0] ${wizardStep === 1 ? 'bg-[#e8f0fe] text-[#1a73e8]' : 'text-[#5f6368]'}`}>1. Core Details</div>
              <div className={`p-2.5 border-r border-[#dadce0] ${wizardStep === 2 ? 'bg-[#e8f0fe] text-[#1a73e8]' : 'text-[#5f6368]'}`}>2. Schema Attributes</div>
              <div className={`p-2.5 ${wizardStep === 3 ? 'bg-[#e8f0fe] text-[#1a73e8]' : 'text-[#5f6368]'}`}>3. Letter & PDF Preview</div>
            </div>

            <form onSubmit={handleCreateRecordSubmit} className="p-6 space-y-4 text-xs overflow-y-auto flex-1">
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block font-semibold text-[#5f6368] uppercase mb-1">Record Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. National Digital Strategy Resolution"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-[#5f6368] uppercase mb-1">Sender Unit ID</label>
                      <input
                        type="text"
                        value={senderUnit}
                        onChange={(e) => setSenderUnit(e.target.value)}
                        className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#5f6368] uppercase mb-1">Recipient Unit ID</label>
                      <input
                        type="text"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-[#5f6368] uppercase mb-1">Prefix</label>
                      <input
                        type="text"
                        value={prefix}
                        onChange={(e) => setPrefix(e.target.value)}
                        className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl font-mono text-xs outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#5f6368] uppercase mb-1">Suffix</label>
                      <input
                        type="text"
                        value={suffix}
                        onChange={(e) => setSuffix(e.target.value)}
                        className="w-full px-3.5 py-2 border border-[#dadce0] rounded-xl font-mono text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 pt-2">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSecured}
                        onChange={(e) => setIsSecured(e.target.checked)}
                        className="rounded border-[#dadce0] text-[#1a73e8]"
                      />
                      <span className="font-semibold text-[#202124]">Secured Record</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isUrgent}
                        onChange={(e) => setIsUrgent(e.target.checked)}
                        className="rounded border-[#dadce0] text-[#1a73e8]"
                      />
                      <span className="font-semibold text-[#202124]">Urgent Delivery</span>
                    </label>

                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={skipOneLevel}
                        onChange={(e) => setSkipOneLevel(e.target.checked)}
                        className="rounded border-[#dadce0] text-[#1a73e8]"
                      />
                      <span className="font-semibold text-[#202124]">Skip One Level Routing</span>
                    </label>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div className="p-3 bg-[#e8f0fe] rounded-xl border border-blue-200">
                    <h4 className="font-semibold text-[#1a73e8] mb-1">Dynamic Tenant Attributes & Categorization Tags</h4>
                    <p className="text-[#5f6368]">Attributes defined in dynamic schema engine</p>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#5f6368] uppercase mb-1">Document Categorization Tags</label>
                    <div className="flex space-x-3 pt-1">
                      {['CABINET_RESOLUTION', 'INTER_MINISTERIAL', 'FINANCE_DIRECTIVE', 'LEGAL_AGREEMENT'].map((tg) => (
                        <label key={tg} className="flex items-center space-x-1.5 cursor-pointer font-medium">
                          <input
                            type="checkbox"
                            checked={selectedTags.includes(tg)}
                            onChange={(e) => {
                              if (e.target.checked) setSelectedTags([...selectedTags, tg]);
                              else setSelectedTags(selectedTags.filter(t => t !== tg));
                            }}
                            className="rounded border-[#dadce0] text-[#1a73e8]"
                          />
                          <span>{tg}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-[#5f6368] uppercase mb-1">Clearance Tag</label>
                    <input type="text" defaultValue="CONFIDENTIAL_DIRECTIVE" className="w-full px-3.5 py-2 border rounded-xl" />
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-4 text-center">
                  <div className="p-6 border border-[#dadce0] rounded-2xl bg-[#f8f9fa] space-y-3">
                    <Eye className="w-8 h-8 text-[#1a73e8] mx-auto" />
                    <h4 className="font-semibold text-sm">Amharic Formatted Letter Preview Ready</h4>
                    <button
                      type="button"
                      onClick={handlePreviewPdf}
                      className="px-4 py-2 bg-white border border-[#dadce0] text-[#202124] font-semibold rounded-xl inline-flex items-center space-x-2"
                    >
                      <Printer className="w-4 h-4 text-[#1a73e8]" />
                      <span>Render PDF Preview Modal</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-[#dadce0] flex justify-between items-center">
                {wizardStep > 1 ? (
                  <button type="button" onClick={() => setWizardStep(wizardStep - 1)} className="px-4 py-2 border rounded-xl">Back</button>
                ) : <div />}

                {wizardStep < 3 ? (
                  <button type="button" onClick={() => setWizardStep(wizardStep + 1)} className="px-4 py-2 bg-[#1a73e8] text-white rounded-xl font-semibold">Next Step ➔</button>
                ) : (
                  <button type="submit" className="px-5 py-2 bg-[#1a73e8] text-white rounded-xl font-semibold">Submit Record</button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Collaborative Team Joint Submission Modal */}
      {showTeamModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124] flex items-center space-x-2">
                <Users className="w-5 h-5 text-[#1a73e8]" />
                <span>Collaborative Joint Team Submission</span>
              </h3>
              <button onClick={() => setShowTeamModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleTeamSubmission} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Joint Submission Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Joint Inter-Ministerial Policy Directive"
                  value={teamTitle}
                  onChange={(e) => setTeamTitle(e.target.value)}
                  className="w-full px-3.5 py-2 border rounded-xl outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Co-Signing Team Member User IDs (Comma Separated)</label>
                <input
                  type="text"
                  required
                  value={teamMembers}
                  onChange={(e) => setTeamMembers(e.target.value)}
                  className="w-full px-3.5 py-2 border rounded-xl font-mono"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl">
                Initiate Collaborative Joint Submission
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Forward Routing Drawer with Common Amharic Remarks Selector */}
      {showForwardDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-96 h-full shadow-2xl border-l border-[#dadce0] flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-[#dadce0] pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Forward Record</h3>
              <button onClick={() => setShowForwardDrawer(false)} className="text-[#5f6368]"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-3 text-xs flex-1">
              <div className="p-3 bg-[#f8f9fa] border rounded-xl font-mono text-xs font-bold text-[#1a73e8]">
                {selectedRecord?.referenceNumber}
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Target Unit</label>
                <input type="text" value={targetUnit} onChange={(e) => setTargetUnit(e.target.value)} className="w-full px-3 py-2 border rounded-xl outline-none" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Target Position</label>
                <input type="text" value={targetPosition} onChange={(e) => setTargetPosition(e.target.value)} className="w-full px-3 py-2 border rounded-xl outline-none" />
              </div>

              {/* Common Amharic Remarks Dropdown Selector */}
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Standard Amharic Pre-Approved Remark</label>
                <select
                  onChange={(e) => setForwardRemark(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl bg-gray-50 font-medium"
                >
                  <option value="">Select standard remark...</option>
                  {commonRemarks.map((rem, idx) => (
                    <option key={idx} value={rem}>{rem}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Custom Remark</label>
                <textarea
                  rows={3}
                  value={forwardRemark}
                  onChange={(e) => setForwardRemark(e.target.value)}
                  className="w-full px-3 py-2 border rounded-xl outline-none"
                />
              </div>
            </div>
            <button onClick={handleForwardRecord} className="w-full py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl">
              Confirm Forwarding
            </button>
          </div>
        </div>
      )}

      {/* 5. Collaborator Comments Drawer */}
      {showCommentDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-96 h-full shadow-2xl border-l border-[#dadce0] flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Collaborator Discussion Comments</h3>
              <button onClick={() => setShowCommentDrawer(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="space-y-3 text-xs flex-1 overflow-y-auto">
              {recordHistory?.comments?.map((c: any, idx: number) => (
                <div key={idx} className="p-3 bg-[#f8f9fa] border rounded-xl space-y-1">
                  <div className="flex justify-between font-bold text-[#1a73e8]">
                    <span>{c.author}</span>
                    <span className="text-[10px] text-[#5f6368] font-normal">{c.timestamp}</span>
                  </div>
                  <p className="text-[#202124]">{c.comment}</p>
                </div>
              ))}
            </div>
            <form onSubmit={handleAddComment} className="space-y-2 pt-2 border-t text-xs">
              <input
                type="text"
                required
                placeholder="Write a collaborator comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="w-full px-3 py-2 border rounded-xl outline-none"
              />
              <button type="submit" className="w-full py-2 bg-[#1a73e8] text-white font-semibold rounded-xl">
                Post Discussion Comment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6 & 7. Digital Signature & Seal Modal */}
      {showSignModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Digital Signature & Seal Stamp</h3>
              <button onClick={() => setShowSignModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Signature Cryptographic Hash</label>
                <input type="text" value={signatureHash} onChange={(e) => setSignatureHash(e.target.value)} className="w-full px-3 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Official Seal Stamp Type</label>
                <select value={stampType} onChange={(e) => setStampType(e.target.value)} className="w-full px-3 py-2 border rounded-xl">
                  <option value="OFFICIAL_SEAL">Official Organizational Seal</option>
                  <option value="URGENT_SEAL">Urgent Dispatch Stamp</option>
                </select>
              </div>
            </div>
            <button onClick={handleSignAndStamp} className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl">
              Apply Digital Signature & Official Stamp
            </button>
          </div>
        </div>
      )}

      {/* 8. Incoming Mail Dispatch Modal */}
      {showIncomingModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124] flex items-center space-x-2">
                <Inbox className="w-5 h-5 text-cyan-600" />
                <span>Incoming External Mail Registration</span>
              </h3>
              <button onClick={() => setShowIncomingModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleIncomingRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Receiving Unit ID</label>
                <input type="text" value={receivingUnit} onChange={(e) => setReceivingUnit(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Sender Organization Info</label>
                <input type="text" value={senderInfo} onChange={(e) => setSenderInfo(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl">
                Register Incoming Mail Instance
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 9. Outgoing Mail Dispatch Modal */}
      {showOutgoingModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124] flex items-center space-x-2">
                <Send className="w-5 h-5 text-indigo-600" />
                <span>Outgoing External Mail Dispatch</span>
              </h3>
              <button onClick={() => setShowOutgoingModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleOutgoingRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Sending Unit ID</label>
                <input type="text" value={senderUnit} onChange={(e) => setSenderUnit(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">External Receiver List (Comma Separated)</label>
                <input type="text" value={receivers} onChange={(e) => setReceivers(e.target.value)} className="w-full px-3 py-2 border rounded-xl" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl">
                Dispatch Outgoing Mail Instance
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 11. Supervisor Escalation Modal */}
      {showEscalateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124] flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                <span>Supervisor Review Escalation</span>
              </h3>
              <button onClick={() => setShowEscalateModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleEscalateRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Supervisor Position ID</label>
                <input type="text" value={supervisorPosition} onChange={(e) => setSupervisorPosition(e.target.value)} className="w-full px-3 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Escalation Reason</label>
                <textarea rows={3} value={escalateReason} onChange={(e) => setEscalateReason(e.target.value)} className="w-full px-3 py-2 border rounded-xl outline-none" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl">
                Confirm Supervisor Escalation
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Archive Modal */}
      {showArchiveModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <h3 className="font-semibold text-base text-[#202124]">Archive to Record Box</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Record Box ID</label>
                <input type="text" value={boxId} onChange={(e) => setBoxId(e.target.value)} className="w-full px-3 py-2 border rounded-xl font-mono" />
              </div>
            </div>
            <button onClick={handleArchiveRecord} className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl">
              Archive Record to Box
            </button>
          </div>
        </div>
      )}

      {/* Mezgeb Audit History Drawer */}
      {showAuditDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-96 h-full shadow-2xl border-l border-[#dadce0] flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Mezgeb Audit Trail</h3>
              <button onClick={() => setShowAuditDrawer(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="space-y-4 text-xs flex-1 overflow-y-auto">
              <div className="border-l-2 border-[#1a73e8] pl-3 py-1 space-y-1">
                <div className="font-semibold text-[#1a73e8]">RECORD_SUBMITTED</div>
                <div className="text-[10px] text-[#5f6368]">2026-08-25 10:14 AM by user-123</div>
                <p className="text-[#5f6368]">Record submitted into outbox audit ledger.</p>
              </div>
              <div className="border-l-2 border-emerald-500 pl-3 py-1 space-y-1">
                <div className="font-semibold text-emerald-600">DIGITALLY_SIGNED</div>
                <div className="text-[10px] text-[#5f6368]">2026-08-25 11:30 AM</div>
                <p className="text-[#5f6368]">Signed with hash SHA256-78A90B32EF.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Render Preview Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-[#dadce0] shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-[#dadce0] flex items-center justify-between bg-[#f8f9fa]">
              <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2">
                <Printer className="w-4 h-4 text-[#1a73e8]" />
                <span>PDF Letter Render Preview (Amharic Headings & Seals)</span>
              </h3>
              <button onClick={() => setShowPdfModal(false)} className="text-[#5f6368]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50">
              <div 
                className="bg-white p-8 border border-gray-300 shadow-md text-xs font-serif leading-relaxed"
                dangerouslySetInnerHTML={{ __html: pdfPayload?.renderedHtmlPayload || '' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
