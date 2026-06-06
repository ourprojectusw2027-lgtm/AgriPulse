import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Camera, 
  Upload, 
  ShieldCheck, 
  Award, 
  Leaf, 
  DollarSign, 
  Clock, 
  History, 
  ChevronRight, 
  AlertCircle,
  HelpCircle,
  ArrowUpRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { UserProfile, Language, MarketplaceItem, Bid, DiagnosisLog } from '../types';
import { translations } from '../localization';

interface PremiumHubTabProps {
  profile: UserProfile;
  setProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  language: Language;
}

export default function PremiumHubTab({ 
  profile, 
  setProfile, 
  language 
}: PremiumHubTabProps) {
  const t = translations[language];
  const isPremium = profile.subscription === 'PREMIUM';
  const isFarmer = profile.role === 'FARMER';

  // --- Farmer Smart Care State ---
  const [selectedLeafPreset, setSelectedLeafPreset] = useState<string>('durian_blight');
  const [customImageBase64, setCustomImageBase64] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string>('');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [isDiagnosing, setIsDiagnosing] = useState<boolean>(false);
  const [diagnosisReport, setDiagnosisReport] = useState<DiagnosisLog | null>(null);
  const [pastDiagnosisLogs, setPastDiagnosisLogs] = useState<DiagnosisLog[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Buyer Priority Bidding State ---
  const [preHarvestListings, setPreHarvestListings] = useState<MarketplaceItem[]>([]);
  const [selectedListing, setSelectedListing] = useState<MarketplaceItem | null>(null);
  const [bidAmount, setBidAmount] = useState<string>('');
  const [bids, setBids] = useState<Bid[]>([]);
  const [bidError, setBidError] = useState<string>('');
  const [bidSuccess, setBidSuccess] = useState<boolean>(false);

  // Load Initial Premium Data
  const loadPremiumData = async () => {
    try {
      // Load marketplace lists to filter pre-harvest ones
      const mRes = await fetch('/api/marketplace');
      if (mRes.ok) {
        const mData: MarketplaceItem[] = await mRes.json();
        const preHarvests = mData.filter(item => item.isUpcoming);
        setPreHarvestListings(preHarvests);
        if (preHarvests.length > 0 && !selectedListing) {
          setSelectedListing(preHarvests[0]);
          setBidAmount(String(preHarvests[0].highestBid ? preHarvests[0].highestBid + 5 : preHarvests[0].price + 5));
        }
      }

      // Load diagnostic log history
      if (isFarmer) {
        const dRes = await fetch('/api/diagnose/logs');
        if (dRes.ok) {
          const dLogs = await dRes.json();
          setPastDiagnosisLogs(dLogs);
        }
      } else {
        // Load global premium bid history
        const bRes = await fetch('/api/bids');
        if (bRes.ok) {
          const bData = await bRes.json();
          setBids(bData);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadPremiumData();
  }, [profile.role, profile.subscription, selectedListing]);

  // Handle Trial Activation Button
  const handleActivateTrial = async () => {
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: 'PREMIUM' })
      });
      if (response.ok) {
        const data = await response.json();
        setProfile(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Preset Leaf samples
  const leafPresets = [
    {
      id: "durian_blight",
      nameEn: "🍂 Durian Leaf Blight Specimen",
      nameTh: "🍂 ตัวอย่างใบไหม้ทุเรียนคีรีเขต",
      sourceUrl: "https://images.unsplash.com/photo-1597148931114-1e031070fc78?auto=format&fit=crop&q=80&w=200"
    },
    {
      id: "rubber_fall",
      nameEn: "🦠 Para Rubber Leaf Fall",
      nameTh: "🦠 ตัวอย่างใบร่วงยางพาราแฝดร่ม",
      sourceUrl: "https://images.unsplash.com/photo-1600100397561-4c3db4326531?auto=format&fit=crop&q=80&w=200"
    },
    {
      id: "banana_panama",
      nameEn: "🍌 Banana Yellow Wilt (TR4)",
      nameTh: "🍌 ตัวอย่างใบกล้วยตายพรายเหี่ยวส้ม",
      sourceUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=200"
    },
    {
      id: "healthy",
      nameEn: "🌱 Healthy Green Crop Specimen",
      nameTh: "🌱 ใบพืชเกษตรเขียวปกติสมบูรณ์ดี",
      sourceUrl: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=200"
    }
  ];

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileInput(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFileInput(e.target.files[0]);
    }
  };

  const processFileInput = (file: File) => {
    setCustomFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCustomImageBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Trigger server-side Vision AI diagnosis
  const handleAnalyzeCrop = async () => {
    setIsDiagnosing(true);
    setDiagnosisReport(null);

    // Pick active image
    let payloadImage = customImageBase64;
    
    // If no custom uploaded image, we send the selected leaf preset image from leafPresets
    if (!payloadImage) {
      const activePreset = leafPresets.find(l => l.id === selectedLeafPreset);
      payloadImage = activePreset?.sourceUrl || leafPresets[0].sourceUrl;
    }

    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: payloadImage,
          leafType: selectedLeafPreset,
          customPrompt: "Conduct organic Yala focused diagnosis."
        })
      });

      if (response.ok) {
        const report = await response.json();
        setDiagnosisReport(report);
        loadPremiumData(); // reload log history list
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Submit Buyer priority harvest auction bid
  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    setBidError('');
    setBidSuccess(false);

    if (!selectedListing) return;

    try {
      const response = await fetch('/api/bids/place', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          listingId: selectedListing.id,
          amount: parseFloat(bidAmount)
        })
      });

      if (response.ok) {
        const data = await response.json();
        setBidSuccess(true);
        loadPremiumData(); // reload bid lists and prices
        setTimeout(() => setBidSuccess(false), 3000);
      } else {
        const errData = await response.json();
        setBidError(errData.error || "Bid submission failed");
      }
    } catch (err) {
      console.error(err);
      setBidError("Logistics channel offline.");
    }
  };

  // --- Gated Screen if Not Premium ---
  if (!isPremium) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm text-center max-w-2xl mx-auto my-8 space-y-6 animate-fade-in" id="premium-gated-box">
        <div className="w-16 h-16 rounded-2xl bg-amber-400 text-neutral-900 mx-auto flex items-center justify-center animate-bounce shadow-md">
          <Sparkles className="w-8 h-8 fill-current" />
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-slate-800 uppercase tracking-tight">
            {language === 'TH' ? '⭐ ยินดีต้อนรับสู่ศูนย์บริการพรีเมียม AgriPulse' : '⭐ Premium Intelligence Gated Center'}
          </h2>
          <p className="text-sm font-semibold text-slate-500 max-w-md mx-auto leading-relaxed">
            {language === 'TH' 
              ? 'เปิดสิทธิ์การเข้าถึงเครื่องมือคุ้มครองชีวิตและทำสัญญาล่วงหน้าที่ทรงอิทธิพลมากที่สุดในสามจังหวัดชายแดนใต้' 
              : 'Empower your farm with deep crop pathology diagnostics and exclusive raw pre-harvest biddings.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left pt-2">
          <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100 space-y-1.5">
            <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5 uppercase tracking-wide">
              <Cpu className="w-4 h-4 text-emerald-600" />
              {language === 'TH' ? 'เกษตรสมาร์ทแคร์ (Farmers)' : 'Farmers: Smart Care'}
            </span>
            <p className="text-[11px] text-slate-500 leading-normal">
              {language === 'TH' 
                ? 'ระบบสแกนตรวจสอบวิเคราะห์ใบพืชด้วยระบบ Vision AI บ่งชี้จุดติดโรค แมลงปีกแข็ง แผลใบไม้แห้ง และแนะนำชีวภัณฑ์ธรรมชาติขจัดพยาธิ' 
                : 'Upload leaf snaps. Our Gemini Vision model diagnoses crop issues & outputs localized organic recipes approved by Yala Extension Office.'}
            </p>
          </div>

          <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100 space-y-1.5">
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5 uppercase tracking-wide">
              <TrendingUp className="w-4 h-4 text-amber-600" />
              {language === 'TH' ? 'ผู้ซื้อเข้าถึงสิทธิ์ล่วงหน้า (Buyers)' : 'Buyers: Priority Access'}
            </span>
            <p className="text-[11px] text-slate-500 leading-normal">
              {language === 'TH' 
                ? 'เข้าคิวจองสวรรค์ทุเรียนสะเด็ดน้ำและกล้วยหินล่วงหน้าของดีเบตงก่อนวางตลาดสาธารณะ ยื่นเสนอราคาชิงปิดสัญญาวัดผลได้ก่อนคู่แข่ง' 
                : 'Bypass export middlemen. Place early-access bids on upcoming crops before they go to open market. Guarantee premium volume.'}
            </p>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col items-center gap-3">
          <button
            onClick={handleActivateTrial}
            id="premium-get-btn-demo"
            className="bg-amber-500 hover:bg-amber-600 text-neutral-950 px-6 py-3 rounded-2xl font-black text-sm shadow-md cursor-pointer transition-all hover:scale-105"
          >
            {language === 'TH' ? '🚀 เปิดใช้งานสิทธิ์ทดลองพรีเมียมทันที' : '🚀 Activate Instant Premium Demo Trial'}
          </button>
          <span className="text-[10px] text-slate-400 font-mono">
            {language === 'TH' ? '*สิทธิ์ทดลองใช้ไม่มีการหักเงินจริงเพื่อความสะดวกสูงสุดในการพรีวิวสินค้า' : '*Internal preview mode. Free simulation included.'}
          </span>
        </div>
      </div>
    );
  }

  // --- PREMIUM ACTIVE SCREEN ---
  return (
    <div className="space-y-6 pb-20 animate-fade-in" id="premium-hq-lobby">
      {/* Premium Badge Jumbotron Banner */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-400 rounded-3xl p-5 text-neutral-950 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm border border-amber-400">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-950 text-amber-400 flex items-center justify-center animate-pulse">
            <Sparkles className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest">{t.premiumActiveBadge}</h3>
            <p className="text-xs text-neutral-900 font-medium font-sans">
              {isFarmer ? t.premiumActive : t.premiumBuyerActive}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-black bg-neutral-950 text-amber-400 px-3 py-1 rounded-full uppercase tracking-wider relative">
          PRO-LICENSE ACTIVE
        </span>
      </div>

      {/* FARMER SMART CARE DIAGNOSTICS MODULE */}
      {isFarmer ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Diagnostic upload column */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                <Leaf className="w-5 h-5 text-emerald-600 animate-bounce" />
                {t.farmerHubTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {t.farmerHubDesc}
              </p>
            </div>

            {/* Simulated preset choices for instant play */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {language === 'TH' ? 'ตัวช่วยจำลองคุมใบพืช (สแกนแบบไม่ต้องถ่ายจริง)' : 'Select Simulated Affected Leaf for Instant Live AI Scan'}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {leafPresets.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setSelectedLeafPreset(l.id);
                      setCustomImageBase64(null); // clear uploaded file
                      setCustomFileName('');
                    }}
                    id={`leaf-preset-btn-${l.id}`}
                    className={`flex items-center gap-3 text-left p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      selectedLeafPreset === l.id && !customImageBase64
                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-900 shadow-sm'
                        : 'border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <img 
                      src={l.sourceUrl} 
                      alt="Thumbnail preset" 
                      className="w-10 h-10 object-cover rounded-lg border border-slate-100"
                    />
                    <span>{language === 'TH' ? l.nameTh : l.nameEn}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Direct Image upload handler (Drag and Drop / Select) */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                {language === 'TH' ? 'หรือ อัปโหลดภาพถ่ายตรงจากกังหันสวนของคุณ' : 'Or upload raw leaf photograph'}
              </label>
              <div 
                className={`border-2 border-dashed rounded-3xl p-6 text-center transition-all ${
                  dragActive ? 'border-emerald-500 bg-emerald-50/20' : 'border-slate-200 hover:border-slate-300'
                }`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
              >
                <input 
                  type="file"
                  id="direct-leaf-upload-picker"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-slate-100 mx-auto flex items-center justify-center text-slate-500">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-700">
                      {customFileName ? `Selected: ${customFileName}` : t.uploadPrompt}
                    </p>
                    <p className="text-[10px] text-slate-400">{t.uploadHelp}</p>
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    id="trigger-file-input-btn"
                    className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-bold text-xs px-3.5 py-1.5 rounded-xl cursor-pointer"
                  >
                    {language === 'TH' ? '📁 ค้นหาในสมาร์ทโฟน' : '📁 Browse Files'}
                  </button>
                </div>
              </div>
            </div>

            {/* Scan triggers Button */}
            <button
              onClick={handleAnalyzeCrop}
              disabled={isDiagnosing}
              id="analyze-crop-ai-trigger-btn"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3 rounded-2xl text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4 animate-pulse" />
              {isDiagnosing ? t.diagnoseBtnLoading : t.diagnoseBtn}
            </button>
          </div>

          {/* Diagnosis output display report */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">
              {language === 'TH' ? 'สรุปการวิเคราะห์ล่าสด (Live Report)' : 'Latest Diagnostic Output'}
            </h3>

            {isDiagnosing ? (
              <div className="py-20 text-center space-y-3">
                <Cpu className="w-8 h-8 text-emerald-500 mx-auto animate-spin" />
                <p className="text-xs font-mono text-slate-500 animate-pulse">
                  {language === 'TH' ? 'โมเดลโรคพืชกำลังตรวจหาพันธุกรรมสปอร์...' : 'Accessing botanical neural libraries...'}
                </p>
              </div>
            ) : diagnosisReport ? (
              <div className="space-y-4 animate-fade-in">
                {/* ID badge card */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400">Diagnosis Code: #{diagnosisReport.id.slice(-6)}</span>
                    <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold font-mono text-[10px] px-2 py-0.5 rounded-lg inline-flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" /> {diagnosisReport.confidence}% {language === 'TH' ? 'ยืนยัน' : 'CONFIRMED'}
                    </span>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase">{t.diseaseLabel}</p>
                    <h4 className="text-sm font-black text-rose-600 leading-tight">
                      {language === 'TH' ? diagnosisReport.diseaseTh : diagnosisReport.diseaseEn}
                    </h4>
                  </div>
                </div>

                {/* Treatment instructions localized */}
                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    {t.treatmentLabel}
                  </h5>

                  <ul className="space-y-2">
                    {((language === 'TH' ? diagnosisReport.treatmentTh : diagnosisReport.treatmentEn) || []).map((step, sIdx) => (
                      <li key={sIdx} className="text-xs text-slate-600 leading-relaxed flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-slate-100 text-slate-700 font-mono text-[9px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {sIdx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 italic text-center">
                  📍 {t.treatmentSource}
                </div>
              </div>
            ) : (
              <div className="py-16 text-center space-y-2">
                <Leaf className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-medium text-slate-400">
                  {language === 'TH' ? 'พร้อมตรวจโรคใบไม้ทุเรียน ยางพารา และกล้วยหินบันนังสตา ยะลา' : 'Ready to analyze Yala durian, rubber, and banana leaves.'}
                </p>
              </div>
            )}
          </div>

          {/* Historical Logs summary table below */}
          <div className="lg:col-span-3 bg-slate-50/50 rounded-3xl p-5 border border-slate-200/50 space-y-4">
            <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-4 h-4 text-slate-400" />
              {language === 'TH' ? 'ประวัติใบบันทึกวินิจฉัยสวนของคุณ' : 'Your Shared Diagnostic Scan Records'}
            </h4>

            {pastDiagnosisLogs.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">No logged diagnostics.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {pastDiagnosisLogs.map((log) => (
                  <div key={log.id} className="bg-white rounded-2xl p-4 border border-slate-200/50 flex gap-3">
                    <img 
                      src={log.image.startsWith("data:") ? "https://images.unsplash.com/photo-1597148931114-1e031070fc78?auto=format&fit=crop&q=80&w=100" : log.image} 
                      alt="Crop thumbnail" 
                      className="w-12 h-12 object-cover rounded-xl flex-shrink-0 bg-slate-100"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 justify-between">
                        <span className="text-[9px] font-mono font-black text-slate-400">{log.cropName}</span>
                        <span className="text-[10px] text-emerald-600 font-bold font-mono">{log.confidence}%</span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-700 truncate max-w-[180px]">
                        {language === 'TH' ? log.diseaseTh : log.diseaseEn}
                      </p>
                      <p className="text-[10px] text-slate-400">{new Date(log.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* BUYER PRIORITY PRE-HARVEST BIDDING MODULE */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
            <div>
              <h2 className="text-base font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-amber-600 animate-pulse" />
                {t.buyerHubTitle}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {t.buyerHubDesc}
              </p>
            </div>

            {/* List of upcoming pre-harvest listings for early bidding */}
            <div className="space-y-3">
              <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block">
                {notif_feed => t.upcomingHarvests}
              </h4>

              {preHarvestListings.length === 0 ? (
                <div className="text-center p-8 bg-slate-50 rounded-2xl border border-slate-200 text-slate-400 text-xs">
                  {t.noUpcomingCrops}
                </div>
              ) : (
                <div className="space-y-3">
                  {preHarvestListings.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => {
                        setSelectedListing(item);
                        setBidAmount(String((item.highestBid || item.price) + 5));
                      }}
                      id={`priority-harvest-select-${item.id}`}
                      className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
                        selectedListing?.id === item.id
                          ? 'border-amber-500 bg-amber-50/20 text-neutral-900 shadow-sm'
                          : 'border-slate-100 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex gap-3 items-center">
                        <img 
                          src={item.imageUrl} 
                          alt={item.title} 
                          className="w-14 h-14 object-cover rounded-xl flex-shrink-0 shadow-sm border border-slate-200"
                        />
                        <div className="space-y-0.5">
                          <span className="text-[9px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">
                            Harvest Season: {item.expectedHarvest}
                          </span>
                          <h4 className="text-xs font-black text-slate-800">{item.title}</h4>
                          <p className="text-[10px] text-slate-500">
                            Farmer: {item.farmerName} • Trust Score: <span className="text-emerald-600 font-bold">{item.farmerTrustScore}%</span>
                          </p>
                        </div>
                      </div>

                      {/* Right bidding snapshot */}
                      <div className="self-end sm:self-auto text-right">
                        <div className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Highest Active Bid</div>
                        <div className="text-lg font-black text-amber-600 font-mono">
                          {item.highestBid || item.price} <span className="text-xs text-slate-400">{t.priceThb}</span>
                        </div>
                        <div className="text-[9px] text-slate-400 italic">({item.bidsCount || 0} bids received)</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Bid input proposal Form */}
            {selectedListing && (
              <form onSubmit={handlePlaceBid} className="bg-slate-50 border border-slate-100 rounded-3xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200/50 pb-3">
                  <div>
                    <h4 className="text-xs font-bold text-slate-700 uppercase">Target Pre-Harvest Lock:</h4>
                    <p className="text-sm font-black text-slate-800">{selectedListing.title}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">Minimum Allowable Bid:</span>
                    <span className="text-xs font-mono font-bold text-slate-600">{(selectedListing.highestBid || selectedListing.price) + 1} THB / kg</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.bidAmountLabel}</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 font-bold text-sm">
                      ฿
                    </div>
                    <input 
                      type="number"
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      required
                      placeholder="Enter bid amount per kg in THB"
                      className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-24 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-slate-800 font-bold"
                    />
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-[10px] uppercase font-bold text-slate-400">
                      THB per Kilogram
                    </div>
                  </div>
                </div>

                {bidError && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs px-3 py-2 rounded-xl flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                    {bidError}
                  </div>
                )}

                {bidSuccess && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3 py-2 rounded-xl flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Bid transmitted successfully! You now lead this harvest lock.
                  </div>
                )}

                <button
                  type="submit"
                  id="bid-submit-action-btn"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-neutral-950 font-extrabold py-3 rounded-2xl text-xs transition-all shadow-md cursor-pointer text-center"
                >
                  {t.bidPlaceBtn}
                </button>
              </form>
            )}
          </div>

          {/* Quick bid history dashboard */}
          <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <History className="w-4 h-4 text-slate-400" />
              {t.bidsHistory}
            </h3>

            <div className="space-y-3">
              {bids.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No bids logged in regional network.</p>
              ) : (
                bids.map((bid) => (
                  <div key={bid.id} className="bg-slate-50 rounded-2xl p-3 border border-slate-100 flex items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[10px] font-bold text-slate-800 block text-ellipsis overflow-hidden max-w-[140px] truncate">
                        {bid.buyerName}
                      </span>
                      <span className="text-[9px] text-slate-400 block font-mono">
                        {new Date(bid.timestamp).toLocaleTimeString()}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-black text-amber-600 font-mono">฿{bid.amount}</span>
                      <span className="text-[8px] text-slate-400 block uppercase font-bold tracking-wider">per kg</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
