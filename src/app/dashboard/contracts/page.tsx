const items = [
  ['CNT-006', 'Zenith Systems', '$76,000', 'Draft'],
  ['CNT-007', 'Orion Tech', '$132,000', 'Pending'],
  ['CNT-008', 'Helios Studio', '$58,000', 'Approved'],
];

export default function ContractsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Contracts</h1>
        <p className="text-sm text-gray-500">Manage all contract records from one place.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 font-medium">Contract</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Value</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map(([id, client, value, status]) => (
              <tr key={id} className="border-t border-gray-100 text-sm text-gray-700">
                <td className="px-4 py-3 font-medium text-gray-900">{id}</td>
                <td className="px-4 py-3">{client}</td>
                <td className="px-4 py-3">{value}</td>
                <td className="px-4 py-3">{status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
