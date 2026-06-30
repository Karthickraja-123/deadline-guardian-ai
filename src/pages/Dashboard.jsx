function Dashboard() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-8">

      <h1 className="text-4xl font-bold text-blue-400">
        🛡 Deadline Guardian AI
      </h1>

      <p className="text-slate-400 mt-2">
        Welcome Back!
      </p>

      <div className="grid grid-cols-4 gap-6 mt-10">

        <div className="bg-slate-800 p-6 rounded-xl">
          <h2>🛡 Guardian Score</h2>
          <p className="text-4xl mt-3">95</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl">
          <h2>⚠ Risk Tasks</h2>
          <p className="text-4xl mt-3">2</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl">
          <h2>📅 Today's Tasks</h2>
          <p className="text-4xl mt-3">6</p>
        </div>

        <div className="bg-slate-800 p-6 rounded-xl">
          <h2>🔥 Productivity</h2>
          <p className="text-4xl mt-3">82%</p>
        </div>

      </div>

      <div className="mt-10">

        <button className="bg-red-600 hover:bg-red-700 px-8 py-4 rounded-xl text-xl">

          🚨 SOS Rescue Mode

        </button>

      </div>

    </div>
  );
}

export default Dashboard;