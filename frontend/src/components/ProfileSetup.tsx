import React, { useState, useEffect } from 'react';
import { User, Award, Calendar, ChevronRight } from 'lucide-react';


interface Profile {
  name: string;
  target_rank: number;
  exam_date: string;
}

interface ProfileSetupProps {
  onProfileSaved: (profile: Profile) => void;
  triggerOpen?: boolean;
  onClose?: () => void;
}

export const ProfileSetup: React.FC<ProfileSetupProps> = ({ onProfileSaved, triggerOpen = false, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetRank, setTargetRank] = useState(100);
  const [examDate, setExamDate] = useState('2027-02-01');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if profile exists in localStorage
    const saved = localStorage.getItem('gate_profile');
    if (!saved || triggerOpen) {
      if (saved && !name) {
        const parsed = JSON.parse(saved);
        setName(parsed.name || '');
        setTargetRank(parsed.target_rank || 100);
        setExamDate(parsed.exam_date || '2027-02-01');
      }
      setIsOpen(true);
    } else {
      const parsed = JSON.parse(saved);
      onProfileSaved(parsed);
    }
  }, [triggerOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    const profileData: Profile = {
      name: name.trim(),
      target_rank: Number(targetRank) || 100,
      exam_date: examDate,
    };

    try {
      // Sync with backend API
      await fetch('http://localhost:8000/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });

      localStorage.setItem('gate_profile', JSON.stringify(profileData));
      onProfileSaved(profileData);
      setIsOpen(false);
      if (onClose) onClose();
    } catch (err) {
      console.error('Failed to save profile to backend, saving locally:', err);
      // Save locally anyway as fallback
      localStorage.setItem('gate_profile', JSON.stringify(profileData));
      onProfileSaved(profileData);
      setIsOpen(false);
      if (onClose) onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-md bg-darkBg/80 border border-borderDark/80 rounded-3xl p-8 shadow-2xl backdrop-blur-xl overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute -top-12 -left-12 w-32 h-32 bg-brandPrimary/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-brandAccent/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black bg-gradient-to-r from-brandPrimary to-brandAccent bg-clip-text text-transparent tracking-wide">
              {triggerOpen ? 'UPDATE YOUR PROFILE' : 'WELCOME TO GATE DA'}
            </h2>
            <p className="text-gray-400 text-xs mt-1">
              Configure your preparation goals to unlock analytics and rank estimations.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <User size={14} className="text-brandPrimary" /> Name
              </label>
              <input
                type="text"
                required
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-darkBg/40 border border-borderDark/60 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-brandPrimary focus:ring-1 focus:ring-brandPrimary transition-all duration-200 placeholder:text-gray-600"
              />
            </div>

            {/* Target Rank Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <Award size={14} className="text-brandAccent" /> Target AIR Rank
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={100000}
                  required
                  placeholder="e.g. 50"
                  value={targetRank}
                  onChange={(e) => setTargetRank(Number(e.target.value))}
                  className="w-full bg-darkBg/40 border border-borderDark/60 rounded-xl pl-4 pr-12 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-brandPrimary focus:ring-1 focus:ring-brandPrimary transition-all duration-200 placeholder:text-gray-600"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-bold">
                  AIR
                </span>
              </div>
            </div>

            {/* Exam Date Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
                <Calendar size={14} className="text-brandGreen" /> Target Exam Date
              </label>
              <input
                type="date"
                required
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full bg-darkBg/40 border border-borderDark/60 rounded-xl px-4 py-2.5 text-sm text-gray-200 focus:outline-none focus:border-brandPrimary focus:ring-1 focus:ring-brandPrimary transition-all duration-200"
              />
            </div>

            <div className="pt-2 flex gap-3">
              {triggerOpen && onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 bg-darkBg/40 border border-borderDark/60 rounded-xl py-3 text-sm text-gray-400 font-bold hover:bg-darkBg/80 transition-all duration-200"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-brandPrimary to-brandAccent hover:opacity-90 active:scale-95 text-white font-bold rounded-xl py-3 text-sm flex items-center justify-center gap-2 shadow-lg shadow-brandPrimary/20 transition-all duration-200"
              >
                {loading ? 'Saving...' : triggerOpen ? 'Save Settings' : 'Launch Platform'}
                {!loading && <ChevronRight size={16} />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
