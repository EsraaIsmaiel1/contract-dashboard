export default function SettingsPage() {
  return (
    <section className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">Update profile, alerts, and workspace preferences.</p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4 max-w-2xl">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">Profile</h2>
          <p className="text-xs text-gray-500">Sarah Johnson - sarah@company.com</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="text-sm text-gray-600">
            Full name
            <input
              type="text"
              defaultValue="Sarah Johnson"
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </label>
          <label className="text-sm text-gray-600">
            Email
            <input
              type="email"
              defaultValue="sarah@company.com"
              className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </label>
        </div>
        <button
          type="button"
          className="inline-flex px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm hover:bg-indigo-700 transition-colors"
        >
          Save changes
        </button>
      </div>
    </section>
  );
}
