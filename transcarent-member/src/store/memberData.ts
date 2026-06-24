export const currentMember = {
  id: 'm001',
  firstName: 'James',
  lastName: 'Hartwell',
  dateOfBirth: '1978-03-14',
  memberId: 'TC-100001',
  plan: 'Premium' as const,
  status: 'Active' as const,
  primaryCarePhysician: 'Dr. Sandra Cho',
  employer: 'Apex Industries',
  enrolledDate: '2023-01-15',
  email: 'james.hartwell@apexind.com',
  phone: '(512) 555-0101',
  groupNumber: 'GRP-APX-001',
  rxBin: '004336',
  rxPcn: 'ADV',
};

export interface Benefit {
  category: string;
  label: string;
  used: number;
  total: number;
  unit: string;
  resetDate: string;
}

export const benefits: Benefit[] = [
  { category: 'Medical', label: 'Deductible', used: 850, total: 2000, unit: '$', resetDate: '2025-01-01' },
  { category: 'Medical', label: 'Out-of-Pocket Max', used: 850, total: 6000, unit: '$', resetDate: '2025-01-01' },
  { category: 'Medical', label: 'Primary Care Visits', used: 3, total: 10, unit: 'visits', resetDate: '2025-01-01' },
  { category: 'Medical', label: 'Specialist Visits', used: 1, total: 8, unit: 'visits', resetDate: '2025-01-01' },
  { category: 'Pharmacy', label: 'Pharmacy Deductible', used: 20, total: 150, unit: '$', resetDate: '2025-01-01' },
  { category: 'Dental', label: 'Dental Annual Max', used: 300, total: 1500, unit: '$', resetDate: '2025-01-01' },
  { category: 'Vision', label: 'Vision Allowance', used: 0, total: 250, unit: '$', resetDate: '2025-01-01' },
  { category: 'Mental Health', label: 'Therapy Visits', used: 2, total: 20, unit: 'visits', resetDate: '2025-01-01' },
];

export interface MemberClaim {
  id: string;
  claimNumber: string;
  serviceDate: string;
  provider: string;
  serviceType: 'Medical' | 'Pharmacy' | 'Dental' | 'Vision' | 'Mental Health';
  status: 'Approved' | 'Pending' | 'Denied' | 'In Review';
  billedAmount: number;
  planPaid: number;
  memberResponsibility: number;
  description: string;
}

export const myClaims: MemberClaim[] = [
  { id: 'c001', claimNumber: 'CLM-2024-0001', serviceDate: '2024-01-10', provider: 'Austin Regional Clinic', serviceType: 'Medical', status: 'Approved', billedAmount: 850, planPaid: 570, memberResponsibility: 150, description: 'Annual physical examination' },
  { id: 'c002', claimNumber: 'CLM-2024-0002', serviceDate: '2024-02-15', provider: 'Walgreens Pharmacy', serviceType: 'Pharmacy', status: 'Approved', billedAmount: 120, planPaid: 75, memberResponsibility: 20, description: 'Hypertension medication' },
  { id: 'c003', claimNumber: 'CLM-2024-0019', serviceDate: '2024-03-25', provider: 'Austin Vision Center', serviceType: 'Vision', status: 'Approved', billedAmount: 320, planPaid: 208, memberResponsibility: 52, description: 'Annual eye exam' },
  { id: 'c004', claimNumber: 'CLM-2024-0022', serviceDate: '2024-04-08', provider: 'Austin Regional Clinic', serviceType: 'Medical', status: 'In Review', billedAmount: 450, planPaid: 0, memberResponsibility: 0, description: 'Follow-up consultation' },
  { id: 'c005', claimNumber: 'CLM-2024-0027', serviceDate: '2024-04-20', provider: 'CVS Pharmacy', serviceType: 'Pharmacy', status: 'Pending', billedAmount: 85, planPaid: 0, memberResponsibility: 0, description: 'Blood pressure medication refill' },
];

export interface Provider {
  id: string;
  name: string;
  specialty: string;
  npi: string;
  networkStatus: 'In-Network' | 'Out-of-Network';
  address: string;
  city: string;
  state: string;
  phone: string;
  acceptingPatients: boolean;
  rating: number;
  distance: number;
}

export const providers: Provider[] = [
  { id: 'p001', name: 'Dr. Sandra Cho', specialty: 'Family Medicine', npi: '1234567890', networkStatus: 'In-Network', address: '3003 Bee Cave Rd', city: 'Austin', state: 'TX', phone: '(512) 555-2100', acceptingPatients: true, rating: 4.8, distance: 1.2 },
  { id: 'p002', name: 'Dr. Lisa Montoya', specialty: 'Cardiology', npi: '3456789012', networkStatus: 'In-Network', address: '1015 E 32nd St', city: 'Austin', state: 'TX', phone: '(512) 555-4300', acceptingPatients: false, rating: 4.9, distance: 3.5 },
  { id: 'p003', name: 'Dr. James Okafor', specialty: 'Orthopedics', npi: '4567890123', networkStatus: 'In-Network', address: '6818 Austin Center Blvd', city: 'Austin', state: 'TX', phone: '(512) 555-5400', acceptingPatients: true, rating: 4.7, distance: 5.1 },
  { id: 'p004', name: 'Dr. Emily Walsh', specialty: 'Psychiatry', npi: '5678901234', networkStatus: 'Out-of-Network', address: '800 W 38th St', city: 'Austin', state: 'TX', phone: '(512) 555-6500', acceptingPatients: true, rating: 4.5, distance: 4.2 },
  { id: 'p005', name: 'Dr. Sarah Kim', specialty: 'Dermatology', npi: '7890123456', networkStatus: 'In-Network', address: '2100 Guadalupe St', city: 'Austin', state: 'TX', phone: '(512) 555-8700', acceptingPatients: true, rating: 4.6, distance: 2.8 },
  { id: 'p006', name: 'Dr. Marcus Reid', specialty: 'Oncology', npi: '6789012345', networkStatus: 'In-Network', address: '1201 W 38th St', city: 'Austin', state: 'TX', phone: '(512) 555-7600', acceptingPatients: false, rating: 4.8, distance: 3.9 },
  { id: 'p007', name: 'Austin Dental Group', specialty: 'Dentistry', npi: '8901234567', networkStatus: 'In-Network', address: '3500 Jefferson St', city: 'Austin', state: 'TX', phone: '(512) 555-9800', acceptingPatients: true, rating: 4.4, distance: 6.3 },
  { id: 'p008', name: 'Dr. Kevin Torres', specialty: 'Internal Medicine', npi: '9012345678', networkStatus: 'In-Network', address: '919 E 32nd St', city: 'Austin', state: 'TX', phone: '(512) 555-0900', acceptingPatients: true, rating: 4.3, distance: 2.1 },
];

export interface CareMessage {
  id: string;
  from: 'member' | 'navigator';
  navigatorName?: string;
  text: string;
  timestamp: string;
  read: boolean;
}

export const careMessages: CareMessage[] = [
  { id: 'msg001', from: 'navigator', navigatorName: 'Sarah Mitchell', text: "Hi James! I'm Sarah, your dedicated Care Navigator at Transcarent. I'm here to help you navigate your healthcare journey. How can I help you today?", timestamp: '2024-03-15T09:00:00', read: true },
  { id: 'msg002', from: 'member', text: "Hi Sarah! I've been having knee pain and my doctor mentioned I might need surgery. Not sure what to do next.", timestamp: '2024-03-15T09:15:00', read: true },
  { id: 'msg003', from: 'navigator', navigatorName: 'Sarah Mitchell', text: "I completely understand how overwhelming that can feel. Let's get you some clarity. First, let me check your benefits for orthopedic care. Your Premium plan covers specialist visits and surgery with strong in-network benefits. I'd recommend starting with Dr. James Okafor — he's in-network and highly rated for knee procedures. Would you like me to help you schedule a consultation?", timestamp: '2024-03-15T09:30:00', read: true },
  { id: 'msg004', from: 'member', text: "Yes please, that would be really helpful. What should I expect cost-wise?", timestamp: '2024-03-15T10:00:00', read: true },
  { id: 'msg005', from: 'navigator', navigatorName: 'Sarah Mitchell', text: "Great question! With your Premium plan and current deductible status ($850 applied toward your $2,000 deductible), a specialist consultation would typically run $50–$150 out-of-pocket. If surgery is recommended, I can provide a full cost estimate once we have more details. I'll send you a summary of your orthopedic benefits shortly.", timestamp: '2024-03-15T10:15:00', read: true },
];
