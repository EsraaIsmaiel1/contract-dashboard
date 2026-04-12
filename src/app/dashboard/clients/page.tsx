const clients = [
  ['Acme Corporation', 'Enterprise', '4 contracts'],
  ['Global Dynamics', 'Enterprise', '2 contracts'],
  ['Innova Labs', 'Startup', '1 contract'],
];

export default function ClientsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Clients</h1>
        <p className="text-sm text-gray-500">Track client accounts and related contracts.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {clients.map(([name, tier, count]) => (
          <article key={name} className="bg-white border border-gray-200 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-900">{name}</h2>
            <p className="text-xs text-gray-500 mt-1">{tier}</p>
            <p className="text-sm text-gray-700 mt-4">{count}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
