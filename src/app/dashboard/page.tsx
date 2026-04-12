import { FileCheck2, FileClock, FileWarning, TrendingUp } from 'lucide-react';

const statCards = [
  {
    label: 'Total Revenue',
    value: '$1,167,000',
    note: '+4.8% from last month',
    icon: TrendingUp,
    tone: 'text-indigo-600',
    bg: 'bg-indigo-50',
  },
  {
    label: 'Active Contracts',
    value: '4',
    note: 'Currently in progress',
    icon: FileCheck2,
    tone: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  {
    label: 'Pending Approvals',
    value: '2',
    note: 'Awaiting review',
    icon: FileClock,
    tone: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  {
    label: 'Monthly Revenue',
    value: '$289,000',
    note: 'February 2026',
    icon: TrendingUp,
    tone: 'text-sky-600',
    bg: 'bg-sky-50',
  },
];

const contracts = [
  ['CNT-001', 'Acme Corporation', '$125,000', 'Approved', 'Jan 15, 2026'],
  ['CNT-002', 'TechStart Inc.', '$85,000', 'Pending', 'Feb 1, 2026'],
  ['CNT-003', 'Global Dynamics', '$250,000', 'Approved', 'Jan 20, 2026'],
  ['CNT-004', 'Innova Labs', '$45,000', 'Rejected', 'Feb 5, 2026'],
  ['CNT-005', 'NextGen Solutions', '$180,000', 'Pending', 'Feb 10, 2026'],
];

function StatusBadge({ status }: { status: string }) {
  const style =
    status === 'Approved'
      ? 'bg-emerald-50 text-emerald-700'
      : status === 'Pending'
        ? 'bg-amber-50 text-amber-700'
        : 'bg-rose-50 text-rose-700';
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${style}`}>{status}</span>;
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">Thursday, February 15, 2026</p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-semibold text-gray-900 mt-1">{card.value}</p>
                </div>
                <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${card.tone}`} />
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-3">{card.note}</p>
            </article>
          );
        })}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <article className="xl:col-span-2 bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Revenue Overview</h2>
          <div className="h-56 rounded-lg bg-linear-to-b from-indigo-50/30 to-white border border-gray-100 p-4">
            <div className="relative h-full">
              <div className="absolute inset-0 grid grid-cols-7 gap-0 text-xs text-gray-400">
                {['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'].map((m) => (
                  <div key={m} className="border-r border-gray-100 last:border-r-0 flex items-end justify-center pb-1">
                    {m}
                  </div>
                ))}
              </div>
              <svg viewBox="0 0 700 220" className="absolute inset-0 w-full h-full">
                <polyline
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="3"
                  points="20,170 130,150 240,145 350,125 460,95 570,55 680,65"
                />
                {[20, 130, 240, 350, 460, 570, 680].map((x, i) => (
                  <circle key={x} cx={x} cy={[170, 150, 145, 125, 95, 55, 65][i]} r="4" fill="#4f46e5" />
                ))}
              </svg>
            </div>
          </div>
        </article>

        <article className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Contract Status</h2>
          <div className="h-56 flex flex-col items-center justify-center gap-4">
            <div className="w-36 h-36 rounded-full bg-[conic-gradient(#10b981_0_50%,#f59e0b_50%_75%,#ef4444_75%_88%,#60a5fa_88%_100%)]" />
            <div className="w-full space-y-2 text-xs">
              <div className="flex items-center justify-between text-gray-600">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Approved
                </span>
                <span>4</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  Pending
                </span>
                <span>2</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  Rejected
                </span>
                <span>1</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-sky-500" />
                  Draft
                </span>
                <span>1</span>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-900">Recent Contracts</h2>
          <button type="button" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">
            View all
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="bg-gray-50">
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wide">
                <th className="px-4 py-3 font-medium">Contract ID</th>
                <th className="px-4 py-3 font-medium">Client</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map(([id, client, value, status, created]) => (
                <tr key={id} className="border-t border-gray-100 text-sm text-gray-700">
                  <td className="px-4 py-3 font-medium text-gray-900">{id}</td>
                  <td className="px-4 py-3">{client}</td>
                  <td className="px-4 py-3">{value}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={status} />
                  </td>
                  <td className="px-4 py-3">{created}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="text-xs text-gray-400">Prototype dashboard design view.</div>
    </div>
  );
}
