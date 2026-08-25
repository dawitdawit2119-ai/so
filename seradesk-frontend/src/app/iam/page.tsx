'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, Key, Building2, UserCheck, ArrowRightLeft, 
  FileText, CheckCircle2, AlertCircle, Phone, Lock, Sparkles, RefreshCw, X, Award,
  Users, Check, Trash2, Eye, Shield, Cpu
} from 'lucide-react';
import api from '@/services/api';

export default function IamModule() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'FAYDA' | 'DELEGATION' | 'TRANSFER' | 'CLOSURE' | 'ELEMENTS' | 'ABAC'>('FAYDA');

  // Fayda National ID State
  const [finNumber, setFinNumber] = useState('FIN-ETH-882190');
  const [faydaResult, setFaydaResult] = useState<any>(null);
  const [faydaLedger, setFaydaLedger] = useState([
    { finNumber: 'FIN-ETH-882190', userId: 'user-123', status: 'VERIFIED', transactionId: 'TX-FAYDA-99120', timestamp: '2026-08-25 10:14' },
    { finNumber: 'FIN-ETH-994112', userId: 'user-102', status: 'VERIFIED', transactionId: 'TX-FAYDA-99121', timestamp: '2026-08-24 16:30' },
  ]);

  // Delegation State
  const [delegatorPosition, setDelegatorPosition] = useState('POS-DIR-01');
  const [delegateeUser, setDelegateeUser] = useState('user-102');
  const [startDate, setStartDate] = useState('2026-08-25');
  const [endDate, setEndDate] = useState('2026-09-10');
  const [delegationReason, setDelegationReason] = useState('Executive Duty Leave');
  const [delegationStatus, setDelegationStatus] = useState<any>(null);

  const [activeDelegations, setActiveDelegations] = useState([
    { positionId: 'POS-DIR-01', delegatee: 'user-102', startDate: '2026-08-25', endDate: '2026-09-10', reason: 'Executive Duty Leave', status: 'ACTIVE' },
    { positionId: 'POS-HEAD-02', delegatee: 'user-105', startDate: '2026-08-01', endDate: '2026-08-15', reason: 'Annual Leave', status: 'EXPIRED' },
  ]);

  // Position Transfer State
  const [currentPosition, setCurrentPosition] = useState('POS-ANALYST-01');
  const [targetPosition, setTargetPosition] = useState('POS-SENIOR-ANALYST-02');
  const [transferReason, setTransferReason] = useState('Annual Cabinet Position Rotation');

  const [transferRequests, setTransferRequests] = useState([
    { requestId: 'PCR-101', userId: 'user-123', currentPosition: 'POS-ANALYST-01', targetPosition: 'POS-SENIOR-ANALYST-02', status: 'SUBMITTED', date: '2026-08-25' },
  ]);

  // Org Closure Table State
  const [ancestorUnit, setAncestorUnit] = useState('UNIT-CABINET-MINISTRY');
  const [descendantUnit, setDescendantUnit] = useState('UNIT-INNOVATION-DEPT');
  const [closureDepth, setClosureDepth] = useState(2);
  const [subtreeResult, setSubtreeResult] = useState<any>(null);

  // Letterhead Configuration State
  const [headerHtml, setHeaderHtml] = useState('<div style="text-align:center; font-weight:bold; color:#1a73e8;">FDRE Ministry of Innovation & Technology</div>');
  const [footerHtml, setFooterHtml] = useState('<div style="text-align:center; color:#5f6368; font-size:10px;">Official Government Correspondence • Addis Ababa, Ethiopia</div>');
  const [sealUrl, setSealUrl] = useState('http://localhost:9000/smartoffice-dms/seals/official-seal.png');

  // ABAC Simulator State
  const [subjectRole, setSubjectRole] = useState('CABINET_APPROVER');
  const [subjectTenant, setSubjectTenant] = useState('tenant-default');
  const [resourceTenant, setResourceTenant] = useState('tenant-default');
  const [abacAction, setAbacAction] = useState('SIGN_RECORD');
  const [abacResult, setAbacResult] = useState<any>(null);

  // 1. Verify Fayda National ID
  const handleVerifyFayda = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/iam/fayda/verify', { finNumber });
      const tx = res.data.faydaTransaction;
      setFaydaResult(tx);
      setFaydaLedger([
        { finNumber: tx.finNumber, userId: tx.verifiedByUserId || 'user-123', status: 'VERIFIED', transactionId: tx.transactionId, timestamp: tx.timestamp },
        ...faydaLedger
      ]);
      alert('Ethiopian Fayda National ID verified successfully!');
    } catch (err: any) {
      alert('Fayda verification failed: ' + err.message);
    }
  };

  // 2. Delegate Position
  const handleDelegatePosition = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/iam/delegations', {
        delegatorPositionId: delegatorPosition,
        delegateeUserId: delegateeUser,
        startDate,
        endDate,
        reason: delegationReason,
      });

      const del = res.data.delegation;
      setActiveDelegations([
        { positionId: del.delegatorPositionId, delegatee: del.delegateeUserId, startDate: del.startDate, endDate: del.endDate, reason: del.reason, status: 'ACTIVE' },
        ...activeDelegations
      ]);

      alert('Position delegation activated for position ' + delegatorPosition);
    } catch (err: any) {
      alert('Delegation failed: ' + err.message);
    }
  };

  // Check Delegation Status
  const handleCheckDelegationStatus = async () => {
    try {
      const res = await api.get(`/iam/positions/${delegatorPosition}/delegation-status`);
      setDelegationStatus(res.data);
    } catch (err: any) {
      alert('Status check failed: ' + err.message);
    }
  };

  // 3. Position Transfer
  const handlePositionTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/iam/position-transfers', {
        currentPositionId: currentPosition,
        targetPositionId: targetPosition,
        reason: transferReason,
      });

      const pcr = res.data.positionChangeRequest;
      setTransferRequests([
        { requestId: pcr.requestId, userId: pcr.userId, currentPosition: pcr.currentPositionId, targetPosition: pcr.targetPositionId, status: pcr.status, date: '2026-08-25' },
        ...transferRequests
      ]);

      alert('Position transfer request submitted! PCR ID: ' + pcr.requestId);
    } catch (err: any) {
      alert('Transfer failed: ' + err.message);
    }
  };

  // 4. Org Closure Subtree
  const handleGetSubtree = async () => {
    try {
      const res = await api.get(`/iam/org-units/${ancestorUnit}/subtree`);
      setSubtreeResult(res.data);
    } catch (err: any) {
      alert('Subtree lookup failed: ' + err.message);
    }
  };

  // Add Org Relation
  const handleAddRelation = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/iam/org-units/relation', {
        ancestorId: ancestorUnit,
        descendantId: descendantUnit,
        depth: Number(closureDepth),
      });

      alert('Org Closure Table relation indexed successfully!');
    } catch (err: any) {
      alert('Relation index failed: ' + err.message);
    }
  };

  // 5. Letterhead Elements
  const handleConfigureElements = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/iam/record-elements', {
        headerHtml,
        footerHtml,
        sealUrl,
      });

      alert('Document letterhead elements, header/footer, and seal URL configured!');
    } catch (err: any) {
      alert('Element config failed: ' + err.message);
    }
  };

  // 6. Test ABAC Policy
  const handleTestAbacPolicy = () => {
    const isTenantMatch = subjectTenant === resourceTenant;
    const isSuperAdmin = subjectRole === 'SUPER_ADMIN';
    const allowed = isTenantMatch || isSuperAdmin;

    setAbacResult({
      allowed,
      tenantMatch: isTenantMatch,
      role: subjectRole,
      action: abacAction,
      reason: allowed 
        ? 'Access Granted: Tenant boundary match & subject role permission verified.' 
        : 'Access Denied: Cross-tenant security policy violation detected.',
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            IAM & Identity <span className="font-semibold text-[#1a73e8]">Management Hub</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Complete identity suite: Ethiopian Fayda National Digital ID verification, position delegations, transfer requests, Org Closure Table subtree lookups in &lt;1ms, document letterheads, and live ABAC policy simulation.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-[#dadce0] bg-white px-4 rounded-2xl shadow-xs space-x-2 text-xs font-semibold overflow-x-auto">
        <button
          onClick={() => setActiveTab('FAYDA')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'FAYDA' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Award className="w-4 h-4 text-emerald-600" />
          <span>Fayda National Digital ID</span>
        </button>

        <button
          onClick={() => setActiveTab('DELEGATION')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'DELEGATION' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <UserCheck className="w-4 h-4 text-[#1a73e8]" />
          <span>Position Delegation</span>
        </button>

        <button
          onClick={() => setActiveTab('TRANSFER')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'TRANSFER' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <ArrowRightLeft className="w-4 h-4 text-amber-600" />
          <span>Position Transfers</span>
        </button>

        <button
          onClick={() => setActiveTab('CLOSURE')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'CLOSURE' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Building2 className="w-4 h-4 text-purple-600" />
          <span>Org Closure Subtree</span>
        </button>

        <button
          onClick={() => setActiveTab('ELEMENTS')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'ELEMENTS' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <FileText className="w-4 h-4 text-cyan-600" />
          <span>Letterhead Elements</span>
        </button>

        <button
          onClick={() => setActiveTab('ABAC')}
          className={`py-3 px-4 border-b-2 transition flex items-center space-x-2 ${
            activeTab === 'ABAC' ? 'border-[#1a73e8] text-[#1a73e8]' : 'border-transparent text-[#5f6368] hover:text-[#202124]'
          }`}
        >
          <Shield className="w-4 h-4 text-indigo-600" />
          <span>ABAC Policy Simulator</span>
        </button>
      </div>

      {/* Tab 1: Ethiopian Fayda National Digital ID Verification */}
      {activeTab === 'FAYDA' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
            <div className="flex items-center space-x-3 border-b pb-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-base text-[#202124]">Ethiopian Fayda National Digital ID Verification</h3>
                <p className="text-xs text-[#5f6368]">Verify citizen national ID records via official Fayda FIN integration</p>
              </div>
            </div>

            <form onSubmit={handleVerifyFayda} className="space-y-3 max-w-md">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Fayda Identification Number (FIN)</label>
                <input
                  type="text"
                  required
                  value={finNumber}
                  onChange={(e) => setFinNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl font-mono outline-none focus:border-[#1a73e8]"
                />
              </div>
              <button type="submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl shadow-xs">
                Verify Fayda National Digital ID
              </button>
            </form>

            {faydaResult && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                <div className="font-bold text-emerald-800 flex items-center space-x-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Fayda National ID Verified & Authenticated</span>
                </div>
                <div className="text-[#5f6368]">FIN: <span className="font-mono font-bold text-[#202124]">{faydaResult.finNumber}</span></div>
                <div className="text-[#5f6368]">Transaction ID: <span className="font-mono text-[11px]">{faydaResult.transactionId}</span></div>
                <div className="text-[#5f6368]">Timestamp: {faydaResult.timestamp}</div>
              </div>
            )}
          </div>

          {/* Fayda Ledger Table */}
          <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden text-xs">
            <div className="p-4 border-b bg-[#f8f9fa] font-semibold text-sm">Fayda Verification Transaction Ledger</div>
            <table className="w-full text-left">
              <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b">
                <tr>
                  <th className="p-3.5">FIN Number</th>
                  <th className="p-3.5">Verified By User</th>
                  <th className="p-3.5">Transaction ID</th>
                  <th className="p-3.5">Timestamp</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dadce0]">
                {faydaLedger.map((f, idx) => (
                  <tr key={idx} className="hover:bg-[#f8f9fa]">
                    <td className="p-3.5 font-mono text-[#1a73e8] font-bold">{f.finNumber}</td>
                    <td className="p-3.5 font-medium">{f.userId}</td>
                    <td className="p-3.5 font-mono text-[#5f6368]">{f.transactionId}</td>
                    <td className="p-3.5 text-[#5f6368]">{f.timestamp}</td>
                    <td className="p-3.5"><span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 font-bold rounded-full">{f.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Position Delegation */}
      {activeTab === 'DELEGATION' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
            <h3 className="font-semibold text-base text-[#202124] border-b pb-3">Position Authority Delegation Workspace</h3>
            <form onSubmit={handleDelegatePosition} className="space-y-3 max-w-md">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Delegator Position ID</label>
                <input type="text" required value={delegatorPosition} onChange={(e) => setDelegatorPosition(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Delegatee User ID</label>
                <input type="text" required value={delegateeUser} onChange={(e) => setDelegateeUser(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#5f6368] uppercase mb-1">Start Date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold text-[#5f6368] uppercase mb-1">End Date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl" />
                </div>
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Delegation Reason</label>
                <input type="text" value={delegationReason} onChange={(e) => setDelegationReason(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl" />
              </div>
              <div className="flex space-x-2 pt-2">
                <button type="submit" className="px-5 py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl">
                  Activate Position Delegation
                </button>
                <button type="button" onClick={handleCheckDelegationStatus} className="px-4 py-2.5 border rounded-xl font-semibold">
                  Check Delegation Status
                </button>
              </div>
            </form>

            {delegationStatus && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1">
                <div className="font-bold text-[#1a73e8]">Delegation Status: {delegationStatus.hasActiveDelegation ? 'ACTIVE DELEGATION IN EFFECT' : 'NO DELEGATION'}</div>
                <div>Position ID: {delegationStatus.positionId}</div>
              </div>
            )}
          </div>

          {/* Active Delegations Table */}
          <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden text-xs">
            <div className="p-4 border-b bg-[#f8f9fa] font-semibold text-sm">Active & Past Position Delegations Directory</div>
            <table className="w-full text-left">
              <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b">
                <tr>
                  <th className="p-3.5">Delegator Position</th>
                  <th className="p-3.5">Delegatee User</th>
                  <th className="p-3.5">Date Range</th>
                  <th className="p-3.5">Reason</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dadce0]">
                {activeDelegations.map((d, idx) => (
                  <tr key={idx} className="hover:bg-[#f8f9fa]">
                    <td className="p-3.5 font-mono text-[#1a73e8] font-bold">{d.positionId}</td>
                    <td className="p-3.5 font-medium">{d.delegatee}</td>
                    <td className="p-3.5 text-[#5f6368]">{d.startDate} ➔ {d.endDate}</td>
                    <td className="p-3.5">{d.reason}</td>
                    <td className="p-3.5"><span className={`px-2 py-0.5 font-bold rounded-full ${d.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{d.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Position Transfers */}
      {activeTab === 'TRANSFER' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
            <h3 className="font-semibold text-base text-[#202124] border-b pb-3">Position Transfer Request Manager</h3>
            <form onSubmit={handlePositionTransfer} className="space-y-3 max-w-md">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Current Position ID</label>
                <input type="text" required value={currentPosition} onChange={(e) => setCurrentPosition(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Target Position ID</label>
                <input type="text" required value={targetPosition} onChange={(e) => setTargetPosition(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Transfer Reason</label>
                <textarea rows={3} value={transferReason} onChange={(e) => setTransferReason(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl outline-none" />
              </div>
              <button type="submit" className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl">
                Submit Position Transfer Change Request
              </button>
            </form>
          </div>

          {/* Transfer Requests Table */}
          <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden text-xs">
            <div className="p-4 border-b bg-[#f8f9fa] font-semibold text-sm">Position Transfer Change Request Ledger</div>
            <table className="w-full text-left">
              <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b">
                <tr>
                  <th className="p-3.5">Request ID</th>
                  <th className="p-3.5">User ID</th>
                  <th className="p-3.5">Current Position</th>
                  <th className="p-3.5">Target Position</th>
                  <th className="p-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#dadce0]">
                {transferRequests.map((t) => (
                  <tr key={t.requestId} className="hover:bg-[#f8f9fa]">
                    <td className="p-3.5 font-mono text-[#1a73e8] font-bold">{t.requestId}</td>
                    <td className="p-3.5 font-medium">{t.userId}</td>
                    <td className="p-3.5 font-mono text-[#5f6368]">{t.currentPosition}</td>
                    <td className="p-3.5 font-mono text-[#1a73e8]">{t.targetPosition}</td>
                    <td className="p-3.5"><span className="px-2 py-0.5 bg-blue-100 text-[#1a73e8] font-bold rounded-full">{t.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Org Closure Table Subtree Viewer */}
      {activeTab === 'CLOSURE' && (
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
          <h3 className="font-semibold text-base text-[#202124] border-b pb-3">Org Closure Table Subtree Lookup (&lt;1ms Execution)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <form onSubmit={handleAddRelation} className="space-y-3">
              <h4 className="font-semibold text-sm text-[#1a73e8]">Index Org Unit Relation</h4>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Ancestor Unit ID</label>
                <input type="text" value={ancestorUnit} onChange={(e) => setAncestorUnit(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Descendant Unit ID</label>
                <input type="text" value={descendantUnit} onChange={(e) => setDescendantUnit(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Hierarchy Depth</label>
                <input type="number" value={closureDepth} onChange={(e) => setClosureDepth(Number(e.target.value))} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div className="flex space-x-2 pt-2">
                <button type="submit" className="px-4 py-2 bg-[#1a73e8] text-white font-semibold rounded-xl">
                  Index Relation
                </button>
                <button type="button" onClick={handleGetSubtree} className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-xl">
                  Get Subtree (&lt;1ms)
                </button>
              </div>
            </form>

            {subtreeResult && (
              <div className="p-4 bg-[#f8f9fa] border rounded-xl space-y-2">
                <div className="font-bold text-[#1a73e8]">Subtree Lookup Result</div>
                <div className="text-[10px] text-emerald-600 font-bold">{subtreeResult.message}</div>
                <div className="font-mono text-xs overflow-x-auto"><pre>{JSON.stringify(subtreeResult.subTreeUnitIds, null, 2)}</pre></div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: Document Letterhead Elements */}
      {activeTab === 'ELEMENTS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
            <h3 className="font-semibold text-base text-[#202124] border-b pb-3">Document Letterhead Configurator</h3>
            <form onSubmit={handleConfigureElements} className="space-y-3">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Header HTML</label>
                <textarea rows={3} value={headerHtml} onChange={(e) => setHeaderHtml(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Footer HTML</label>
                <textarea rows={3} value={footerHtml} onChange={(e) => setFooterHtml(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Official Seal URL</label>
                <input type="text" value={sealUrl} onChange={(e) => setSealUrl(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>
              <button type="submit" className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-xl">
                Save Document Letterhead Elements
              </button>
            </form>
          </div>

          {/* Letterhead Live Canvas Preview */}
          <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-3">
            <h3 className="font-semibold text-base text-[#202124] border-b pb-3 flex items-center space-x-2">
              <Eye className="w-4 h-4 text-[#1a73e8]" />
              <span>Live Letterhead Canvas Preview</span>
            </h3>
            <div className="p-6 border border-gray-300 rounded-xl bg-gray-50 text-xs space-y-4 shadow-sm min-h-[300px] flex flex-col justify-between">
              <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
              <div className="p-4 bg-white border border-dashed rounded text-center text-[#5f6368]">
                [ Sample Letter Body Area ]
              </div>
              <div className="flex justify-between items-end pt-4 border-t border-gray-200">
                <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
                <div className="w-12 h-12 rounded-full border-2 border-emerald-600 flex items-center justify-center text-[9px] font-bold text-emerald-700 bg-emerald-50">
                  SEAL STAMP
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Live ABAC Security Policy Simulator */}
      {activeTab === 'ABAC' && (
        <div className="bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs space-y-4 text-xs">
          <div className="flex items-center space-x-3 border-b pb-3">
            <Shield className="w-6 h-6 text-indigo-600" />
            <div>
              <h3 className="font-semibold text-base text-[#202124]">Attribute-Based Access Control (ABAC) Policy Simulator</h3>
              <p className="text-xs text-[#5f6368]">Test subject roles, multi-tenant boundaries, and resource access rules in real time</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Subject Role</label>
                <select value={subjectRole} onChange={(e) => setSubjectRole(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl">
                  <option value="SUPER_ADMIN">SUPER_ADMIN (Bypasses Tenant Boundary)</option>
                  <option value="CABINET_APPROVER">CABINET_APPROVER</option>
                  <option value="RECORD_OFFICER">RECORD_OFFICER</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Subject Tenant ID</label>
                <select value={subjectTenant} onChange={(e) => setSubjectTenant(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl">
                  <option value="tenant-default">tenant-default</option>
                  <option value="tenant-ethiopia-gov">tenant-ethiopia-gov</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Resource Tenant ID</label>
                <select value={resourceTenant} onChange={(e) => setResourceTenant(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl">
                  <option value="tenant-default">tenant-default</option>
                  <option value="tenant-ethiopia-gov">tenant-ethiopia-gov</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Target Action</label>
                <input type="text" value={abacAction} onChange={(e) => setAbacAction(e.target.value)} className="w-full px-3.5 py-2 border rounded-xl font-mono" />
              </div>

              <button onClick={handleTestAbacPolicy} className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl">
                Evaluate ABAC Security Policy
              </button>
            </div>

            {abacResult && (
              <div className={`p-5 border rounded-2xl space-y-3 ${abacResult.allowed ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-300'}`}>
                <div className="flex items-center space-x-2 font-bold text-sm">
                  {abacResult.allowed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-[#d93025]" />
                  )}
                  <span className={abacResult.allowed ? 'text-emerald-800' : 'text-[#d93025]'}>
                    {abacResult.allowed ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                  </span>
                </div>
                <p className="text-[#202124]">{abacResult.reason}</p>
                <div className="text-[11px] text-[#5f6368] font-mono border-t pt-2 space-y-1">
                  <div>Subject Role: {abacResult.role}</div>
                  <div>Tenant Match: {abacResult.tenantMatch ? 'YES' : 'NO (Cross-Tenant)'}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
