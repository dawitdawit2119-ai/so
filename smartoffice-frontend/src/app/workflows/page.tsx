'use client';

import React, { useState, useEffect } from 'react';
import { GitMerge, Check, X, Clock, UserCheck, Play, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '@/services/api';

export default function WorkflowModule() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [documentId, setDocumentId] = useState('DOC-99');
  const [selectedTask, setSelectedTask] = useState<any>(null);
  const [approvalComment, setApprovalComment] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/workflows/tasks?group=MANAGERS');
      setTasks(res.data);
    } catch (err) {
      setTasks([
        { taskId: 'TASK-101', taskName: 'Manager Review & Approval', processInstanceId: 'PROC-8821', createTime: '2026-08-25 14:20' }
      ]);
    }
  };

  const handleStartWorkflow = async () => {
    try {
      const res = await api.post('/workflows/start', { documentId });
      alert('Dynamic Flowable BPMN 2.0 process instance started! Instance ID: ' + res.data.processInstanceId);
      fetchTasks();
    } catch (err: any) {
      alert('Failed to start workflow: ' + err.message);
    }
  };

  const handleCompleteTask = async (approved: boolean) => {
    try {
      await api.post('/workflows/complete', { taskId: selectedTask.taskId, approved });
      alert(`Task ${selectedTask.taskId} completed! Decision: ${approved ? 'APPROVED' : 'REJECTED'}`);
      setSelectedTask(null);
      fetchTasks();
    } catch (err: any) {
      alert('Task completion failed: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Flowable BPMN 2.0 <span className="font-semibold text-[#1a73e8]">Workflows</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Executable BPMN 2.0 process engine, candidate group task queues, and exclusive approval gateways.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={documentId}
            onChange={(e) => setDocumentId(e.target.value)}
            className="px-3.5 py-2 bg-[#f8f9fa] border border-[#dadce0] rounded-xl text-xs outline-none focus:border-[#1a73e8]"
            placeholder="Document ID"
          />
          <button
            onClick={handleStartWorkflow}
            className="px-4 py-2 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-xl shadow-xs flex items-center space-x-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Launch BPMN Process</span>
          </button>
        </div>
      </div>

      {/* BPMN Process Pipeline Visualizer */}
      <div className="bg-white p-5 rounded-2xl border border-[#dadce0] shadow-xs space-y-3">
        <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2">
          <GitMerge className="w-4 h-4 text-[#1a73e8]" />
          <span>Active Process Flow Visualizer (documentApprovalProcess)</span>
        </h3>
        <div className="grid grid-cols-5 gap-2 text-center text-xs">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl font-medium text-[#1a73e8]">
            Start Event
          </div>
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl font-bold text-amber-900 shadow-2xs">
            1. Manager Review & Approval
          </div>
          <div className="p-3 bg-gray-50 border border-[#dadce0] rounded-xl text-[#5f6368]">
            Exclusive Gateway
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700">
            Publish Event
          </div>
          <div className="p-3 bg-gray-50 border border-[#dadce0] rounded-xl text-[#5f6368]">
            End Event
          </div>
        </div>
      </div>

      {/* Pending Tasks Queue Table */}
      <div className="bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden">
        <div className="p-4 border-b border-[#dadce0] bg-[#f8f9fa] flex items-center justify-between">
          <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2">
            <UserCheck className="w-4 h-4 text-[#1a73e8]" />
            <span>Pending Candidate Group Tasks (Candidate Group: MANAGERS)</span>
          </h3>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b border-[#dadce0]">
            <tr>
              <th className="p-3.5">Task ID</th>
              <th className="p-3.5">Process Step Name</th>
              <th className="p-3.5">Process Instance ID</th>
              <th className="p-3.5">Created At</th>
              <th className="p-3.5 text-right">Approval Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#dadce0] text-[#202124]">
            {tasks.map((t) => (
              <tr key={t.taskId} className="hover:bg-[#f8f9fa] transition">
                <td className="p-3.5 font-mono text-xs text-[#1a73e8] font-bold">{t.taskId}</td>
                <td className="p-3.5 font-semibold text-sm">{t.taskName}</td>
                <td className="p-3.5 text-[#5f6368] font-mono">{t.processInstanceId}</td>
                <td className="p-3.5 text-[#5f6368]">{t.createTime}</td>
                <td className="p-3.5 text-right">
                  <button
                    onClick={() => setSelectedTask(t)}
                    className="px-3 py-1.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold rounded-xl"
                  >
                    Review Task
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Task Approval Modal */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Manager Approval Review</h3>
              <button onClick={() => setSelectedTask(null)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="p-3 bg-[#f8f9fa] border rounded-xl font-mono text-xs">
                Task ID: <span className="font-bold text-[#1a73e8]">{selectedTask.taskId}</span>
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Approval Comment Note</label>
                <textarea
                  rows={3}
                  value={approvalComment}
                  onChange={(e) => setApprovalComment(e.target.value)}
                  placeholder="Enter manager approval remarks..."
                  className="w-full px-3 py-2 border rounded-xl outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleCompleteTask(true)}
                className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl flex items-center justify-center space-x-1"
              >
                <Check className="w-4 h-4" />
                <span>Approve Step</span>
              </button>
              <button
                onClick={() => handleCompleteTask(false)}
                className="py-2.5 bg-[#d93025] hover:bg-red-700 text-white font-semibold rounded-xl flex items-center justify-center space-x-1"
              >
                <X className="w-4 h-4" />
                <span>Reject Step</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
