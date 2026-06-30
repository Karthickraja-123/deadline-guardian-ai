import { useState, useEffect } from "react";
import { db } from "../firebase/firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";

import {
  analyzeTaskRisk,
  getDailyAdvice,
} from "../services/gemini";

function Tasks() {
  const [task, setTask] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState("Medium");

  const [tasks, setTasks] = useState([]);

  const [aiResult, setAiResult] = useState("");

  const [rescuePlan, setRescuePlan] = useState("");
  const [guardianScore, setGuardianScore] = useState(100);
  const [listening, setListening] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [dailyAdvice, setDailyAdvice] = useState("");
  

  // ===========================
  // Fetch Tasks
  // ===========================

  const fetchTasks = async () => {
    try {
      const snapshot = await getDocs(collection(db, "tasks"));

      const taskList = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));
    setTasks(taskList);
checkNotifications(taskList);

// Guardian Score Calculation
let score = 100;

taskList.forEach((task) => {
  if (task.priority === "High") {
    score -= 5;
  } else if (task.priority === "Medium") {
    score -= 2;
  }
});

if (score < 0) {
  score = 0;
}

setGuardianScore(score);
    } catch (error) {
      console.error(error);
    }
  };
  const checkNotifications = (taskList) => {
  const today = new Date().toISOString().split("T")[0];

  const alerts = taskList.filter((task) => {
    return task.deadline <= today;
  });

  setNotifications(alerts);
};

  useEffect(() => {
    fetchTasks();
  }, []);

  // ===========================
  // Add Task
  // ===========================

  const addTask = async () => {
    if (!task || !deadline) {
      alert("Please fill all fields");
      return;
    }

    try {
      await addDoc(collection(db, "tasks"), {
        task,
        deadline,
        priority,
        createdAt: new Date(),
      });

      alert("✅ Task Added Successfully");

      setTask("");
      setDeadline("");
      setPriority("Medium");

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // ===========================
  // Delete Task
  // ===========================

  const deleteTask = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", id));

      alert("🗑 Task Deleted Successfully");

      fetchTasks();
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  // ===========================
  // Gemini AI Risk Analysis
  // ===========================

  const analyzeRisk = async (taskName, taskDeadline, taskPriority) => {
  try {
    const result = await analyzeTaskRisk(
      taskName,
      taskDeadline,
      taskPriority
    );

    setAiResult(result);

  } catch (error) {
    console.error(error);
    alert("AI Analysis Failed");
  }
};

  // ===========================
  // SOS Rescue Mode
  // ===========================

  const rescueMode = async (taskName, taskDeadline, taskPriority) => {
  try {
    const result = await analyzeTaskRisk(
      taskName,
      taskDeadline,
      taskPriority +
        "\n\nCreate a detailed emergency rescue schedule including:\n" +
        "1. Today's Plan\n" +
        "2. Tomorrow's Plan\n" +
        "3. Productivity Tips\n" +
        "4. Estimated Completion Time\n" +
        "5. Motivation Message"
    );

    setRescuePlan(result);

  } catch (error) {
    console.error(error);
    alert("SOS Mode Failed");
  }
};
const generateAdvice = async () => {
  if (tasks.length === 0) {
    alert("No tasks available.");
    return;
  }

  try {
    const taskText = tasks
      .map(
        (t) =>
          `Task: ${t.task}, Deadline: ${t.deadline}, Priority: ${t.priority}`
      )
      .join("\n");

    const advice = await getDailyAdvice(taskText);

    setDailyAdvice(advice);

  } catch (error) {
    console.error(error);
    alert("Failed to generate AI advice.");
  }
};
const startVoiceInput = () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Speech Recognition is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();

  recognition.lang = "en-US";
  recognition.interimResults = false;

  setListening(true);

  recognition.start();

  recognition.onresult = (event) => {
    const speech = event.results[0][0].transcript;

    setTask(speech);

    setListening(false);
  };

  recognition.onerror = () => {
    setListening(false);
    alert("Voice recognition failed.");
  };

  recognition.onend = () => {
    setListening(false);
  };
};

  return (
    <div
  className={
    darkMode
      ? "min-h-screen bg-slate-950 text-white p-8"
      : "min-h-screen bg-gray-100 text-black p-8"
  }
>
<div className="flex justify-end mb-6">
  <button
    onClick={() => setDarkMode(!darkMode)}
    className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg font-bold"
  >
    {darkMode ? "☀ Light Mode" : "🌙 Dark Mode"}
  </button>
</div>
{notifications.length > 0 && (
  <div className="bg-red-700 p-5 rounded-xl mb-6 shadow-lg">
    <h2 className="text-2xl font-bold mb-3">
      🔔 Due Task Alerts
    </h2>

    {notifications.map((task) => (
      <div
        key={task.id}
        className="bg-red-800 p-3 rounded-lg mb-2"
      >
        <strong>{task.task}</strong>
        <br />
        📅 Deadline: {task.deadline}
      </div>
    ))}
  </div>
)}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 mb-8 shadow-lg">

  <h2 className="text-2xl font-bold">
    🛡 Guardian Score
  </h2>

  <p className="text-6xl font-bold mt-2">
    {guardianScore}
  </p>

  <p className="text-lg mt-2">
    {guardianScore >= 90
      ? "🔥 Excellent Productivity"
      : guardianScore >= 70
      ? "⚡ Good Progress"
      : "⚠️ Needs Improvement"}
  </p>

</div>

<h1 className="text-5xl font-bold text-blue-400 mb-10">
  🛡 Deadline Guardian AI
</h1>

      <div className="bg-slate-900 rounded-xl p-8 max-w-xl">

        <h2 className="text-3xl font-bold mb-6">
          📋 Add New Task
        </h2>
                <input
          type="text"
          placeholder="Task Name"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 mb-4"
        />

        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 mb-4"
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="w-full p-3 rounded-lg bg-slate-800 border border-slate-700 mb-4"
        >
          <option value="High">🔥 High</option>
          <option value="Medium">⚡ Medium</option>
          <option value="Low">🟢 Low</option>
        </select>

        <button
          onClick={addTask}
          className="w-full bg-blue-600 hover:bg-blue-700 p-3 rounded-lg font-bold mb-3"
        >
          ➕ Add Task
        </button>

        <button
          onClick={analyzeRisk}
          className="w-full bg-green-600 hover:bg-green-700 p-3 rounded-lg font-bold mb-3"
        >
          🤖 Analyze Risk with AI
        </button>
        <button
  onClick={startVoiceInput}
  className="w-full mt-3 bg-purple-600 hover:bg-purple-700 p-3 rounded-lg font-bold"
>
  {listening ? "🎤 Listening..." : "🎤 Speak Task"}
</button>

        <button
          onClick={rescueMode}
          className="w-full bg-red-600 hover:bg-red-700 p-3 rounded-lg font-bold"
        >
          🚨 SOS Rescue Mode
        </button>

      </div>

      {/* AI Analysis */}

      {aiResult && (
        <div className="mt-8 bg-slate-800 rounded-xl p-6">

          <h2 className="text-2xl font-bold text-green-400 mb-4">
            🤖 AI Risk Analysis
          </h2>

          <pre className="whitespace-pre-wrap text-gray-200">
            {aiResult}
          </pre>

        </div>
      )}

      {/* SOS Rescue */}

      {rescuePlan && (
        <div className="mt-8 bg-red-900 rounded-xl p-6">

          <h2 className="text-2xl font-bold mb-4">
            🚨 SOS Rescue Plan
          </h2>

          <pre className="whitespace-pre-wrap text-white">
            {rescuePlan}
          </pre>

        </div>
      )}
      {/* 🤖 AI Daily Recommendation */}

<div className="mt-8 bg-blue-900 rounded-xl p-6">

  <h2 className="text-2xl font-bold mb-4">
    🤖 AI Daily Recommendation
  </h2>

  <button
    onClick={generateAdvice}
    className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-lg font-bold mb-4"
  >
    🚀 Generate AI Plan
  </button>

  {dailyAdvice && (
    <pre className="whitespace-pre-wrap text-white">
      {dailyAdvice}
    </pre>
  )}

</div>

      {/* Task List */}

      <div className="mt-12">

        <h2 className="text-4xl font-bold mb-8">
          📋 My Tasks
        </h2>

        {tasks.length === 0 ? (

          <p className="text-gray-400">
            No Tasks Available
          </p>

        ) : (
          tasks.map((item) => (
                        <div
              key={item.id}
              className="bg-slate-800 rounded-xl p-6 mb-6 shadow-lg"
            >
              <h3 className="text-2xl font-bold text-white">
                {item.task}
              </h3>

              <p className="mt-3 text-gray-300">
                📅 Deadline : {item.deadline}
              </p>

              <p className="mt-2 text-gray-300">
                🔥 Priority : {item.priority}
              </p>

              <div className="mt-5 flex gap-3 flex-wrap">

                <button
                  onClick={() => deleteTask(item.id)}
                  className="bg-red-600 hover:bg-red-700 px-5 py-2 rounded-lg font-semibold"
                >
                  🗑 Delete
                </button>

                <button
  onClick={() =>
    analyzeRisk(
      item.task,
      item.deadline,
      item.priority
    )
  }
  className="bg-green-600 hover:bg-green-700 px-5 py-2 rounded-lg font-semibold"
>
  🤖 Analyze
</button>

                <button
  onClick={() =>
    rescueMode(
      item.task,
      item.deadline,
      item.priority
    )
  }
  className="bg-orange-600 hover:bg-orange-700 px-5 py-2 rounded-lg font-semibold"
>
  🚨 SOS
</button>

              </div>

            </div>
          ))
        )}

      </div>

    </div>
  );
}

export default Tasks;