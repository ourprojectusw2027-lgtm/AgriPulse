export type Language = 'TH' | 'EN';
export type UserRole = 'FARMER' | 'BUYER';
export type SubscriptionTier = 'FREE' | 'PREMIUM';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  trustScore: number; // 0 to 100
  subscription: SubscriptionTier;
  location: string; // Yala sub-districts like Betong, Bannang Sata, Raman, etc.
  phone: string;
  avatarUrl?: string;
  contractsCompleted: number;
}

export interface Contract {
  id: string;
  farmerId: string;
  farmerName: string;
  buyerId: string;
  buyerName: string;
  cropName: string;
  cropImage?: string;
  quantity: string;
  price: number;
  commissionFee: number; // deducted upon fulfillment
  deliveryDate: string;
  status: 'PENDING' | 'ACTIVE' | 'FULFILLED' | 'CANCELLED';
  notes?: string;
}

export interface MarketplaceItem {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerTrustScore: number;
  title: string;
  descriptionTh: string;
  descriptionEn: string;
  imageUrl: string; // fallback if no video
  videoUrl?: string; // high-quality video or animated reel
  price: number; // per kg or per unit
  quantity: string;
  category: 'Durian' | 'Rubber' | 'Rambutan' | 'Banana' | 'Other';
  expectedHarvest: string; // date or season
  isUpcoming: boolean; // if true, it's eligible for pre-harvest Priority bidding
  bidsCount?: number;
  highestBid?: number;
}

export interface Bid {
  id: string;
  listingId: string;
  buyerName: string;
  amount: number;
  timestamp: string;
}

export interface AppNotification {
  id: string;
  type: 'TRANSACTIONAL' | 'ENVIRONMENTAL';
  priority: 'INFO' | 'WARNING' | 'ALERT';
  titleTh: string;
  titleEn: string;
  messageTh: string;
  messageEn: string;
  timestamp: string;
}

export interface DiagnosisLog {
  id: string;
  image: string; // base64 or placeholder
  cropName: string;
  diseaseTh: string;
  diseaseEn: string;
  confidence: number;
  treatmentTh: string[];
  treatmentEn: string[];
  timestamp: string;
}
