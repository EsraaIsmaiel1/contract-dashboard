export type ContractStatus = 'approved' | 'pending' | 'rejected' | 'draft';
export type UserRole = 'admin' | 'sales' | 'viewer';

export interface Contract {
  id: string;
  clientName: string;
  clientId: string;
  value: number;
  status: ContractStatus;
  createdDate: string;
  createdBy: string;
  startDate: string;
  endDate: string;
  description: string;
}

export interface Activity {
  id: string;
  action: string;
  user: string;
  timestamp: string;
  description: string;
}

export interface User {
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
}

export interface Client {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  industry: string;
  status: 'active' | 'inactive';
  totalContractValue: number;
  activeContracts: number;
  joinedDate: string;
  address: string;
  website?: string;
}

export const currentUser: User = {
  name: 'Sarah Johnson',
  email: 'sarah.johnson@contractflow.com',
  role: 'admin',
  avatar: 'SJ',
};

export const contracts: Contract[] = [
  {
    id: 'CNT-001',
    clientName: 'Acme Corporation',
    clientId: 'CLI-001',
    value: 125000,
    status: 'approved',
    createdDate: '2026-01-15',
    createdBy: 'Sarah Johnson',
    startDate: '2026-02-01',
    endDate: '2027-01-31',
    description: 'Annual software licensing and support agreement',
  },
  {
    id: 'CNT-002',
    clientName: 'TechStart Inc',
    clientId: 'CLI-002',
    value: 85000,
    status: 'pending',
    createdDate: '2026-02-01',
    createdBy: 'Michael Chen',
    startDate: '2026-02-15',
    endDate: '2026-08-15',
    description: 'Professional services consulting contract',
  },
  {
    id: 'CNT-003',
    clientName: 'Global Dynamics',
    clientId: 'CLI-003',
    value: 250000,
    status: 'approved',
    createdDate: '2026-01-20',
    createdBy: 'Sarah Johnson',
    startDate: '2026-02-01',
    endDate: '2028-01-31',
    description: 'Enterprise platform implementation',
  },
  {
    id: 'CNT-004',
    clientName: 'Innovate Labs',
    clientId: 'CLI-004',
    value: 45000,
    status: 'rejected',
    createdDate: '2026-02-05',
    createdBy: 'David Park',
    startDate: '2026-03-01',
    endDate: '2026-06-01',
    description: 'Short-term consulting engagement',
  },
  {
    id: 'CNT-005',
    clientName: 'NextGen Solutions',
    clientId: 'CLI-005',
    value: 180000,
    status: 'pending',
    createdDate: '2026-02-10',
    createdBy: 'Michael Chen',
    startDate: '2026-03-01',
    endDate: '2027-02-28',
    description: 'Cloud infrastructure migration project',
  },
  {
    id: 'CNT-006',
    clientName: 'BlueSky Ventures',
    clientId: 'CLI-006',
    value: 95000,
    status: 'approved',
    createdDate: '2026-01-25',
    createdBy: 'Sarah Johnson',
    startDate: '2026-02-15',
    endDate: '2026-11-15',
    description: 'Marketing automation platform',
  },
  {
    id: 'CNT-007',
    clientName: 'DataViz Corp',
    clientId: 'CLI-007',
    value: 67000,
    status: 'draft',
    createdDate: '2026-02-11',
    createdBy: 'David Park',
    startDate: '2026-03-01',
    endDate: '2026-09-01',
    description: 'Analytics dashboard development',
  },
  {
    id: 'CNT-008',
    clientName: 'Enterprise Systems Ltd',
    clientId: 'CLI-008',
    value: 320000,
    status: 'approved',
    createdDate: '2026-01-10',
    createdBy: 'Sarah Johnson',
    startDate: '2026-02-01',
    endDate: '2028-01-31',
    description: 'Multi-year maintenance and support',
  },
];

export const revenueData = [
  { month: 'Aug', revenue: 145000 },
  { month: 'Sep', revenue: 182000 },
  { month: 'Oct', revenue: 198000 },
  { month: 'Nov', revenue: 225000 },
  { month: 'Dec', revenue: 267000 },
  { month: 'Jan', revenue: 312000 },
  { month: 'Feb', revenue: 289000 },
];

export const contractStatusData = [
  { name: 'Approved', value: 4, fill: 'var(--chart-2)' },
  { name: 'Pending', value: 2, fill: 'var(--chart-3)' },
  { name: 'Rejected', value: 1, fill: 'var(--chart-4)' },
  { name: 'Draft', value: 1, fill: 'var(--chart-5)' },
];

export const activities: Activity[] = [
  {
    id: '1',
    action: 'Contract Created',
    user: 'Sarah Johnson',
    timestamp: '2026-02-10T14:30:00Z',
    description: 'Contract CNT-005 created for NextGen Solutions',
  },
  {
    id: '2',
    action: 'Status Updated',
    user: 'Michael Chen',
    timestamp: '2026-02-09T11:15:00Z',
    description: 'Contract status changed from Draft to Pending',
  },
  {
    id: '3',
    action: 'Contract Approved',
    user: 'Sarah Johnson',
    timestamp: '2026-02-08T16:45:00Z',
    description: 'Contract CNT-006 approved by admin',
  },
  {
    id: '4',
    action: 'Comment Added',
    user: 'David Park',
    timestamp: '2026-02-07T09:20:00Z',
    description: 'Added clarification on payment terms',
  },
  {
    id: '5',
    action: 'Document Uploaded',
    user: 'Michael Chen',
    timestamp: '2026-02-06T13:00:00Z',
    description: 'Uploaded signed agreement document',
  },
];

export const kpiData = {
  totalRevenue: 1167000,
  activeContracts: 4,
  pendingApproval: 2,
  monthlyGrowth: 12.5,
};

export const clients: Client[] = [
  {
    id: 'CLI-001',
    name: 'Acme Corporation',
    contactName: 'John Doe',
    email: 'john.doe@acme.com',
    phone: '123-456-7890',
    industry: 'Technology',
    status: 'active',
    totalContractValue: 125000,
    activeContracts: 1,
    joinedDate: '2025-12-01',
    address: '123 Tech Road, Silicon Valley, CA 94043',
    website: 'https://www.acme.com',
  },
  {
    id: 'CLI-002',
    name: 'TechStart Inc',
    contactName: 'Jane Smith',
    email: 'jane.smith@techstart.com',
    phone: '987-654-3210',
    industry: 'Consulting',
    status: 'active',
    totalContractValue: 85000,
    activeContracts: 1,
    joinedDate: '2026-01-15',
    address: '456 Innovation Lane, Tech City, NY 10001',
    website: 'https://www.techstart.com',
  },
  {
    id: 'CLI-003',
    name: 'Global Dynamics',
    contactName: 'Alice Johnson',
    email: 'alice.johnson@globaldynamics.com',
    phone: '555-123-4567',
    industry: 'Enterprise',
    status: 'active',
    totalContractValue: 250000,
    activeContracts: 1,
    joinedDate: '2025-11-01',
    address: '789 Enterprise Way, Business Park, TX 75001',
    website: 'https://www.globaldynamics.com',
  },
  {
    id: 'CLI-004',
    name: 'Innovate Labs',
    contactName: 'Bob Brown',
    email: 'bob.brown@innovatelabs.com',
    phone: '555-987-6543',
    industry: 'Consulting',
    status: 'inactive',
    totalContractValue: 45000,
    activeContracts: 0,
    joinedDate: '2026-01-20',
    address: '101 Innovation Drive, Tech Hub, CA 94043',
    website: 'https://www.innovatelabs.com',
  },
  {
    id: 'CLI-005',
    name: 'NextGen Solutions',
    contactName: 'Charlie Davis',
    email: 'charlie.davis@nextgensolutions.com',
    phone: '555-555-5555',
    industry: 'Cloud',
    status: 'active',
    totalContractValue: 180000,
    activeContracts: 1,
    joinedDate: '2026-02-01',
    address: '202 Cloud Avenue, Data Center, NY 10001',
    website: 'https://www.nextgensolutions.com',
  },
  {
    id: 'CLI-006',
    name: 'BlueSky Ventures',
    contactName: 'Diana White',
    email: 'diana.white@blueskyventures.com',
    phone: '555-111-2222',
    industry: 'Marketing',
    status: 'active',
    totalContractValue: 95000,
    activeContracts: 1,
    joinedDate: '2026-01-25',
    address: '303 Marketing Street, Brand Hub, TX 75001',
    website: 'https://www.blueskyventures.com',
  },
  {
    id: 'CLI-007',
    name: 'DataViz Corp',
    contactName: 'Eve Green',
    email: 'eve.green@datavizcorp.com',
    phone: '555-333-4444',
    industry: 'Analytics',
    status: 'active',
    totalContractValue: 67000,
    activeContracts: 1,
    joinedDate: '2026-02-11',
    address: '404 Data Lane, Insight Park, CA 94043',
    website: 'https://www.datavizcorp.com',
  },
  {
    id: 'CLI-008',
    name: 'Enterprise Systems Ltd',
    contactName: 'Frank Black',
    email: 'frank.black@enterprisesystems.com',
    phone: '555-777-8888',
    industry: 'Enterprise',
    status: 'active',
    totalContractValue: 320000,
    activeContracts: 1,
    joinedDate: '2026-01-10',
    address: '505 System Road, Business Park, NY 10001',
    website: 'https://www.enterprisesystems.com',
  },
];
