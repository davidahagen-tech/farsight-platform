import { useState, useEffect } from 'react';
import { X, Calendar, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface RemindMeModalProps {
  isOpen: boolean;
  onClose: () => void;
  predictionId: string;
  predictionTopic: string;
  userEmail: string;
  onSuccess: () => void;
}

export default function RemindMeModal({
  isOpen,
  onClose,
  predictionId,
  predictionTopic,
  userEmail,
  onSuccess,
}: RemindMeModalProps) {
  const [email, setEmail] = useState(userEmail);
  const [selectedDate, setSelectedDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  const maxDateObj = new Date();
  maxDateObj.setDate(maxDateObj.getDate() + 30);
  const maxDate = maxDateObj.toISOString().split('T')[0];

  useEffect(() => {
    setEmail(userEmail);
  }, [userEmail]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !email) return;

    setIsSubmitting(true);

    try {
      const remindAtDate = new Date(selectedDate);
      remindAtDate.setUTCHours(7, 0, 0, 0);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('Not authenticated');
      }

      const { error } = await supabase.from('farsight_reminders').insert({
        user_id: user.id,
        prediction_id: predictionId,
        email: email,
        remind_at: remindAtDate.toISOString(),
        status: 'pending',
      });

      if (error) throw error;

      const formattedDate = new Date(selectedDate).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });

      setToast({
        message: `We'll remind you on ${formattedDate}`,
        type: 'success',
      });

      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1500);
    } catch (error) {
      console.error('Error setting reminder:', error);
      setToast({
        message: 'Something went wrong — please try again',
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
        onClick={onClose}
      />
      <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div className="bg-surface border border-white/10 rounded-2xl shadow-2xl max-w-md w-full p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <h3 className="text-xl font-bold text-white mb-2">Set Reminder</h3>
          <p className="text-gray-400 text-sm mb-6">
            Get notified when it's time to act on: <span className="text-cyan-400">{predictionTopic}</span>
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-300 mb-2">
                <Mail className="w-4 h-4" />
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-300 mb-2">
                <Calendar className="w-4 h-4" />
                Remind me on
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={minDate}
                max={maxDate}
                required
                className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <p className="text-xs text-gray-500 mt-1">
                Select a date between tomorrow and 30 days from now
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !selectedDate || !email}
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                {isSubmitting ? 'Setting...' : 'Set Reminder'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-gray-400 hover:text-white transition-colors text-sm font-medium"
              >
                Cancel
              </button>
            </div>
          </form>

          {toast && (
            <div
              className={`absolute bottom-4 left-4 right-4 p-3 rounded-lg text-sm font-medium ${
                toast.type === 'success'
                  ? 'bg-green-500/20 border border-green-500/40 text-green-400'
                  : 'bg-red-500/20 border border-red-500/40 text-red-400'
              }`}
            >
              {toast.message}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
