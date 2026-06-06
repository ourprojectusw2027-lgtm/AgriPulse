import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  UserProfile, 
  Contract, 
  MarketplaceItem, 
  AppNotification, 
  Bid, 
  DiagnosisLog 
} from "./src/types";

// State persistence in memory for demo/dev deployment sessions
let userProfiles: Record<string, UserProfile> = {
  current: {
    id: "user_primary",
    name: "Somchai Sae-Lee (สมชาย)",
    role: "FARMER", // default, can toggle globally
    trustScore: 85,
    subscription: "FREE",
    location: "Betong, Yala",
    phone: "081-345-6789",
    avatarUrl: "",
    contractsCompleted: 14
  }
};

let contracts: Contract[] = [
  {
    id: "contract_1",
    farmerId: "user_primary",
    farmerName: "Somchai Sae-Lee (สมชาย)",
    buyerId: "buyer_vipada",
    buyerName: "Vipada Pornprasert (วิภาดา)",
    cropName: "Bannang Sata Sweet Rambutan (เงาะโรงเรียน)",
    cropImage: "https://images.unsplash.com/photo-1543089145-59999a5b47d5?auto=format&fit=crop&q=80&w=605",
    quantity: "1,200 kg",
    price: 35,
    commissionFee: 504, // 1.2%
    deliveryDate: "2026-06-15",
    status: "ACTIVE",
    notes: "Requires direct delivery in ventilated plastic crates of 20kg each."
  },
  {
    id: "contract_2",
    farmerId: "farmer_ruslan",
    farmerName: "Ruslan Waesama (รัสลาน)",
    buyerId: "user_primary", // Current user if they switch to buyer
    buyerName: "Somchai Sae-Lee (สมชาย)",
    cropName: "Para Rubber Premium Sheet A5 (ยางพาราแผ่น)",
    cropImage: "https://images.unsplash.com/photo-1600100397561-4c3db4326531?auto=format&fit=crop&q=80&w=605",
    quantity: "3,000 kg",
    price: 78,
    commissionFee: 2808,
    deliveryDate: "2026-06-25",
    status: "ACTIVE",
    notes: "Moisture content guaranteed below 10% on dispatch."
  },
  {
    id: "contract_completed_1",
    farmerId: "user_primary",
    farmerName: "Somchai Sae-Lee (สมชาย)",
    buyerId: "buyer_vipada",
    buyerName: "Vipada Pornprasert (วิภาดา)",
    cropName: "Betong King Mo Thong Durian (ทุเรียนหมอนทองเบตง)",
    cropImage: "https://images.unsplash.com/photo-1589244159943-460088ed5c92?auto=format&fit=crop&q=80&w=605",
    quantity: "500 kg",
    price: 180,
    commissionFee: 1080,
    deliveryDate: "2026-05-20",
    status: "FULFILLED",
    notes: "Fulfillment complete. Escrow paid successfully and trust rating increased."
  }
];

let marketplaceItems: MarketplaceItem[] = [
  {
    id: "market_1",
    farmerId: "user_primary",
    farmerName: "Somchai Sae-Lee (สมชาย)",
    farmerTrustScore: 85,
    title: "King Golden Monthong Durian (PRE-ORDER)",
    descriptionEn: "Highly valued high-altitude durian from Betong district. Strict quality assurance, guaranteed minimum brix level of 15. Expecting bumper harvest next month.",
    descriptionTh: "ทุเรียนหมอนทองสะเด็ดน้ำจากเทือกเขาสูงเบตง รับประกันเนื้อแน่น แห้ง สีเหลืองทองสวย หวานละมุน คาดว่าช่วงเก็บเกี่ยวจะเสร็จสิ้นเดือนหน้า",
    imageUrl: "https://images.unsplash.com/photo-1589244159943-460088ed5c92?auto=format&fit=crop&q=80&w=605",
    price: 195,
    quantity: "2,500 kg",
    category: "Durian",
    expectedHarvest: "July 2026",
    isUpcoming: true,
    bidsCount: 3,
    highestBid: 210
  },
  {
    id: "market_2",
    farmerId: "farmer_ruslan",
    farmerName: "Ruslan Waesama (รัสลาน)",
    farmerTrustScore: 92,
    title: "Premium Ribbed Para Rubber Sheet (Premium A5)",
    descriptionEn: "Sun-dried natural rubber sheets processed at Yahad district. Low dirt count, high elasticity coefficient. Ready for prompt logistics dispatch.",
    descriptionTh: "ยางพาราแผ่นดิบรมควันคุณภาพสากลเกรด A5 ตากลมธรรมชาติ ปราศจากสิ่งเจือปน มีความยืดหยุ่นสูง พร้อมบริการส่งมอบได้ทันที",
    imageUrl: "https://images.unsplash.com/photo-1600100397561-4c3db4326531?auto=format&fit=crop&q=80&w=605",
    price: 78,
    quantity: "5,000 kg",
    category: "Rubber",
    expectedHarvest: "Ready Now",
    isUpcoming: false
  },
  {
    id: "market_3",
    farmerId: "farmer_mayuree",
    farmerName: "Mayuree Dolah (มยุรี)",
    farmerTrustScore: 78,
    title: "Geothermal Bannang Sata Stone Bananas",
    descriptionEn: "Naturally grown local Yala Stone Bananas. High potassium content, perfect for snacks and processing. Pre-harvest order locks priority low pricing.",
    descriptionTh: "กล้วยหินบันนังสตา ดินตะกอนแม่น้ำธรรมชาติ เปลือกเหลืองนวล ผลแน่น เหมาะสำหรับบด อบ ทอดกรอบ และแปรรูปทุกประเภทราคาพิเศษล่วงหน้า",
    imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=605",
    price: 45,
    quantity: "900 kg",
    category: "Banana",
    expectedHarvest: "Late June 2026",
    isUpcoming: true,
    bidsCount: 1,
    highestBid: 48
  },
  {
    id: "market_4",
    farmerId: "user_primary",
    farmerName: "Somchai Sae-Lee (สมชาย)",
    farmerTrustScore: 85,
    title: "Yala Sweet Scented Rambutan",
    descriptionEn: "Eco-friendly, chemical-free rambutan clusters. Thin skin, sweet and crunchy inside. Located near Raman district border. Harvest and sorting are ongoing.",
    descriptionTh: "เงาะโรงเรียนบ้านทุ่งยางแดง สุกฉ่ำธรรมชาติ ปลอดสารพิษ เปลือกล่อนแห้ง หอมหวาน กรอบร่วน อร่อยได้รสชาติแท้จริงของยะลา พร้อมส่งทันที",
    imageUrl: "https://images.unsplash.com/photo-1543089145-59999a5b47d5?auto=format&fit=crop&q=80&w=605",
    price: 35,
    quantity: "1,500 kg",
    category: "Rambutan",
    expectedHarvest: "Ready Now",
    isUpcoming: false
  }
];

let bids: Bid[] = [
  { id: "bid_1", listingId: "market_1", buyerName: "Vipada Pornprasert (วิภาดา)", amount: 200, timestamp: "2026-06-05T12:00:00Z" },
  { id: "bid_2", listingId: "market_1", buyerName: "Kitti Export Co. (กิตติส่งออก)", amount: 210, timestamp: "2026-06-06T04:30:00Z" },
  { id: "bid_3", listingId: "market_3", buyerName: "Siam Snacks Co.", amount: 48, timestamp: "2026-06-06T01:15:00Z" }
];

let notifications: AppNotification[] = [
  {
    id: "notif_env_1",
    type: "ENVIRONMENTAL",
    priority: "ALERT",
    titleEn: "🚨 CRITICAL: Pattani River Flood Alert (Yala)",
    titleTh: "🚨 ประกาศฉุกเฉิน: เฝ้าระวังน้ำท่วมแม่น้ำปัตตานี (ยะลา)",
    messageEn: "Due to heavy mountain runoff, Pattani River drainage is critical near Bannang Sata & Raman lowlands. Orchard owners must move mechanical pumps and seedlings to higher elevations immediately.",
    messageTh: "น้ำป่าไหลหลากส่งผลให้ระดับน้ำแม่น้ำปัตตานีล้นตลิ่งช่วงคลองบันนังสตาและรามัน ขอให้เกษตรกรลุ่มสองฝั่งแม่น้ำยกอุปกรณ์เกษตรเคลื่อนย้ายเครื่องจักรสู่ที่ปลอดภัยโดยด่วนที่สุด",
    timestamp: "2 hours ago"
  },
  {
    id: "notif_env_2",
    type: "ENVIRONMENTAL",
    priority: "WARNING",
    titleEn: "⚠️ Bang Lang Dam Minor Release Watch",
    titleTh: "⚠️ เฝ้าระวังการปรับระบายน้ำเขื่อนบางลาง",
    messageEn: "Bang Lang reservoir capacity has reached 90%. Irrigation Department has scheduled a minor auxiliary spillway release starting at 06:00 tomorrow. Expect river swelling (+0.5m) in downstream banana groves.",
    messageTh: "ระดับน้ำเก็บกักอ่างเขื่อนบางลางแตะที่ 90% กรมชลประทานกำหนดเริ่มระบายน้ำทางช่องทางระบายพ้นภัยในวันพรุ่งนี้ คาดกระแสน้ำหนุนเพิ่ม (+0.5 เมตร) ในแปลงเพาะปลูกลุ่มน้ำยะรัง",
    timestamp: "12 hours ago"
  },
  {
    id: "notif_tx_1",
    type: "TRANSACTIONAL",
    priority: "INFO",
    titleEn: "🎉 Contract Completed & Escrow Finalized",
    titleTh: "🎉 บันทึกสัญญาสำเร็จและการชำระเงินเสร็จสิ้น",
    messageEn: "Direct agreement with Vipada Pornprasert on Monthong Durian is fulfilled. Funds disbursed successfully. Your trust score registered an automated bonus boost (+5 points)!",
    messageTh: "ข้อตกลงโดยตรงกับคุณวิภาดาได้รับสลักมัดจำเรียบร้อยแล้ว ได้ทำการโอนเงินเข้าเรียบร้อยและระบบเพิ่มคะแนนความน่าเชื่อถือ (+5 คะแนน) ให้คุณโดยอัติโนมัติ",
    timestamp: "1 day ago"
  }
];

let diagnosisLogs: DiagnosisLog[] = [
  {
    id: "diag_1",
    image: "https://images.unsplash.com/photo-1597148931114-1e031070fc78?auto=format&fit=crop&q=80&w=200",
    cropName: "Durian Leaf (ใบไหม้ทุเรียน)",
    diseaseEn: "Durian Leaf Blight (Rhizoctonia solani)",
    diseaseTh: "โรคใบไหม้หรือใบติดทุเรียน (Rhizoctonia)",
    confidence: 94,
    treatmentEn: [
      "Prune infected branches to optimize direct solar ventilation.",
      "Apply localized biological copper-hydroxide spray at dusk.",
      "Ensure soil drainage around the durian trunk zone is completely cleared of decaying leaf matter."
    ],
    treatmentTh: [
      "ตัดแต่งกิ่งแขนงที่เป็นโรคออกเพื่อระบายลมและเปิดส่องรังสีความร้อนแสงอาทิตย์เข้าสู่รอบต้น",
      "ฉีดพ่นเชื้อราไตรโคเดอร์มาผสมน้ำ หรือสารบำบัดทองแดงชีวภาพในช่วงบ่ายแก่ที่ไม่มีแดดรุนแรง",
      "ทำความสะอาดโคนต้น ลอกเศษใบไม้เน่าเสียที่กักเก็บสปอร์โรคเชื้อราออกจากโคนต้นทุเรียนโดยรอบ"
    ],
    timestamp: "2026-06-05T08:15:00Z"
  }
];

// Lazy initialization pattern for Gemini API
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY" && key.trim() !== "") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });
      console.log("Lazy initialized GoogleGenAI with provided key.");
    } else {
      console.log("No valid GEMINI_API_KEY. Using mock crop diagnostic capabilities.");
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  const PORT = 3000;

  // --- API Routes ---

  // 1. Get or update profile state
  app.get("/api/profile", (req, res) => {
    res.json(userProfiles.current);
  });

  app.post("/api/profile/update", (req, res) => {
    const { name, role, subscription, location, phone } = req.body;
    if (name) userProfiles.current.name = name;
    if (role) userProfiles.current.role = role as any;
    if (subscription) userProfiles.current.subscription = subscription as any;
    if (location) userProfiles.current.location = location;
    if (phone) userProfiles.current.phone = phone;
    res.json(userProfiles.current);
  });

  // 2. Get Notifications hub tailored to Yala context
  app.get("/api/notifications", (req, res) => {
    res.json(notifications);
  });

  // 3. Contracts Ledger
  app.get("/api/contracts", (req, res) => {
    res.json(contracts);
  });

  app.post("/api/contracts/create", (req, res) => {
    const { cropName, quantity, price, deliveryDate, notes, targetPartner } = req.body;
    
    let partnerName = targetPartner || "Verified AgriPulse Partner";
    let isPrimaryFarmer = userProfiles.current.role === "FARMER";

    const newContract: Contract = {
      id: `contract_${Date.now()}`,
      farmerId: isPrimaryFarmer ? "user_primary" : "partner_account",
      farmerName: isPrimaryFarmer ? userProfiles.current.name : partnerName,
      buyerId: isPrimaryFarmer ? "partner_account" : "user_primary",
      buyerName: isPrimaryFarmer ? partnerName : userProfiles.current.name,
      cropName: cropName,
      cropImage: "https://images.unsplash.com/photo-1543089145-59999a5b47d5?auto=format&fit=crop&q=80&w=605",
      quantity: quantity || "1,000 kg",
      price: Number(price) || 50,
      commissionFee: Math.round((Number(price) || 50) * 10 * 0.012), // 1.2% micro-com
      deliveryDate: deliveryDate || "2026-07-10",
      status: "ACTIVE",
      notes: notes || "Drafted and secured pre-harvest escrow."
    };

    contracts.unshift(newContract);

    // Push binding transactional notification
    notifications.unshift({
      id: `notif_${Date.now()}`,
      type: "TRANSACTIONAL",
      priority: "INFO",
      titleEn: `📋 Contract Activated: ${newContract.cropName}`,
      titleTh: `📋 เปิดใช้งานคู่สัญญาแล้ว: ${newContract.cropName}`,
      messageEn: `Signed agreement with ${isPrimaryFarmer ? newContract.buyerName : newContract.farmerName} for ${newContract.quantity} at THB ${newContract.price}/kg. Escrow hold validated properly.`,
      messageTh: `สัญญาการซื้อขายผูกปมเสร็จสิ้นกับคุณ ${isPrimaryFarmer ? newContract.buyerName : newContract.farmerName} จำนวน ${newContract.quantity} ราคาส่งมอบ ${newContract.price} บาท/กก. สลักเอสโครว์มัดจำเรียบร้อย`,
      timestamp: "Just now"
    });

    res.json(newContract);
  });

  app.post("/api/contracts/fulfill", (req, res) => {
    const { contractId } = req.body;
    const contract = contracts.find(c => c.id === contractId);
    if (!contract) {
      return res.status(404).json({ error: "Contract not found" });
    }

    contract.status = "FULFILLED";

    // Reward both users trust rating (+5 points)
    userProfiles.current.trustScore = Math.min(100, userProfiles.current.trustScore + 5);
    userProfiles.current.contractsCompleted += 1;

    // Push notification archive
    notifications.unshift({
      id: `notif_${Date.now()}`,
      type: "TRANSACTIONAL",
      priority: "INFO",
      titleEn: `✅ Contract Fulfilled: ${contract.cropName}`,
      titleTh: `✅ ชำระสัญญาเสร็จสิ้น: ${contract.cropName}`,
      messageEn: `Verified delivery of ${contract.quantity} received. Held payment disbursed to farmer. Trust ratings updated successfully ($1.2% commission allocated).`,
      messageTh: `ตรวจสอบและรับมอบพืชผล ${contract.quantity} ด่วนพิเศษเรียบร้อย ปล่อยวงเงินเอสโครว์ ชำระเปอร์เซ็นต์ค่าบริการ และเพิ่มดาวคะแนนซื่อสัตย์ทั้งระบบ`,
      timestamp: "Just now"
    });

    res.json({ success: true, contract, updatedProfile: userProfiles.current });
  });

  // 4. Marketplace Shorts Feed
  app.get("/api/marketplace", (req, res) => {
    res.json(marketplaceItems);
  });

  app.post("/api/marketplace/create", (req, res) => {
    const { title, descriptionTh, descriptionEn, price, quantity, category, expectedHarvest, isUpcoming } = req.body;
    
    const newItem: MarketplaceItem = {
      id: `market_${Date.now()}`,
      farmerId: "user_primary",
      farmerName: userProfiles.current.name,
      farmerTrustScore: userProfiles.current.trustScore,
      title: title || "Premium Yala Crop",
      descriptionTh: descriptionTh || "ข้อมูลผลผลิตสด",
      descriptionEn: descriptionEn || "Local fresh premium harvest details.",
      imageUrl: category === "Durian" 
        ? "https://images.unsplash.com/photo-1589244159943-460088ed5c92?auto=format&fit=crop&q=80&w=605"
        : category === "Rubber"
        ? "https://images.unsplash.com/photo-1600100397561-4c3db4326531?auto=format&fit=crop&q=80&w=605"
        : category === "Banana"
        ? "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&q=80&w=605"
        : "https://images.unsplash.com/photo-1543089145-59999a5b47d5?auto=format&fit=crop&q=80&w=605",
      price: Number(price) || 60,
      quantity: quantity || "1,000 kg",
      category: category || "Durian",
      expectedHarvest: expectedHarvest || "Immediate Delivery",
      isUpcoming: isUpcoming === true || isUpcoming === "true"
    };

    if (newItem.isUpcoming) {
      newItem.bidsCount = 0;
      newItem.highestBid = newItem.price;
    }

    marketplaceItems.unshift(newItem);
    res.json(newItem);
  });

  // 5. Bidding platform for Premium Hub
  app.get("/api/bids", (req, res) => {
    res.json(bids);
  });

  app.post("/api/bids/place", (req, res) => {
    const { listingId, amount } = req.body;
    
    // Ensure buyer has Premium active
    if (userProfiles.current.subscription !== "PREMIUM") {
      return res.status(403).json({ error: "Premium status required for placing priority pre-harvest bidding." });
    }

    const item = marketplaceItems.find(m => m.id === listingId);
    if (!item) {
      return res.status(440).json({ error: "Pre-harvest listing not found." });
    }

    const bidVal = Number(amount);
    if (isNaN(bidVal) || bidVal <= (item.highestBid || item.price)) {
      return res.status(400).json({ error: "Bid amount must exceed current highest bid." });
    }

    const newBid: Bid = {
      id: `bid_${Date.now()}`,
      listingId,
      buyerName: userProfiles.current.name,
      amount: bidVal,
      timestamp: new Date().toISOString()
    };

    bids.unshift(newBid);
    item.highestBid = bidVal;
    item.bidsCount = (item.bidsCount || 0) + 1;

    // Transactional notification
    notifications.unshift({
      id: `notif_${Date.now()}`,
      type: "TRANSACTIONAL",
      priority: "INFO",
      titleEn: `🔥 Pre-Harvest Bidding Surge`,
      titleTh: `🔥 ยอดเคาะเสนอประมูลด่วนล่วงหน้า`,
      messageEn: `You successfully bid THB ${bidVal}/kg on '${item.title}' pre-harvest reserve list. You are current high bidder!`,
      messageTh: `คุณยืนยันการเสนอราคาประมูลจองล่วงหน้ายอด ${bidVal} บาท/กก. สำเร็จ คุณครองประวัติราคาสูงสุดแล้ว`,
      timestamp: "Just now"
    });

    res.json({ success: true, item, newBid });
  });

  // 6. smart crop plant health diagnosis with Vision AI integration
  app.get("/api/diagnose/logs", (req, res) => {
    res.json(diagnosisLogs);
  });

  app.post("/api/diagnose", async (req, res) => {
    const { image, leafType, customPrompt } = req.body;

    if (!image) {
      return res.status(400).json({ error: "No crop image provided for Vision analysis." });
    }

    // High fidelity mocks for fast diagnostic loading in case user selected a specific prefab leaf style
    const standardLeafReports: Record<string, any> = {
      "durian_blight": {
        id: `diag_mock_${Date.now()}`,
        cropName: "Durian Leaf (ทุเรียน)",
        diseaseEn: "Durian Leaf Blight (Rhizoctonia solani)",
        diseaseTh: "โรคใบไหม้หรือใบติดทุเรียน (เกิดจากเชื้อรา Rhizoctonia)",
        confidence: 96,
        treatmentEn: [
          "Prune lower branches close to the soil to lower convective relative humidity.",
          "Apply biological helper spore Trichoderma harzianum directly to soil bed.",
          "Limit nitrogen-rich urea fertilizers temporarily to halt active spore germination."
        ],
        treatmentTh: [
          "ตัดกิ่งใบล่างสุดที่ติดหน้าดิน ปรับช่องว่างทิศทางลมเพื่อรับความร้อนแสงแดดธรรมชาติ",
          "กระจายสปอร์ไตรโคเดอร์มาชนิดเพิ่มกำลังลงสู่พืดดักจับการแพร่ขยายของหน้าราก",
          "งดอัดปุ๋ยที่มีสัดส่วนไนโตรเจน (ยูเรีย) สูงชั่วคราวเพื่อควบคุมปฏิกิริยากระจายตัวสปอร์"
        ]
      },
      "rubber_fall": {
        id: `diag_mock_${Date.now()}`,
        cropName: "Para Rubber Leaf (ยางพารา)",
        diseaseEn: "Colletotrichum Rubber Leaf Fall",
        diseaseTh: "โรคใบยางพาราร่วงรุนแรง (คอลเลกโตตริกัม)",
        confidence: 91,
        treatmentEn: [
          "Safely sweep and burn or bury infected leaves away from active rubber row lanes.",
          "Utilize eco-friendly bio-fungicide sulfur formulations early in mornings.",
          "Enhance soil potassium content to strengthen Para cell membrane resilience."
        ],
        treatmentTh: [
          "ลอกหน้ากวาดและทำลายหญ้าเศษใบยางเก่าที่เป็นแหล่งที่เก็บน้ำเชื้อราพ้นลมโดยเร็ว",
          "ปรับซัลเฟอร์ละลายน้ำสูตรต้านทานเชื้อชีวภาพ พ่นใบระยะเริ่มขึ้นยอดใหม่ช่วงเช้าตรู่",
          "ประคบปุ๋ยสูตรโพแทสเซียมเพื่อช่วยเกลี่ยสร้างผนังเซลล์ยางพาราให้กระด้างต้านโรคขึ้น"
        ]
      },
      "banana_panama": {
        id: `diag_mock_${Date.now()}`,
        cropName: "Bannang Sata Banana (กล้วยหิน)",
        diseaseEn: "Panama Wilt Fungus TR4",
        diseaseTh: "โรคตายพรายหรือเหี่ยวปานามาจากดินเขตร้อน (สายพันธุ์ย่อย TR4)",
        confidence: 88,
        treatmentEn: [
          "Quarantine affected banana clump zone immediately to save adjoining fields.",
          "Inject certified bio-agents designed for Fusarium root protection cycles.",
          "Review drainage ditches alignment to block cross-flow soil contamination."
        ],
        treatmentTh: [
          "ระบุพื้นที่โคนต้นที่เหลืองเหี่ยว ล้อมขอบรั้วพืชกักพยาธิพันธุ์มิให้ไหลรวมวงน้ำข้างเคียง",
          "สกัดเพิ่มสารต้านทานกลุ่มแบคทีเรีย บาซิลลัส ซับทิลิส (BS) ลงพรมหน้าราก",
          "จัดช่องคูด้านความสูงระบายน้ำออกจากสวนเกษตรเพื่อป้องกันการชะล้างปสปอร์ขี่กระแสน้ำหลัก"
        ]
      },
      "healthy": {
        id: `diag_mock_${Date.now()}`,
        cropName: "Healthy Crop specimen",
        diseaseEn: "No Pathological Affliction Detected",
        diseaseTh: "ผลประเมินพืชสมบูรณ์สุขภาพดี 99% ไม่ติดโรคพืช",
        confidence: 99,
        treatmentEn: [
          "Continue optimal macro and micro fertilization cycles.",
          "Expose soil mulch to adequate sunshine aeration to block humidity nests."
        ],
        treatmentTh: [
          "ดำเนินกระบวนการให้สารอาหารและน้ำปกติเพื่อส่งเสริมความงามทางกายภาพพืช",
          "ตากถากหน้าหลุมดินปกติให้ระบายคายก๊าซแห้งเพื่อขจัดความเปียกสะสมที่หน้าราก"
        ]
      }
    };

    let result = standardLeafReports[leafType] || standardLeafReports["healthy"];

    // Try live Gemini Vision calling if user has fully setup processes
    const ai = getGeminiClient();
    if (ai && image.startsWith("data:")) {
      try {
        console.log("Attempting real-time Vision AI analysis with gemini-3.5-flash...");
        
        // Extract base64 payload from data URL
        const semiColonIndex = image.indexOf(";");
        const commaIndex = image.indexOf(",");
        const mimeType = image.substring(5, semiColonIndex);
        const base64Data = image.substring(commaIndex + 1);

        const prompt = `Identify plant health, diseases, or any anomalies from this crop photo specifically within the context of Yala, Southern Thailand crops (like Durian, Rubber, Bananas). Format your output in raw JSON structure exactly matching these JSON properties without markdown wrappers or codeblocks. It must contain:
        {
          "diseaseEn": "String - Disease name in English",
          "diseaseTh": "String - Disease name in Thai",
          "confidence": Number between 75 and 98,
          "treatmentEn": ["At least 3 clear organic treatment steps in English"],
          "treatmentTh": ["At least 3 clear organic treatment steps in Thai"]
        }`;

        const imagePart = {
          inlineData: {
            mimeType: mimeType,
            data: base64Data
          }
        };

        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: { parts: [imagePart, { text: prompt }] },
          config: {
            responseMimeType: "application/json"
          }
        });

        const rawText = response.text || "";
        console.log("Raw response from Gemini:", rawText);
        
        // Sanitize return text in case markdown block surrounds it
        let cleanText = rawText.trim();
        if (cleanText.startsWith("```json")) {
          cleanText = cleanText.substring(7);
        }
        if (cleanText.endsWith("```")) {
          cleanText = cleanText.substring(0, cleanText.length - 3);
        }
        
        const gResponse = JSON.parse(cleanText.trim());

        result = {
          id: `diag_live_${Date.now()}`,
          cropName: leafType === "durian_blight" ? "Durian Leaf" : leafType === "rubber_fall" ? "Rubber Leaf" : leafType === "banana_panama" ? "Banana Leaf" : "Crop Specimen",
          diseaseEn: gResponse.diseaseEn || "Analyzed Specimen",
          diseaseTh: gResponse.diseaseTh || "พืชวิเคราะห์ตามกล้อง",
          confidence: Number(gResponse.confidence) || 85,
          treatmentEn: gResponse.treatmentEn || ["Check agricultural guidelines."],
          treatmentTh: gResponse.treatmentTh || ["ตรวจสอบระเบียบการในท้องที่."],
        };
      } catch (err) {
        console.error("Gemini Live Call failed. Falling back to robust localized mock report.", err);
        // Fallback is already initialized
      }
    }

    const logEntry: DiagnosisLog = {
      id: result.id || `diag_${Date.now()}`,
      image: image.substring(0, 500) + "...", // truncate store size
      cropName: result.cropName,
      diseaseEn: result.diseaseEn,
      diseaseTh: result.diseaseTh,
      confidence: result.confidence,
      treatmentEn: result.treatmentEn,
      treatmentTh: result.treatmentTh,
      timestamp: new Date().toISOString()
    };

    diagnosisLogs.unshift(logEntry);

    // Give some points for active smart care usage!
    userProfiles.current.trustScore = Math.min(100, userProfiles.current.trustScore + 1);

    res.json(logEntry);
  });

  // --- Vite & Production Static File Setup ---

  if (process.env.NODE_ENV !== "production") {
    // Vite middleware for lightning-fast HMR and bundling on the fly
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files from the pre-built dist folder
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AgriPulse express backend actively running on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start the full-stack server:", error);
});
