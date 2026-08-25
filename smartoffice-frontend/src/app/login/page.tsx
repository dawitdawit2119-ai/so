'use client';

import React, { useState } from 'react';
import { Lock, Mail, Phone, ShieldCheck, Key, ArrowRight, CheckCircle2, Building2, Sparkles } from 'lucide-react';
import api from '@/services/api';

export default function LoginPage() {
  const [username, setUsername] = useState('user-123');
  const [password, setPassword] = useState('password123');
  const [phoneNumber, setPhoneNumber] = useState('+251911223344');
  const [otpCode, setOtpCode] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/iam/login', { username, password });
      alert('Keycloak IAM login successful! Token issued. Proceeding to 2FA OTP verification.');
      
      // Request 2FA OTP
      await api.post('/iam/generate-otp', { userId: username, phoneNumber });
      setOtpSent(true);
      setShowOtpModal(true);
    } catch (err: any) {
      alert('Login failed: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const res = await api.post('/iam/verify-otp', { userId: username, otpCode });
      if (res.data.valid) {
        alert('2FA OTP Verified! Access Granted to SmartOffice Enterprise Kernel.');
        window.location.href = '/';
      } else {
        alert('Invalid OTP code. Please try again.');
      }
    } catch (err: any) {
      alert('OTP verification failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl border border-[#dadce0] shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="p-8 bg-gradient-to-r from-[#1a73e8] to-blue-700 text-white text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-white text-[#1a73e8] font-bold text-2xl flex items-center justify-center mx-auto shadow-lg">
            S
          </div>
          <h2 className="text-2xl font-bold tracking-tight">SmartOffice IAM</h2>
          <p className="text-xs text-blue-100">Keycloak OAuth2 & 2FA OTP Authentication Gateway</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Username / User ID</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5f6368]" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 border border-[#dadce0] rounded-xl text-sm outline-none focus:border-[#1a73e8]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5f6368]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 border border-[#dadce0] rounded-xl text-sm outline-none focus:border-[#1a73e8]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#5f6368] uppercase mb-1">2FA Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#5f6368]" />
              <input
                type="text"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 border border-[#dadce0] rounded-xl text-sm outline-none focus:border-[#1a73e8]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#1a73e8] hover:bg-[#1557b0] text-white font-semibold text-sm rounded-xl shadow-xs transition flex items-center justify-center space-x-2"
          >
            <span>Authenticate & Request 2FA OTP</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* 2FA OTP Verification Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-[#dadce0] shadow-2xl p-6 space-y-4 text-center">
            <div className="w-12 h-12 rounded-full bg-blue-100 text-[#1a73e8] flex items-center justify-center mx-auto">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-[#202124]">Enter 2FA OTP Code</h3>
              <p className="text-xs text-[#5f6368] mt-1">A 6-digit verification code was dispatched to {phoneNumber}.</p>
            </div>
            <input
              type="text"
              placeholder="000000"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
              className="w-full text-center tracking-widest text-2xl font-mono py-2.5 border border-[#dadce0] rounded-xl outline-none focus:border-[#1a73e8]"
            />
            <button
              onClick={handleVerifyOtp}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs"
            >
              Verify OTP & Sign In
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
