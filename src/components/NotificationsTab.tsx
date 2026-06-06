import React, { useState } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  Flame, 
  TrendingUp, 
  FileText, 
  Check, 
  MapPin, 
  Radio, 
  Activity, 
  Droplets,
  Rss
} from 'lucide-react';
import { AppNotification, Language } from '../types';
import { translations } from '../localization';

interface NotificationsTabProps {
  notifications: AppNotification[];
  setNotifications: React.Dispatch<React.SetStateAction<AppNotification[]>>;
  language: Language;
}

export default function NotificationsTab({ 
  notifications, 
  setNotifications, 
  language 
}: NotificationsTabProps) {
  const t = translations[language];
  const [filter, setFilter] = useState<'ALL' | 'ENVIRONMENTAL' | 'TRANSACTIONAL'>('ALL');

  // Local state for hydrological stations in Yala
  const hydrologicalStations = [
    { nameEn: "Pattani River (Bannang Sata)", nameTh: "แม่น้ำปัตตานี (ช่วงบันนังสตา)", statusTh: "วิกฤต - ล้นตลิ่ง", statusEn: "Critical Overflow", level: 92, trend: "Rising", color: "bg-rose-500" },
    { nameEn: "Pattani River (Muang Yala Town)", nameTh: "แม่น้ำปัตตานี (เขตเมืองยะลา)", statusTh: "เฝ้าระวังสูงสุด", statusEn: "High Risk", level: 78, trend: "Rising", color: "bg-amber-500" },
    { nameEn: "Bang Lang Dam Reservoir", nameTh: "ระดับน้ำเขื่อนบางลาง", statusTh: "ปกติ - เฝ้าระวัง", statusEn: "Controlled High Water", level: 86, trend: "Stable", color: "bg-emerald-500" },
    { nameEn: "Sai Buri River Waterway (Raman)", nameTh: "แม่น้ำสายบุรี (ช่วงรามัน)", statusTh: "เตือนภัยรุกคืบ", statusEn: "Warning Alert", level: 71, trend: "Falling", color: "bg-amber-400" },
  ];

  const handleAcknowledge = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'ALL') return true;
    return n.type === filter;
  });

  return (
    <div className="space-y-6 pb-20 animate-fade-in" id="notifications-panel">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Radio className="w-5 h-5 text-emerald-600 animate-pulse" />
            {t.alertCenterTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'TH' ? 'รายงานข่าวอากาศฉุกเฉินและข้อมูลธุรกรรมเกษตรเรียลไทม์' : 'Real-time broadcast feed for safety alerts and contract execution.'}
          </p>
        </div>

        {/* Filter Badges */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl self-start sm:self-auto">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filter === 'ALL' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {language === 'TH' ? 'ทั้งหมด' : 'All'}
          </button>
          <button
            onClick={() => setFilter('ENVIRONMENTAL')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filter === 'ENVIRONMENTAL' ? 'bg-amber-500 text-neutral-950 shadow-sm' : 'text-slate-500 hover:text-amber-600'
            }`}
          >
            {language === 'TH' ? 'ภัยธรรมชาติ' : 'Environmental'}
          </button>
          <button
            onClick={() => setFilter('TRANSACTIONAL')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              filter === 'TRANSACTIONAL' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-emerald-600'
            }`}
          >
            {language === 'TH' ? 'ทำธุรกรรม' : 'Transactional'}
          </button>
        </div>
      </div>

      {/* Hydro stations stats gauge tailored for Yala geography */}
      <div className="bg-gradient-to-br from-slate-900 via-neutral-950 to-emerald-950 rounded-3xl p-6 text-white border border-slate-800 shadow-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-800/60 border border-emerald-400/20 flex items-center justify-center">
              <Droplets className="w-4.5 h-4.5 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-400">Yala Hydrology Gauge</h4>
              <p className="text-[10px] text-zinc-400">Pattani River & Dam Real-Time Level Sensors</p>
            </div>
          </div>
          <span className="bg-rose-500 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span> 
            {language === 'TH' ? 'น้ำท่วมรุกคืบ' : 'FLOOD THREAT'}
          </span>
        </div>

        {/* Localized Sensor List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          {hydrologicalStations.map((station, index) => (
            <div key={index} className="bg-neutral-900/65 rounded-2xl p-3 border border-white/5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold block text-slate-200">
                  {language === 'TH' ? station.nameTh : station.nameEn}
                </span>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md ${station.color} text-neutral-950`}>
                  {language === 'TH' ? station.statusTh : station.statusEn}
                </span>
              </div>
              
              {/* Meter bar */}
              <div className="space-y-1">
                <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-400 h-full rounded-full" 
                    style={{ 
                      width: `${station.level}%`, 
                      backgroundColor: station.level > 90 ? '#f43f5e' : station.level > 75 ? '#f59e0b' : '#34d399' 
                    }}
                  ></div>
                </div>
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-400">
                  <span>Capacity: {station.level}%</span>
                  <span className="flex items-center gap-0.5">
                    Trend: <span className={station.trend === 'Rising' ? 'text-rose-400 font-bold' : 'text-emerald-400'}>{station.trend}</span>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-[9px] text-slate-500 text-center italic">
          💡 {t.yalaFloodNotice}
        </p>
      </div>

      {/* Broadcast Feed */}
      <div className="space-y-4">
        {filteredNotifs.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-slate-100 shadow-sm text-center space-y-3">
            <Bell className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-500">{t.noNotifications}</p>
          </div>
        ) : (
          filteredNotifs.map((notif) => {
            const isAlert = notif.priority === 'ALERT';
            const isWarning = notif.priority === 'WARNING';
            const isEnv = notif.type === 'ENVIRONMENTAL';

            return (
              <div 
                key={notif.id}
                className={`bg-white rounded-3xl p-5 border shadow-sm transition-all flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 hover:border-slate-200 relative overflow-hidden ${
                  isAlert ? 'border-rose-200 bg-rose-50/10' : isWarning ? 'border-amber-200 bg-amber-50/10' : 'border-slate-100'
                }`}
              >
                {/* Visual Category Border */}
                <div className={`absolute top-0 bottom-0 left-0 w-1.5 ${
                  isAlert ? 'bg-rose-500' : isWarning ? 'bg-amber-500' : 'bg-emerald-500'
                }`}></div>

                {/* Left Information Section */}
                <div className="flex gap-4 items-start pl-2">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 mt-0.5 ${
                    isEnv 
                      ? (isAlert ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700') 
                      : 'bg-emerald-50 text-emerald-800'
                  }`}>
                    {isEnv ? (
                      <AlertTriangle className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-extrabold text-slate-800 leading-snug">
                        {language === 'TH' ? notif.titleTh : notif.titleEn}
                      </h4>
                      <span className="text-[9px] text-slate-400 block font-mono">{notif.timestamp}</span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                      {language === 'TH' ? notif.messageTh : notif.messageEn}
                    </p>
                  </div>
                </div>

                {/* Right Action Button */}
                <div className="flex-shrink-0 self-end sm:self-center pl-6">
                  <button
                    onClick={() => handleAcknowledge(notif.id)}
                    id={`clear-notif-btn-${notif.id}`}
                    className="bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-600 text-xs px-3.5 py-1.5 rounded-xl font-bold flex items-center gap-1 cursor-pointer transition-all hover:bg-slate-100 whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    {t.clearNotification}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
