'use client';

import React, { useState } from 'react';
import { 
  Folder, File, Upload, Plus, HardDrive, History, 
  ExternalLink, FileSpreadsheet, Lock, CheckCircle2, X, ChevronRight, CornerDownRight, FileText,
  RefreshCw, FileCode, Printer, Check
} from 'lucide-react';
import api from '@/services/api';

export default function DmsModule() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showOnlyOfficeModal, setShowOnlyOfficeModal] = useState(false);
  const [showVersionDrawer, setShowVersionDrawer] = useState(false);
  const [showAddVersionModal, setShowAddVersionModal] = useState(false);

  const [selectedDoc, setSelectedDoc] = useState<any>(null);

  // Form Inputs
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('1048576');
  const [folderName, setFolderName] = useState('');
  const [commitMsg, setCommitMsg] = useState('Updated legal terms and executive signatures.');
  const [targetFormat, setTargetFormat] = useState('PDF');

  const [presignedUrlPayload, setPresignedUrlPayload] = useState<any>(null);
  const [onlyOfficeConfig, setOnlyOfficeConfig] = useState<any>(null);
  const [conversionJob, setConversionJob] = useState<any>(null);

  const [folders, setFolders] = useState([
    { folderId: 'FLD-1', folderName: 'Legal Contracts 2026', ownerUserId: 'user-123', count: 12, createdAt: '2026-08-20' },
    { folderId: 'FLD-2', folderName: 'Executive Directives', ownerUserId: 'user-123', count: 8, createdAt: '2026-08-22' },
    { folderId: 'FLD-3', folderName: 'Financial Budgets', ownerUserId: 'user-123', count: 4, createdAt: '2026-08-24' },
  ]);

  const [documents, setDocuments] = useState([
    { documentId: 'DOC-99', name: 'Vendor_Agreement_Draft.docx', size: '1.2 MB', version: 'v2', updatedAt: '2026-08-25', author: 'Senior Cabinet Secretary' },
    { documentId: 'DOC-100', name: 'Financial_Budget_Projection.xlsx', size: '3.4 MB', version: 'v1', updatedAt: '2026-08-24', author: 'Finance Directorate' },
    { documentId: 'DOC-101', name: 'National_Digital_Directive.pdf', size: '5.8 MB', version: 'v3', updatedAt: '2026-08-23', author: 'Legal Counsel' },
  ]);

  // 1. Presigned S3 Upload
  const handleGeneratePresignedUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/dms/presigned-upload', {
        fileName,
        mimeType: 'application/pdf',
        fileSize: parseInt(fileSize, 10),
        folderId: 'FLD-1',
      });

      setPresignedUrlPayload(res.data);
      alert('Presigned MinIO S3 upload URL generated! Direct upload ready.');
    } catch (err: any) {
      alert('Upload failed: ' + (err.response?.data?.message || err.message));
    }
  };

  // 2. Create Folder
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/dms/folders', {
        folderName,
        parentFolderId: 'ROOT',
      });

      setFolders([...folders, { folderId: res.data.folder.folderId, folderName, ownerUserId: 'user-123', count: 0, createdAt: '2026-08-25' }]);
      setShowFolderModal(false);
      setFolderName('');
      alert('DMS folder created successfully!');
    } catch (err: any) {
      alert('Folder creation failed: ' + err.message);
    }
  };

  // 3. Convert to PDF
  const handleConvertPdf = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/dms/convert-pdf', {
        inputObjectKey: selectedDoc?.name || 'document.docx',
        targetFormat,
      });

      setConversionJob(res.data.conversionJob);
      alert('Document PDF conversion completed!');
    } catch (err: any) {
      alert('Conversion failed: ' + err.message);
    }
  };

  // 4. Add Version Revision
  const handleAddVersion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/dms/versions', {
        documentId: selectedDoc?.documentId || 'DOC-99',
        objectKey: 'tenant-default/rev-' + Date.now(),
        fileSize: 1048576,
        commitMsg,
      });

      alert('New document version committed successfully!');
      setShowAddVersionModal(false);
    } catch (err: any) {
      alert('Add version failed: ' + err.message);
    }
  };

  // 5. OnlyOffice Co-Editing
  const handleLaunchOnlyOffice = async (docId: string, docName: string) => {
    try {
      const res = await api.post('/dms/onlyoffice/coedit-session', {
        documentId: docId,
        documentName: docName,
        fileType: docName.endsWith('.xlsx') ? 'xlsx' : 'docx',
      });

      setOnlyOfficeConfig(res.data.config);
      setShowOnlyOfficeModal(true);
    } catch (err: any) {
      alert('Failed to launch OnlyOffice: ' + err.message);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Workspace Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-[#dadce0] shadow-xs">
        <div>
          <h1 className="text-2xl font-normal text-[#202124]">
            Document Management <span className="font-semibold text-[#1a73e8]">(DMS)</span>
          </h1>
          <p className="text-xs text-[#5f6368] mt-1">
            Direct S3 presigned uploads, folder creation, PDF conversion jobs, version revisions, and OnlyOffice live co-editing.
          </p>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setShowFolderModal(true)}
            className="px-3.5 py-2.5 bg-white border border-[#dadce0] hover:bg-[#f8f9fa] text-[#202124] text-xs font-semibold rounded-xl flex items-center space-x-1.5 shadow-2xs"
          >
            <Folder className="w-4 h-4 text-amber-500" />
            <span>New Folder</span>
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center space-x-2"
          >
            <Upload className="w-4 h-4" />
            <span>Upload File (Presigned S3)</span>
          </button>
        </div>
      </div>

      {/* Storage Quota Card */}
      <div className="bg-white p-5 rounded-2xl border border-[#dadce0] shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-2xl bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#202124]">Storage Quota Usage (5.0 GB Quota)</h4>
            <p className="text-xs text-[#5f6368] mt-0.5">10.4 MB used across 3 active document versions</p>
          </div>
        </div>
        <div className="w-64">
          <div className="flex justify-between text-xs text-[#5f6368] font-medium mb-1.5">
            <span>0.2% used</span>
            <span>4.98 GB free</span>
          </div>
          <div className="w-full h-2.5 bg-[#f8f9fa] rounded-full overflow-hidden border border-[#dadce0]">
            <div className="h-full bg-[#1a73e8] w-[2%] rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Folders */}
        <div className="bg-white p-5 rounded-2xl border border-[#dadce0] shadow-xs space-y-3">
          <div className="flex items-center justify-between border-b border-[#dadce0] pb-3">
            <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2">
              <Folder className="w-4 h-4 text-[#1a73e8]" />
              <span>DMS Folder Hierarchy</span>
            </h3>
          </div>
          <div className="space-y-1.5 text-xs">
            {folders.map((f) => (
              <div key={f.folderId} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#f8f9fa] cursor-pointer transition border border-transparent hover:border-[#dadce0]">
                <div className="flex items-center space-x-2.5">
                  <Folder className="w-4 h-4 text-amber-500 fill-amber-100" />
                  <span className="font-semibold text-[#202124]">{f.folderName}</span>
                </div>
                <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-full font-bold text-[#5f6368]">{f.count} files</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Documents List */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-[#dadce0] shadow-xs overflow-hidden">
          <div className="p-4 border-b border-[#dadce0] bg-[#f8f9fa] flex items-center justify-between">
            <h3 className="font-semibold text-sm text-[#202124] flex items-center space-x-2">
              <FileText className="w-4 h-4 text-[#1a73e8]" />
              <span>Documents in Legal Contracts 2026</span>
            </h3>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f8f9fa] text-[#5f6368] uppercase font-semibold border-b border-[#dadce0]">
              <tr>
                <th className="p-3.5">Document Name</th>
                <th className="p-3.5">Size</th>
                <th className="p-3.5">Version</th>
                <th className="p-3.5 text-right">DMS Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dadce0] text-[#202124]">
              {documents.map((doc) => (
                <tr key={doc.documentId} className="hover:bg-[#f8f9fa] transition">
                  <td className="p-3.5">
                    <div className="flex items-center space-x-2 font-semibold">
                      <FileSpreadsheet className="w-4 h-4 text-[#1a73e8]" />
                      <span>{doc.name}</span>
                    </div>
                    <div className="text-[10px] text-[#5f6368] mt-0.5">Author: {doc.author} • Updated {doc.updatedAt}</div>
                  </td>
                  <td className="p-3.5 text-[#5f6368] font-medium">{doc.size}</td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-0.5 bg-blue-100 text-[#1a73e8] font-bold text-[11px] rounded-full">
                      {doc.version}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <button
                        onClick={() => { setSelectedDoc(doc); setShowConvertModal(true); }}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-[#5f6368] font-semibold rounded-lg flex items-center space-x-1"
                        title="Convert to PDF"
                      >
                        <Printer className="w-3 h-3 text-[#1a73e8]" />
                        <span>Convert PDF</span>
                      </button>
                      <button
                        onClick={() => { setSelectedDoc(doc); setShowVersionDrawer(true); }}
                        className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-[#5f6368] font-semibold rounded-lg flex items-center space-x-1"
                        title="Version Revisions"
                      >
                        <History className="w-3 h-3" />
                        <span>Versions</span>
                      </button>
                      <button
                        onClick={() => handleLaunchOnlyOffice(doc.documentId, doc.name)}
                        className="px-3 py-1 bg-[#e8f0fe] hover:bg-blue-200 text-[#1a73e8] font-semibold rounded-lg flex items-center space-x-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Co-Edit</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Create Folder Modal */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Create DMS Folder</h3>
              <button onClick={() => setShowFolderModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleCreateFolder} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Folder Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cabinet Resolutions 2026"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none"
                />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl">
                Create DMS Folder
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Convert to PDF Modal */}
      {showConvertModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Document PDF Conversion Job</h3>
              <button onClick={() => setShowConvertModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleConvertPdf} className="space-y-3 text-xs">
              <div className="p-3 bg-[#f8f9fa] border rounded-xl font-semibold text-[#1a73e8]">
                Input Object: {selectedDoc?.name}
              </div>
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Target Format</label>
                <select value={targetFormat} onChange={(e) => setTargetFormat(e.target.value)} className="w-full px-3 py-2 border rounded-xl">
                  <option value="PDF">PDF / A Standard</option>
                </select>
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl">
                Execute Conversion Job
              </button>
            </form>
            {conversionJob && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
                <div className="font-bold text-emerald-700">Conversion Job Completed!</div>
                <div className="text-[10px] text-emerald-600 font-mono">Job ID: {conversionJob.jobId}</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Direct Presigned S3 Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl overflow-hidden p-6 space-y-4">
            <h3 className="font-semibold text-base text-[#202124]">Direct S3 Presigned Upload</h3>
            <form onSubmit={handleGeneratePresignedUrl} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">File Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Master_Agreement.pdf"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#dadce0] rounded-xl outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button type="button" onClick={() => setShowUploadModal(false)} className="px-4 py-2 border rounded-xl font-medium">
                  Cancel
                </button>
                <button type="submit" className="px-4 py-2 bg-[#1a73e8] text-white rounded-xl font-semibold">
                  Generate Presigned S3 URL
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Document Version History Slide-Over Drawer */}
      {showVersionDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex justify-end">
          <div className="bg-white w-96 h-full shadow-2xl border-l border-[#dadce0] flex flex-col p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Version History</h3>
              <button onClick={() => setShowVersionDrawer(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <div className="space-y-3 text-xs flex-1">
              <div className="p-3 bg-[#f8f9fa] border rounded-xl font-semibold text-[#1a73e8] flex justify-between items-center">
                <span>{selectedDoc?.name}</span>
                <button onClick={() => setShowAddVersionModal(true)} className="px-2.5 py-1 bg-[#1a73e8] text-white text-[11px] font-bold rounded-lg">+ Add Version</button>
              </div>
              <div className="p-3 border rounded-xl space-y-1">
                <div className="flex justify-between font-bold">
                  <span>Version v2 (Current)</span>
                  <span className="text-[#1a73e8]">1.2 MB</span>
                </div>
                <div className="text-[10px] text-[#5f6368]">2026-08-25 14:10 by Senior Cabinet Secretary</div>
              </div>
              <div className="p-3 border rounded-xl space-y-1 bg-gray-50">
                <div className="flex justify-between font-bold text-gray-600">
                  <span>Version v1 (Archived)</span>
                  <span>1.0 MB</span>
                </div>
                <div className="text-[10px] text-[#5f6368]">2026-08-20 09:30 by Legal Counsel</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Version Revision Modal */}
      {showAddVersionModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-[#dadce0] shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124]">Add New Version Revision</h3>
              <button onClick={() => setShowAddVersionModal(false)}><X className="w-5 h-5 text-[#5f6368]" /></button>
            </div>
            <form onSubmit={handleAddVersion} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#5f6368] uppercase mb-1">Revision Commit Message</label>
                <textarea rows={3} value={commitMsg} onChange={(e) => setCommitMsg(e.target.value)} className="w-full px-3 py-2 border rounded-xl outline-none" />
              </div>
              <button type="submit" className="w-full py-2.5 bg-[#1a73e8] text-white font-semibold rounded-xl">
                Commit Version Revision
              </button>
            </form>
          </div>
        </div>
      )}

      {/* OnlyOffice Live Co-Editing Session Modal */}
      {showOnlyOfficeModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full border border-[#dadce0] shadow-2xl overflow-hidden p-6 space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-semibold text-base text-[#202124] flex items-center space-x-2">
                <ExternalLink className="w-5 h-5 text-[#1a73e8]" />
                <span>OnlyOffice Live Co-Editing Collaborative Session</span>
              </h3>
              <button onClick={() => setShowOnlyOfficeModal(false)} className="text-[#5f6368]"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-4 bg-[#f8f9fa] border border-[#dadce0] rounded-xl text-xs font-mono">
              <pre className="overflow-x-auto">{JSON.stringify(onlyOfficeConfig, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
