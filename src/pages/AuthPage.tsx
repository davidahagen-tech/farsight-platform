import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Mail, ArrowRight, Eye, EyeOff, Crown, Check, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';

const PLATFORMS = ['TikTok', 'Instagram Reels', 'YouTube Shorts', 'YouTube', 'All of the above'];
const FRUSTRATIONS = [
  'I never know what topic to create next',
  'My videos get no views even when I work hard on them',
  'I spend hours creating content with little to show for it',
  'I know I should post more but run out of ideas',
  'I can\'t figure out the right timing or format to go viral',
];

export default function AuthPage() {
  const isViralBrain = window.location.hostname.includes('viralbrain');
  const params = new URLSearchParams(window.location.search);
  const isFounding = params.get('founding') === 'true';

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);

  const [foundingStep, setFoundingStep] = useState<'questions' | 'account' | 'success'>(
    isFounding ? 'questions' : 'account'
  );
  const [niche, setNiche] = useState('');
  const [platform, setPlatform] = useState('');
  const [frustration, setFrustration] = useState('');
  const [customNiche, setCustomNiche] = useState('');

  const { signIn, signUp, user } = useAuth();

  useEffect(() => {
    if (user && foundingStep !== 'success') {
      if (!isFounding) {
        const returnTo = params.get('returnTo') || '/pricing';
        window.location.href = returnTo;
      }
    }
  }, [user]);

  const writeFoundingApplication = async (
    userId: string | null,
    userEmail: string,
    nicheValue: string,
    platformValue: string,
    frustrationValue: string
  ) => {
    try {
      await fetch('https://rgwqwhhhsopxfnlzlaer.supabase.co/functions/v1/write-founding-application', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJnd3F3aGhoc29weGZubHpsYWVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDkwMjksImV4cCI6MjA4NzA4NTAyOX0.FRhTCNidrbiHO39K_aptBVGlRnA8JTOslUzSxZXKJlw',
        },
        body: JSON.stringify({
          user_id: userId,
          email: userEmail,
          content_niche: nicheValue,
          primary_platform: platformValue,
          biggest_frustration: frustrationValue,
        }),
      });
    } catch (err) {
      console.error('Application write error:', err);
    }
    setFoundingStep('success');
  };

  const handleFoundingQuestionsSubmit = () => {
    if (!niche && !customNiche) { setError('Please tell us your content niche'); return; }
    if (!platform) { setError('Please select your primary platform'); return; }
    if (!frustration) { setError('Please select your biggest frustration'); return; }
    setError('');
    setMode('signup');
    setFoundingStep('account');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    if (forgotPasswordMode) {
      if (!email) { setError('Please enter your email address'); setLoading(false); return; }
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) setError(error.message);
        else { setSuccessMessage('Password reset link sent! Check your email.'); setForgotPasswordMode(false); }
      } catch (err: any) {
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email || !password) { setError('Please enter both email and password'); setLoading(false); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters'); setLoading(false); return; }
    if (mode === 'signup' && password !== confirmPassword) { setError('Passwords do not match'); setLoading(false); return; }

    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) setError(error.message);
      } else {
        const { data, error } = await signUp(email, password);
        if (error) {
          setError(error.message);
        } else if (isFounding) {
          const authUser = data?.user ?? data?.session?.user ?? null;
          await writeFoundingApplication(authUser?.id ?? null, email, customNiche || niche, platform, frustration);
        } else {
          setSuccessMessage('Account created! You can now sign in.');
          setMode('signin');
          setPassword('');
          setConfirmPassword('');
        }
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const navigateTo = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  if (isFounding && foundingStep === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ backgroundColor: '#0a0a1a' }}>
        <div className="w-full max-w-lg text-center">
          <div className="rounded-2xl p-10" style={{ background: 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(234,88,12,0.06))', border: '1px solid rgba(245,158,11,0.3)' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)' }}>
              <Crown className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-black text-white mb-3">Application Received</h1>
            <p className="text-amber-400 font-semibold mb-2">Founding 100™ Program</p>
            <p className="text-gray-300 text-sm leading-relaxed mb-8">
              Your application is in. We review every application personally and notify accepted members within 24 hours. If accepted, you'll receive full Supreme-tier access immediately — no credit card required.
            </p>
            <div className="space-y-3 text-left mb-8">
              {[
                'Check your email for confirmation',
                'Accepted members get instant full access',
                'Blaze will run your complete loop on Day 1',
                'Founding Member rate ($39/mo) locked for life if you subscribe',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-300 text-sm">{item}</p>
                </div>
              ))}
            </div>
            <button
              onClick={navigateTo('/')}
              className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)', color: 'white' }}>
              Go to Viral Brain →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isFounding && foundingStep === 'questions') {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ backgroundColor: '#0a0a1a' }}>
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Crown className="w-5 h-5 text-amber-400" />
              <span className="text-amber-400 text-xs font-bold uppercase tracking-widest">Founding 100™ Application</span>
            </div>
            <h1 className="text-3xl font-black text-white mb-2">3 Quick Questions</h1>
            <p className="text-gray-400 text-sm">Takes 2 minutes. We read every application personally.</p>
          </div>

          <div className="rounded-2xl p-8 space-y-8"
            style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}>

            {error && (
              <div className="p-3 rounded-lg text-red-400 text-sm" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                {error}
              </div>
            )}

            <div>
              <p className="text-white font-bold mb-1">1. What is your content niche?</p>
              <p className="text-gray-500 text-xs mb-3">The topic or category you create content about</p>
              <input
                type="text"
                value={customNiche}
                onChange={(e) => { setCustomNiche(e.target.value); setNiche(''); }}
                placeholder="e.g. Personal finance, True crime, Fitness, Cooking..."
                className="w-full px-4 py-3 rounded-lg text-white text-sm placeholder-gray-600 focus:outline-none"
                style={{ backgroundColor: 'rgba(255,255,255,0.06)', border: `1px solid ${customNiche ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.1)'}` }}
              />
            </div>

            <div>
              <p className="text-white font-bold mb-1">2. What is your primary platform?</p>
              <p className="text-gray-500 text-xs mb-3">Where you post most of your content</p>
              <div className="grid grid-cols-2 gap-2">
                {PLATFORMS.map(p => (
                  <button key={p} onClick={() => setPlatform(p)}
                    className="px-4 py-3 rounded-lg text-sm font-medium text-left transition-all"
                    style={{
                      backgroundColor: platform === p ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)',
                      border: platform === p ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.08)',
                      color: platform === p ? '#f59e0b' : '#9ca3af',
                    }}>
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-white font-bold mb-1">3. What is your biggest frustration with content creation?</p>
              <p className="text-gray-500 text-xs mb-3">Be honest — this helps us make Blaze more useful for you</p>
              <div className="space-y-2">
                {FRUSTRATIONS.map(f => (
                  <button key={f} onClick={() => setFrustration(f)}
                    className="w-full px-4 py-3 rounded-lg text-sm text-left transition-all"
                    style={{
                      backgroundColor: frustration === f ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)',
                      border: frustration === f ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.08)',
                      color: frustration === f ? '#f59e0b' : '#9ca3af',
                    }}>
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleFoundingQuestionsSubmit}
              className="w-full py-4 rounded-xl font-bold text-sm transition-all hover:opacity-90 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #f59e0b, #ea580c)', color: 'white' }}>
              Continue to Create Account <ChevronRight className="w-4 h-4" />
            </button>

            <p className="text-center text-gray-600 text-xs">
              Already have an account?{' '}
              <button onClick={() => { setFoundingStep('account'); setMode('signin'); }}
                className="text-amber-400 hover:text-amber-300">
                Sign in instead
              </button>
            </p>
          </div>

          <div className="mt-6 text-center">
            <a href="/pricing" onClick={navigateTo('/pricing')} className="text-gray-500 hover:text-gray-400 text-sm transition-colors">
              Back to Pricing
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isViralBrain ? 'bg-slate-900' : 'bg-gradient-to-b from-[#0F0A1A] via-[#1a0f2e] to-[#0F0A1A]'}`}>
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">

          {isFounding && foundingStep === 'account' && (
            <div className="rounded-xl p-4 mb-6 text-center"
              style={{ backgroundColor: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <div className="flex items-center justify-center gap-2 mb-1">
                <Crown className="w-4 h-4 text-amber-400" />
                <span className="text-amber-400 text-xs font-bold uppercase tracking-wider">Founding 100™ Application</span>
              </div>
              <p className="text-gray-300 text-xs">Questions answered ✓ — Create your account to submit</p>
            </div>
          )}

          {isViralBrain && (
            <div className="flex flex-col items-center mb-8">
              <img
                src="https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/logos/viral-brain-section.png"
                alt="Viral Brain Logo"
                className="w-[120px] h-[120px] object-contain"
              />
              <h2 className="mt-4 text-3xl font-bold text-white"
                style={{ textShadow: '0 0 20px rgba(34, 211, 238, 0.6), 0 0 40px rgba(59, 130, 246, 0.4)' }}>
                VIRAL BRAIN™
              </h2>
            </div>
          )}

          <div className={`${isViralBrain ? 'bg-slate-800 border-cyan-500/30' : 'bg-[#1A1030] border-yellow-600/30'} border rounded-2xl p-8 shadow-2xl`}>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">
                {forgotPasswordMode ? 'Reset Password' : mode === 'signin' ? 'Welcome Back' : isFounding ? 'Create Your Account' : 'Create Account'}
              </h1>
              <p className="text-gray-400">
                {forgotPasswordMode ? 'Enter your email to receive a reset link'
                  : mode === 'signin' ? 'Sign in to access your viral intelligence'
                  : isFounding ? 'Last step — create your account to submit your application'
                  : 'Start your journey to viral success'}
              </p>
            </div>

            {!forgotPasswordMode && !isFounding && (
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => { setMode('signin'); setError(''); setSuccessMessage(''); }}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                    mode === 'signin'
                      ? isViralBrain ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white' : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white'
                      : isViralBrain ? 'bg-slate-900 text-gray-400 hover:text-white' : 'bg-[#0F0A1A] text-gray-400 hover:text-white'
                  }`}>
                  Sign In
                </button>
                <button
                  onClick={() => { setMode('signup'); setError(''); setSuccessMessage(''); }}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                    mode === 'signup'
                      ? isViralBrain ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white' : 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white'
                      : isViralBrain ? 'bg-slate-900 text-gray-400 hover:text-white' : 'bg-[#0F0A1A] text-gray-400 hover:text-white'
                  }`}>
                  Sign Up
                </button>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">{error}</div>
            )}
            {successMessage && (
              <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm">{successMessage}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    id="email" type="email" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 ${isViralBrain ? 'bg-slate-900 border-cyan-500/30 focus:border-cyan-500' : 'bg-[#0F0A1A] border-purple-600/30 focus:border-yellow-500'} border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors`}
                    placeholder="you@example.com" required
                  />
                </div>
              </div>

              {!forgotPasswordMode && (
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="password" type={showPassword ? 'text' : 'password'} value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full pl-10 pr-12 py-3 ${isViralBrain ? 'bg-slate-900 border-cyan-500/30 focus:border-cyan-500' : 'bg-[#0F0A1A] border-purple-600/30 focus:border-yellow-500'} border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors`}
                      placeholder="••••••••" required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                  {mode === 'signup' && <p className="text-xs text-gray-500 mt-1">Minimum 6 characters</p>}
                </div>
              )}

              {!forgotPasswordMode && mode === 'signup' && (
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      id="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full pl-10 pr-12 py-3 ${isViralBrain ? 'bg-slate-900 border-cyan-500/30 focus:border-cyan-500' : 'bg-[#0F0A1A] border-purple-600/30 focus:border-yellow-500'} border rounded-lg text-white placeholder-gray-500 focus:outline-none transition-colors`}
                      placeholder="••••••••" required
                    />
                    <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors">
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading}
                className={`w-full py-3 px-4 rounded-lg ${
                  isFounding
                    ? 'bg-gradient-to-r from-amber-500 to-orange-600 shadow-amber-500/20'
                    : isViralBrain
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 shadow-cyan-500/20'
                    : 'bg-gradient-to-r from-yellow-500 to-amber-600 shadow-yellow-500/20'
                } text-white font-bold hover:scale-105 transition-transform shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2`}>
                {loading ? 'Processing...' : (
                  <>
                    {forgotPasswordMode ? 'Send Reset Link'
                      : mode === 'signin' ? 'Sign In'
                      : isFounding ? 'Submit Application'
                      : 'Create Account'}
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            {!forgotPasswordMode && mode === 'signin' && (
              <div className="mt-4 text-center">
                <button onClick={() => { setForgotPasswordMode(true); setError(''); setSuccessMessage(''); }}
                  className={`text-sm ${isViralBrain ? 'text-cyan-500 hover:text-cyan-400' : 'text-yellow-500 hover:text-yellow-400'} transition-colors`}>
                  Forgot password?
                </button>
              </div>
            )}

            <div className="mt-6 text-center">
              {forgotPasswordMode ? (
                <button onClick={() => { setForgotPasswordMode(false); setError(''); setSuccessMessage(''); }}
                  className={`text-sm text-gray-400 ${isViralBrain ? 'hover:text-cyan-500' : 'hover:text-yellow-500'} transition-colors`}>
                  Back to sign in
                </button>
              ) : !isFounding ? (
                <p className="text-sm text-gray-400">
                  {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
                  <button
                    onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setSuccessMessage(''); }}
                    className={`${isViralBrain ? 'text-cyan-500 hover:text-cyan-400' : 'text-yellow-500 hover:text-yellow-400'} font-semibold`}>
                    {mode === 'signin' ? 'Sign up' : 'Sign in'}
                  </button>
                </p>
              ) : (
                <button onClick={() => { setFoundingStep('questions'); setError(''); }}
                  className="text-sm text-gray-500 hover:text-gray-400 transition-colors">
                  ← Back to questions
                </button>
              )}
            </div>
          </div>

          <div className="mt-8 text-center">
            <a href="/pricing" onClick={navigateTo('/pricing')}
              className={`text-gray-400 ${isViralBrain ? 'hover:text-cyan-500' : 'hover:text-yellow-500'} text-sm transition-colors`}>
              Back to Pricing
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}