/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  role: 'user' | 'technician';
  avatarUrl?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface TechnicianDetails {
  uid: string;
  categories: string[];
  rating: number;
  reviewCount: number;
  experience: string;
  bio: string;
  location: string;
  available: boolean;
  services: { name: string; price: number }[];
}

export type RequestStatus = 'pending' | 'accepted' | 'active' | 'completed' | 'cancelled';

export interface ServiceRequest {
  id: string;
  userId: string;
  technicianId?: string;
  category: string;
  title: string;
  description: string;
  status: RequestStatus;
  imageUrls: string[];
  createdAt: any; // Firestore Timestamp
  updatedAt: any; // Firestore Timestamp
}

export const CATEGORIES = [
  { id: 'mobile', name: 'Mobile Repair', icon: 'Smartphone' },
  { id: 'laptop', name: 'Laptop Repair', icon: 'Laptop' },
  { id: 'ac', name: 'AC Servicing', icon: 'Wind' },
  { id: 'electrician', name: 'Electrician', icon: 'Zap' },
  { id: 'wifi', name: 'WiFi & Networking', icon: 'Wifi' },
  { id: 'cctv', name: 'CCTV Install', icon: 'Camera' },
  { id: 'printer', name: 'Printer Repair', icon: 'Printer' },
  { id: 'software', name: 'Software Install', icon: 'MonitorDown' },
] as const;
