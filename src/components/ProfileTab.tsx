import React, { useState } from 'react';
import { 
  User, 
  ShieldCheck, 
  Award, 
  Settings, 
  Bell, 
  MapPin, 
  Phone, 
  Flame, 
  Globe, 
  Cpu, 
  CheckCircle,
  Sparkles
} from 'lucide-react';
import { UserProfile, Language } from '../types';
import { translations } from '../localization';

interface ProfileTabProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  language: Language;
  setLanguage: (lang: Language) => void;
  onRefreshProfile: () => void;
}

export default function ProfileTab({ 
  profile, 
  setProfile, 
  language, 
  setLanguage, 
  onRefreshProfile 
}: ProfileTabProps) {
  const t = translations[language];
  const [phoneInput, setPhoneInput] = useState(profile.phone);
  const [locationInput, setLocationInput] = useState(profile.location);
  const [nameInput, setNameInput] = useState(profile.name);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Settings Toggles
  const [pushNotif, setPushNotif] = useState(true);
  const [weatherAlert, setWeatherAlert] = useState(true);
  const [offlineOptimize, setOfflineOptimize] = useState(true);

  const handleSaveSettings = async () => {
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: nameInput,
          phone: phoneInput,
          location: locationInput,
        })
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleRole = async () => {
    const newRole = profile.role === 'FARMER' ? 'BUYER' : 'FARMER';
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpgradeToggle = async () => {
    const nextSub = profile.subscription === 'PREMIUM' ? 'FREE' : 'PREMIUM';
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: nextSub })
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Determine trust score aesthetic classification
  const getTrustBadge = (score: number) => {
    if (score >= 90) return { name: language === 'TH' ? 'ผู้ค้าน้ำเอก (ระดับสูงสุด)' : 'Aura Golden Class Trader', color: 'bg-amber-100 text-amber-900 border-amber-300' };
    if (score >= 80) return { name: language === 'TH' ? 'ผู้ประพฤติการค้ารายย่อยก้าวหน้า' : 'Advanced Verified Partner', color: 'bg-emerald-100 text-emerald-900 border-emerald-300' };
    return { name: language === 'TH' ? 'สมาชิกใหม่เพื่อความซื่อสัตย์' : 'Standard Cooperative Member', color: 'bg-slate-100 text-slate-700 border-slate-300' };
  };

  const trustBadge = getTrustBadge(profile.trustScore);

  return (
    <div className="space-y-6 pb-20 animate-fade-in" id="profile-panel">
      {/* Upper Jumbotron Profile Intro */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-950 to-neutral-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-36 h-36 bg-emerald-800/10 rounded-full blur-2xl"></div>
        <div className="absolute -left-12 -bottom-12 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl"></div>

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pointer-events-auto">
          {/* Left info column */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-2xl flex items-center justify-center shadow-lg border border-emerald-400/20">
              <User className="w-8 h-8 text-neutral-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-sans tracking-tight text-emerald-50">{profile.name}</h2>
                {profile.subscription === 'PREMIUM' && (
                  <span className="bg-amber-400 text-neutral-950 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5 fill-current" /> {t.premiumActiveBadge}
                  </span>
                )}
              </div>
              <p className="text-xs text-emerald-300 mt-1 flex items-center gap-1 font-mono">
                <MapPin className="w-3.5 h-3.5" /> {profile.location} • Yala, TH
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[11px] bg-emerald-800/60 border border-emerald-600/30 text-emerald-200 px-2.5 py-0.5 rounded-lg font-medium">
                  {profile.role === 'FARMER' ? t.roleFarmer : t.roleBuyer}
                </span>
                <button 
                  onClick={toggleRole}
                  id="tab-role-toggle-btn"
                  className="text-[10px] underline text-emerald-300 hover:text-white transition-all cursor-pointer"
                >
                  {language === 'TH' ? '🔄 สลับเป็นบทบาทตรงข้าม' : '🔄 Switch Identity Role'}
                </button>
              </div>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex gap-4 self-stretch md:self-auto bg-neutral-900/45 p-3 rounded-2xl border border-white/5 justify-around">
            <div className="text-center px-2">
              <div className="text-amber-400 font-mono text-lg font-bold">{profile.contractsCompleted}</div>
              <div className="text-[10px] text-gray-400">{t.completedContractsCount}</div>
            </div>
            <div className="w-px bg-white/10 my-1"></div>
            <div className="text-center px-2">
              <div className="text-emerald-400 font-mono text-lg font-bold">{profile.trustScore}%</div>
              <div className="text-[10px] text-gray-400">{t.trustScoreShort}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Trust Score Accountabilit Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Award className="w-4 h-4 text-emerald-600" />
              {t.trustScore}
            </h3>
            <p className="text-xs text-slate-500 mt-1">{t.trustScoreDesc}</p>
          </div>
          <span className="text-2xl font-black font-mono text-emerald-600">{profile.trustScore}<span className="text-xs text-slate-400">/100</span></span>
        </div>

        {/* Progress Gauge */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-1000" 
            style={{ width: `${profile.trustScore}%` }}
          ></div>
        </div>

        {/* Dynamic Rank Stamp */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${trustBadge.color}`}>
              {trustBadge.name}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 text-left sm:text-right italic">
            ✏️ {t.howToIncreaseTrust}
          </p>
        </div>
      </div>

      {/* Monetization & Premium Management */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-3xl p-6 border border-amber-100 relative overflow-hidden shadow-sm">
        <div className="absolute right-0 top-0 w-24 h-24 bg-amber-200/20 rounded-full blur-xl pointer-events-none"></div>
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-neutral-900 shadow-md">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div className="space-y-1 flex-1">
            <h3 className="text-sm font-bold text-slate-800 tracking-wide">
              {profile.subscription === 'PREMIUM' ? t.premiumActive : t.premiumUpgrade}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed max-w-md">
              {t.premiumActionDesc}
            </p>
            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={handleUpgradeToggle}
                id="toggle-premium-subscription-btn"
                className={`text-xs font-bold px-4 py-2 rounded-xl shadow-sm transition-all focus:ring-2 focus:ring-amber-500 cursor-pointer ${
                  profile.subscription === 'PREMIUM'
                    ? 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300'
                    : 'bg-amber-500 hover:bg-amber-600 text-neutral-950'
                }`}
              >
                {profile.subscription === 'PREMIUM' 
                  ? (language === 'TH' ? '🔴 ยกเลิกพรีเมียม (จำลอง)' : '🔴 Revert to Free version')
                  : t.premiumAction
                }
              </button>
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                {profile.subscription === 'PREMIUM' ? 'Active' : 'Unsubscribed'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Local Environment Swichers & Localization switch */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide border-b border-slate-100 pb-2">
          <Settings className="w-4 h-4 text-emerald-600" />
          {t.profileSettings}
        </h3>

        {/* Global Dual Language Swift Switch */}
        <div className="flex items-center justify-between gap-4 py-1.5">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-slate-500 animate-pulse" />
              {language === 'TH' ? 'ระบบภาษาแอปพลิเคชัน (Language Context)' : 'Active UI Dictionary'}
            </span>
            <p className="text-[10px] text-slate-400">
              {language === 'TH' ? 'สลับสับเปลี่ยนระหว่างภาษาอังกฤษและภาษาไทยหลัก' : 'Switch seamlessly between EN and TH native content.'}
            </p>
          </div>
          <button
            onClick={() => setLanguage(language === 'EN' ? 'TH' : 'EN')}
            id="tab-lang-toggle-btn"
            className="bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200 px-3 py-1.5 rounded-xl hover:bg-emerald-100 transition-all cursor-pointer"
          >
            {t.langToggle}
          </button>
        </div>

        {/* Push notifications config */}
        <div className="flex items-center justify-between gap-4 py-1.5 border-t border-slate-100 pt-3">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-slate-700 block">{t.pushNotifications}</span>
            <p className="text-[10px] text-slate-400">{t.escrowUpdates}</p>
          </div>
          <input 
            type="checkbox" 
            checked={pushNotif}
            onChange={(e) => setPushNotif(e.target.checked)}
            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
          />
        </div>

        {/* Weather Alerts Config */}
        <div className="flex items-center justify-between gap-4 py-1.5 border-t border-slate-100 pt-3">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-slate-700 block">{language === 'TH' ? 'เตือนภัยลุ่มน้ำและอุทกภัยยะหา/เบตง' : 'District Flood & Landslide Radio alerts'}</span>
            <p className="text-[10px] text-slate-400">{t.weatherAlertsTh}</p>
          </div>
          <input 
            type="checkbox" 
            checked={weatherAlert}
            onChange={(e) => setWeatherAlert(e.target.checked)}
            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
          />
        </div>

        {/* Low-Bandwidth Toggle to support Yala's poor network coverage area */}
        <div className="flex items-center justify-between gap-4 py-1.5 border-t border-slate-100 pt-3">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-neutral-500" />
              {t.offlineSupport}
            </span>
            <p className="text-[10px] text-slate-400">
              {language === 'TH' ? 'บีบอัดข้อมูลภาพระดับสูงสุดสำหรับพื้นที่หุบเขาและโครงข่ายสัญญาณต่ำ' : 'Pre-cache and compress images for field-level utility.'}
            </p>
          </div>
          <input 
            type="checkbox" 
            checked={offlineOptimize}
            onChange={(e) => setOfflineOptimize(e.target.checked)}
            className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 accent-emerald-600 cursor-pointer"
          />
        </div>
      </div>

      {/* Account Info Form Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide border-b border-slate-100 pb-2">
          <User className="w-4 h-4 text-emerald-600" />
          {t.accountSetup}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{language === 'TH' ? 'ชื่อผู้ใช้บัญชี' : 'User Display Name'}</label>
            <input 
              type="text" 
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{language === 'TH' ? 'เบอร์ติดต่อท้องถิ่น' : 'Mobile Phone Contact'}</label>
            <input 
              type="text" 
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
            />
          </div>

          <div className="space-y-1 md:col-span-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.yalaLocation}</label>
            <input 
              type="text" 
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              placeholder="e.g. Betong, Banang Sata, Raman, Mueang Yala"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {saveSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            {t.settingsSaved}
          </div>
        )}

        <button
          onClick={handleSaveSettings}
          id="save-profile-settings-btn"
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs shadow-sm transition-all cursor-pointer text-center"
        >
          {t.saveSettings}
        </button>
      </div>
    </div>
  );
}
