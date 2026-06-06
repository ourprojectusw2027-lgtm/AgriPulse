import React, { useState, useEffect } from 'react';
import { 
  User, 
  Bell, 
  Sparkles, 
  FileSpreadsheet, 
  ShoppingBag, 
  Globe, 
  Cpu, 
  Activity, 
  Wifi, 
  Flame 
} from 'lucide-react';
import { UserProfile, AppNotification, Language } from './types';
import { translations } from './localization';

// Modular view components
import ProfileTab from './components/ProfileTab';
import NotificationsTab from './components/NotificationsTab';
import PremiumHubTab from './components/PremiumHubTab';
import ContractsTab from './components/ContractsTab';
import MarketplaceTab from './components/MarketplaceTab';

export default function App() {
  const [language, setLanguage] = useState<Language>('TH'); // Default to Yala local Thai
  const [activeTab, setActiveTab] = useState<number>(4); // Default start on Marketplace Crop Feed for instant browsing rhythm
  
  const [profile, setProfile] = useState<UserProfile>({
    id: "user_primary",
    name: "Somchai Sae-Lee (สมชาย)",
    role: "FARMER",
    trustScore: 85,
    subscription: "FREE",
    location: "Betong, Yala",
    phone: "081-345-6789",
    contractsCompleted: 14
  });

  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isLoadingProfile, setIsLoadingProfile] = useState(true);

  const t = translations[language];

  // Refresh profile state on demand
  const loadProfile = async () => {
    try {
      const response = await fetch('/api/profile');
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (err) {
      console.error("Error loaded profile:", err);
    } finally {
      setIsLoadingProfile(false);
    }
  };

  // Load notification feed
  const loadNotifications = async () => {
    try {
      const response = await fetch('/api/notifications');
      if (response.ok) {
        const data = await response.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error("Error loaded notifications:", err);
    }
  };

  useEffect(() => {
    loadProfile();
    loadNotifications();

    // Minor periodic status checks to simulate real-time Yala flood hydrology alarms
    const interval = setInterval(() => {
      loadNotifications();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
  };

  const handleNavigateToTab = (index: number) => {
    setActiveTab(index);
  };

  // Render sub-page layout panels
  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return (
          <ProfileTab 
            profile={profile}
            setProfile={setProfile}
            language={language}
            setLanguage={handleSetLanguage}
            onRefreshProfile={loadProfile}
          />
        );
      case 1:
        return (
          <NotificationsTab 
            notifications={notifications}
            setNotifications={setNotifications}
            language={language}
          />
        );
      case 2:
        return (
          <PremiumHubTab 
            profile={profile}
            setProfile={setProfile}
            language={language}
          />
        );
      case 3:
        return (
          <ContractsTab 
            profile={profile}
            setProfile={setProfile}
            language={language}
          />
        );
      case 4:
      default:
        return (
          <MarketplaceTab 
            profile={profile}
            language={language}
            onNavigateToTab={handleNavigateToTab}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-800 font-sans tracking-tight antialiased selection:bg-emerald-100 flex flex-col justify-between">
      
      {/* Top Banner Navigation Header */}
      <header className="sticky top-0 bg-white border-b border-slate-200 z-30 px-6 md:px-8 py-3.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-white rounded-full flex items-center justify-center animate-spin-slow">
              <div className="w-1 h-3 bg-white rounded-full"></div>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <h1 className="text-sm md:text-base font-extrabold text-[#064e3b] tracking-tight font-sans">AgriPulse</h1>
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
            </div>
            <p className="text-[10px] text-emerald-600 font-bold tracking-widest uppercase mt-0.5">
              Yala Local Network
            </p>
          </div>
        </div>

        {/* Global Toggle & Network state indicators */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 text-[10px] font-mono text-slate-400 border-r border-slate-200 pr-4">
            <span className="flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              Yala Sector 4
            </span>
            <span className="bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[10px] text-emerald-800 font-semibold">
              Escrow Live
            </span>
          </div>

          {/* Quick language toggle with 디자인 HTML structure */}
          <button
            onClick={() => setLanguage(language === 'EN' ? 'TH' : 'EN')}
            id="header-language-toggle-btn"
            className="flex items-center bg-slate-100 rounded-full px-2 py-1 border border-slate-200 cursor-pointer hover:bg-slate-200 transition-colors"
          >
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${language === 'TH' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>TH</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all ${language === 'EN' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}>EN</span>
          </button>

          {/* User Profile Avatar with Online indicator */}
          <div className="relative cursor-pointer" onClick={() => setActiveTab(0)}>
            <div className="w-9 h-9 rounded-full bg-slate-200 border-2 border-slate-250 shadow-xs flex items-center justify-center overflow-hidden">
              <img 
                referrerPolicy="no-referrer"
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Somchai" 
                alt="Somchai Avatar" 
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-orange-500 border-2 border-white rounded-full"></div>
          </div>
        </div>
      </header>

      {/* Structured Mid Section - Row wrapper containing desktop navbar and panel */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* DESKTOP EXCLUSIVE VERTICAL NAV RAIL */}
        <nav className="hidden md:flex w-20 bg-white border-r border-slate-200 flex-col items-center py-6 gap-8 shrink-0">
          
          <button 
            onClick={() => setActiveTab(0)}
            id="sidebar-nav-0"
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 0 ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/50' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600'
            }`}>
              <User className="w-5 h-5" />
            </div>
            <span className={`text-[9px] font-bold tracking-tight uppercase ${activeTab === 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
              {t.tabProfile}
            </span>
          </button>

          <button 
            onClick={() => setActiveTab(1)}
            id="sidebar-nav-1"
            className="flex flex-col items-center gap-1 group relative cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 1 ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/50' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600'
            }`}>
              <Bell className="w-5 h-5" />
            </div>
            {notifications.length > 0 && (
              <div className="absolute top-1 right-2.5 w-4 h-4 bg-orange-500 border border-white text-white font-mono text-[8.5px] font-black rounded-full flex items-center justify-center animate-pulse">
                {notifications.length}
              </div>
            )}
            <span className={`text-[9px] font-bold tracking-tight uppercase ${activeTab === 1 ? 'text-emerald-700' : 'text-slate-400'}`}>
              ALERTS
            </span>
          </button>

          <button 
            onClick={() => setActiveTab(2)}
            id="sidebar-nav-2"
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform ${
              activeTab === 2 ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200 border-2 border-emerald-400' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600 border border-transparent'
            }`}>
              <Sparkles className="w-6 h-6 fill-current" />
            </div>
            <span className={`text-[9px] font-bold tracking-tight uppercase ${activeTab === 2 ? 'text-emerald-700' : 'text-slate-400'}`}>
              AI HUB
            </span>
          </button>

          <button 
            onClick={() => setActiveTab(3)}
            id="sidebar-nav-3"
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 3 ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/50' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600'
            }`}>
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <span className={`text-[9px] font-bold tracking-tight uppercase ${activeTab === 3 ? 'text-emerald-700' : 'text-slate-400'}`}>
              LEDGER
            </span>
          </button>

          <button 
            onClick={() => setActiveTab(4)}
            id="sidebar-nav-4"
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
              activeTab === 4 ? 'bg-emerald-50 text-emerald-600 border border-emerald-200/50' : 'bg-slate-50 text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-600'
            }`}>
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className={`text-[9px] font-bold tracking-tight uppercase ${activeTab === 4 ? 'text-emerald-700' : 'text-slate-400'}`}>
              FEED
            </span>
          </button>

        </nav>

        {/* Main core tab content container */}
        <main className="flex-grow overflow-y-auto px-4 py-6 md:p-8">
          {isLoadingProfile ? (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
              <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-400 font-mono">Syncing credentials and regional channels...</p>
            </div>
          ) : (
            <div className="max-w-6xl mx-auto">
              {renderTabContent()}
            </div>
          )}
        </main>

      </div>

      {/* FOOTER: Static warning strip for farmers checking the index screen */}
      {notifications.length > 0 && notifications[0].priority === "ALERT" && activeTab !== 1 && (
        <div 
          onClick={() => setActiveTab(1)}
          id="warning-footer-jumbotron"
          className="bg-rose-500 hover:bg-rose-600 text-white p-3 mx-4 my-2.5 rounded-2xl shadow-lg border border-rose-300 text-xs font-semibold flex items-center justify-between gap-4 cursor-pointer animate-pulse z-40 transition-colors"
        >
          <div className="flex items-center gap-2 truncate">
            <span>🚨</span>
            <p className="truncate">
              <strong>Flood Watch:</strong> {language === 'TH' ? notifications[0].titleTh : notifications[0].titleEn}
            </p>
          </div>
          <span className="bg-rose-700 border border-rose-400 text-white px-2.5 py-0.5 rounded-full text-[9px] uppercase font-mono tracking-widest flex-shrink-0 animate-bounce">
            Check Water Level Map
          </span>
        </div>
      )}

      {/* THEME DESKTOP COMPLIANT FOOTER */}
      <footer className="hidden md:flex h-12 bg-white border-t border-slate-200 items-center justify-between px-8 shrink-0 text-[10px] font-bold text-slate-400 uppercase tracking-widest select-none">
        <div>Secure Multi-Party Escrow Verified (Thailand)</div>
        <div className="flex gap-6">
          <span>AgriPulse v1.2</span>
          <span className="text-emerald-600">● Edge Optimized (Yala Node)</span>
        </div>
      </footer>

      {/* BOTTOM MOBILE 5-TAB NAVIGATION CONSOLE (Hidden on Medium and Up) */}
      <nav className="md:hidden fixed bottom-x-0 bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40 px-4 py-2 shadow-lg backdrop-blur-md">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-1">
          
          <button
            onClick={() => setActiveTab(0)}
            id="nav-tab-profile-target"
            className={`flex flex-col items-center justify-center py-1 flex-1 transition-all cursor-pointer ${
              activeTab === 0 ? 'text-emerald-600 scale-105 font-extrabold' : 'text-slate-400'
            }`}
          >
            <User className={`w-5 h-5 ${activeTab === 0 ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            <span className="text-[9px] mt-1 font-bold">{t.tabProfile}</span>
          </button>

          <button
            onClick={() => setActiveTab(1)}
            id="nav-tab-notifications-target"
            className={`flex flex-col items-center justify-center py-1 flex-1 transition-all relative cursor-pointer ${
              activeTab === 1 ? 'text-emerald-600 scale-105 font-extrabold' : 'text-slate-400'
            }`}
          >
            <Bell className={`w-5 h-5 ${activeTab === 1 ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            {notifications.length > 0 && (
              <span className="absolute top-0.5 right-6 w-4 h-4 bg-orange-500 border-2 border-white text-white font-mono text-[8px] font-black rounded-full flex items-center justify-center animate-pulse">
                {notifications.length}
              </span>
            )}
            <span className="text-[9px] mt-1 font-bold">{t.tabNotifications}</span>
          </button>

          <button
            onClick={() => setActiveTab(2)}
            id="nav-tab-premium-target"
            className="flex flex-col items-center justify-center flex-1 relative -top-4 cursor-pointer"
          >
            <div className={`w-12 h-12 rounded-full bg-gradient-to-tr flex items-center justify-center shadow-md transition-all border ${
              activeTab === 2 
                ? 'from-emerald-500 to-teal-400 text-neutral-950 border-emerald-300 scale-110' 
                : 'from-slate-900 to-neutral-950 text-emerald-400 hover:scale-105 border-neutral-850'
            }`}>
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <span className={`text-[9px] font-bold tracking-tight absolute top-9 ${
              activeTab === 2 ? 'text-emerald-600 scale-105 font-extrabold' : 'text-slate-400'
            }`}>
              {t.tabPremium}
            </span>
          </button>

          <button
            onClick={() => setActiveTab(3)}
            id="nav-tab-contracts-target"
            className={`flex flex-col items-center justify-center py-1 flex-1 transition-all cursor-pointer ${
              activeTab === 3 ? 'text-emerald-600 scale-105 font-extrabold' : 'text-slate-400'
            }`}
          >
            <FileSpreadsheet className={`w-5 h-5 ${activeTab === 3 ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            <span className="text-[9px] mt-1 font-bold">{t.tabContracts}</span>
          </button>

          <button
            onClick={() => setActiveTab(4)}
            id="nav-tab-marketplace-target"
            className={`flex flex-col items-center justify-center py-1 flex-1 transition-all cursor-pointer ${
              activeTab === 4 ? 'text-emerald-600 scale-105 font-extrabold' : 'text-slate-400'
            }`}
          >
            <ShoppingBag className={`w-5 h-5 ${activeTab === 4 ? 'stroke-[2.5px]' : 'stroke-2'}`} />
            <span className="text-[9px] mt-1 font-bold">{t.tabMarketplace}</span>
          </button>

        </div>
      </nav>

    </div>
  );
}
