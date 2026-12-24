import 'dotenv/config';
import { PrismaClient, Role, ContractStatus, ClientStatus } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = (pw: string) => bcrypt.hash(pw, 10);

  // ── Users ──
  const admin = await prisma.user.create({
    data: {
      name: 'Sarah Johnson',
      email: 'admin@test.com',
      password: await hash('admin123'),
      role: Role.ADMIN,
      phone: '+1 (555) 123-4567',
      location: 'San Francisco, CA',
      preference: { create: {} },
    },
  });

  const sales1 = await prisma.user.create({
    data: {
      name: 'Michael Chen',
      email: 'michael@test.com',
      password: await hash('sales123'),
      role: Role.SALES,
      preference: { create: {} },
    },
  });

  const sales2 = await prisma.user.create({
    data: {
      name: 'David Park',
      email: 'david@test.com',
      password: await hash('sales123'),
      role: Role.SALES,
      preference: { create: {} },
    },
  });

  // Shared read-only login for showing the app. Its password is public by design.
  await prisma.user.create({
    data: {
      name: 'Demo Visitor',
      email: 'demo@test.com',
      password: await hash('demo12345'),
      role: Role.DEMO,
      preference: { create: {} },
    },
  });

  console.log('Users created');

  // ── Clients ──
  const clientsData = [
    {
      name: 'Acme Corporation',
      contactName: 'John Doe',
      email: 'john.doe@acme.com',
      phone: '123-456-7890',
      industry: 'Technology',
      status: ClientStatus.ACTIVE,
      address: '123 Tech Road, Silicon Valley, CA 94043',
      website: 'https://www.acme.com',
      createdAt: new Date('2025-12-01'),
    },
    {
      name: 'TechStart Inc',
      contactName: 'Jane Smith',
      email: 'jane.smith@techstart.com',
      phone: '987-654-3210',
      industry: 'Consulting',
      status: ClientStatus.ACTIVE,
      address: '456 Innovation Lane, Tech City, NY 10001',
      website: 'https://www.techstart.com',
      createdAt: new Date('2026-01-15'),
    },
    {
      name: 'Global Dynamics',
      contactName: 'Alice Johnson',
      email: 'alice.johnson@globaldynamics.com',
      phone: '555-123-4567',
      industry: 'Enterprise',
      status: ClientStatus.ACTIVE,
      address: '789 Enterprise Way, Business Park, TX 75001',
      website: 'https://www.globaldynamics.com',
      createdAt: new Date('2025-11-01'),
    },
    {
      name: 'Innovate Labs',
      contactName: 'Bob Brown',
      email: 'bob.brown@innovatelabs.com',
      phone: '555-987-6543',
      industry: 'Consulting',
      status: ClientStatus.INACTIVE,
      address: '101 Innovation Drive, Tech Hub, CA 94043',
      website: 'https://www.innovatelabs.com',
      createdAt: new Date('2026-01-20'),
    },
    {
      name: 'NextGen Solutions',
      contactName: 'Charlie Davis',
      email: 'charlie.davis@nextgensolutions.com',
      phone: '555-555-5555',
      industry: 'Cloud',
      status: ClientStatus.ACTIVE,
      address: '202 Cloud Avenue, Data Center, NY 10001',
      website: 'https://www.nextgensolutions.com',
      createdAt: new Date('2026-02-01'),
    },
    {
      name: 'BlueSky Ventures',
      contactName: 'Diana White',
      email: 'diana.white@blueskyventures.com',
      phone: '555-111-2222',
      industry: 'Marketing',
      status: ClientStatus.ACTIVE,
      address: '303 Marketing Street, Brand Hub, TX 75001',
      website: 'https://www.blueskyventures.com',
      createdAt: new Date('2026-01-25'),
    },
    {
      name: 'DataViz Corp',
      contactName: 'Eve Green',
      email: 'eve.green@datavizcorp.com',
      phone: '555-333-4444',
      industry: 'Analytics',
      status: ClientStatus.ACTIVE,
      address: '404 Data Lane, Insight Park, CA 94043',
      website: 'https://www.datavizcorp.com',
      createdAt: new Date('2026-02-11'),
    },
    {
      name: 'Enterprise Systems Ltd',
      contactName: 'Frank Black',
      email: 'frank.black@enterprisesystems.com',
      phone: '555-777-8888',
      industry: 'Enterprise',
      status: ClientStatus.ACTIVE,
      address: '505 System Road, Business Park, NY 10001',
      website: 'https://www.enterprisesystems.com',
      createdAt: new Date('2026-01-10'),
    },
  ];

  const clients = await Promise.all(clientsData.map((c) => prisma.client.create({ data: c })));

  console.log('Clients created');

  // ── Contracts ──
  const contractsData = [
    {
      value: 125000,
      status: ContractStatus.APPROVED,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2027-01-31'),
      description: 'Annual software licensing and support agreement',
      clientIdx: 0,
      creatorId: admin.id,
      createdAt: new Date('2026-01-15'),
    },
    {
      value: 85000,
      status: ContractStatus.PENDING,
      startDate: new Date('2026-02-15'),
      endDate: new Date('2026-08-15'),
      description: 'Professional services consulting contract',
      clientIdx: 1,
      creatorId: sales1.id,
      createdAt: new Date('2026-02-01'),
    },
    {
      value: 250000,
      status: ContractStatus.APPROVED,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2028-01-31'),
      description: 'Enterprise platform implementation',
      clientIdx: 2,
      creatorId: admin.id,
      createdAt: new Date('2026-01-20'),
    },
    {
      value: 45000,
      status: ContractStatus.REJECTED,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-06-01'),
      description: 'Short-term consulting engagement',
      clientIdx: 3,
      creatorId: sales2.id,
      createdAt: new Date('2026-02-05'),
    },
    {
      value: 180000,
      status: ContractStatus.PENDING,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2027-02-28'),
      description: 'Cloud infrastructure migration project',
      clientIdx: 4,
      creatorId: sales1.id,
      createdAt: new Date('2026-02-10'),
    },
    {
      value: 95000,
      status: ContractStatus.APPROVED,
      startDate: new Date('2026-02-15'),
      endDate: new Date('2026-11-15'),
      description: 'Marketing automation platform',
      clientIdx: 5,
      creatorId: admin.id,
      createdAt: new Date('2026-01-25'),
    },
    {
      value: 67000,
      status: ContractStatus.DRAFT,
      startDate: new Date('2026-03-01'),
      endDate: new Date('2026-09-01'),
      description: 'Analytics dashboard development',
      clientIdx: 6,
      creatorId: sales2.id,
      createdAt: new Date('2026-02-11'),
    },
    {
      value: 320000,
      status: ContractStatus.APPROVED,
      startDate: new Date('2026-02-01'),
      endDate: new Date('2028-01-31'),
      description: 'Multi-year maintenance and support',
      clientIdx: 7,
      creatorId: admin.id,
      createdAt: new Date('2026-01-10'),
    },
  ];

  const createdContracts = await Promise.all(
    contractsData.map((c) =>
      prisma.contract.create({
        data: {
          value: c.value,
          status: c.status,
          startDate: c.startDate,
          endDate: c.endDate,
          description: c.description,
          clientId: clients[c.clientIdx].id,
          createdById: c.creatorId,
          createdAt: c.createdAt,
        },
      }),
    ),
  );

  console.log('Contracts created');

  // ── Activities ──
  const activitiesData = [
    {
      action: 'Contract Created',
      description: 'Contract created for NextGen Solutions',
      contractIdx: 4,
      userId: sales1.id,
      createdAt: new Date('2026-02-10T14:30:00Z'),
    },
    {
      action: 'Status Updated',
      description: 'Contract status changed from Draft to Pending',
      contractIdx: 1,
      userId: sales1.id,
      createdAt: new Date('2026-02-09T11:15:00Z'),
    },
    {
      action: 'Contract Approved',
      description: 'Contract approved by admin',
      contractIdx: 5,
      userId: admin.id,
      createdAt: new Date('2026-02-08T16:45:00Z'),
    },
    {
      action: 'Comment Added',
      description: 'Added clarification on payment terms',
      contractIdx: 3,
      userId: sales2.id,
      createdAt: new Date('2026-02-07T09:20:00Z'),
    },
    {
      action: 'Document Uploaded',
      description: 'Uploaded signed agreement document',
      contractIdx: 0,
      userId: sales1.id,
      createdAt: new Date('2026-02-06T13:00:00Z'),
    },
  ];

  await Promise.all(
    activitiesData.map((a) =>
      prisma.contractActivity.create({
        data: {
          action: a.action,
          description: a.description,
          contractId: createdContracts[a.contractIdx].id,
          userId: a.userId,
          createdAt: a.createdAt,
        },
      }),
    ),
  );

  console.log('Activities created');

  // ── Notifications ──
  await prisma.notification.createMany({
    data: [
      { text: 'Contract for NextGen Solutions requires approval', userId: admin.id, read: false },
      {
        text: 'New comment on Enterprise platform implementation contract',
        userId: admin.id,
        read: false,
      },
      { text: 'Contract for BlueSky Ventures approved', userId: admin.id, read: true },
    ],
  });

  console.log('Notifications created');
  console.log('Seed completed successfully!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
