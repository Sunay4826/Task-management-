import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api/axios";
import ProfileForm from "../components/ProfileForm";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [error, setError] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [taskSaving, setTaskSaving] = useState(false);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [undoTask, setUndoTask] = useState(null);

  const searchInputRef = useRef(null);
  const taskTitleInputRef = useRef(null);
  const undoTimerRef = useRef(null);

  const fetchTasks = async () => {
    try {
      setError("");
      setTasksLoading(true);
      const { data } = await api.get("/tasks");
      setTasks(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setTasksLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName?.toLowerCase();
      const inField = tag === "input" || tag === "textarea" || tag === "select";
      if (inField || event.metaKey || event.ctrlKey) return;

      if (event.key === "/") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }

      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        taskTitleInputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const scheduleUndoExpiry = () => {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(() => {
      setUndoTask(null);
    }, 6000);
  };

  const handleSubmitTask = async (payload) => {
    try {
      setError("");
      setTaskSaving(true);
      if (editingTask) {
        await api.put(`/tasks/${editingTask.id}`, payload);
        setEditingTask(null);
        setToast("Task updated");
      } else {
        await api.post("/tasks", payload);
        setToast("Task created");
      }
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save task");
    } finally {
      setTaskSaving(false);
    }
  };

  const handleDeleteTask = async (id) => {
    const taskToDelete = tasks.find((task) => task.id === id);
    if (!taskToDelete) return;

    try {
      setError("");
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((task) => task.id !== id));
      setUndoTask(taskToDelete);
      setToast("Task deleted");
      scheduleUndoExpiry();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  const handleUndoDelete = async () => {
    if (!undoTask) return;

    try {
      await api.post("/tasks", {
        title: undoTask.title,
        description: undoTask.description || "",
        status: undoTask.status || "pending"
      });
      setToast("Task restored");
      setUndoTask(null);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to restore task");
    }
  };

  const handleToggleTaskStatus = async (id, status) => {
    try {
      setError("");
      const { data } = await api.put(`/tasks/${id}`, { status });
      setTasks((prev) => prev.map((task) => (task.id === id ? data : task)));
      setToast(status === "completed" ? "Task completed" : "Task moved to pending");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task status");
    }
  };

  const handleDuplicateTask = async (task) => {
    try {
      await api.post("/tasks", {
        title: `${task.title} (copy)`,
        description: task.description || "",
        status: "pending"
      });
      setToast("Task duplicated");
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to duplicate task");
    }
  };

  const handleCompleteVisiblePending = async (visibleTasks) => {
    const pendingTasks = visibleTasks.filter((task) => task.status === "pending");
    if (!pendingTasks.length) {
      setToast("No pending tasks in current view");
      return;
    }

    try {
      setBulkLoading(true);
      await Promise.all(
        pendingTasks.map((task) => api.put(`/tasks/${task.id}`, { status: "completed" }))
      );
      setToast(`${pendingTasks.length} task(s) completed`);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to complete tasks");
    } finally {
      setBulkLoading(false);
    }
  };

  const handleClearVisibleCompleted = async (visibleTasks) => {
    const completedTasks = visibleTasks.filter((task) => task.status === "completed");
    if (!completedTasks.length) {
      setToast("No completed tasks in current view");
      return;
    }

    try {
      setBulkLoading(true);
      await Promise.all(completedTasks.map((task) => api.delete(`/tasks/${task.id}`)));
      setToast(`${completedTasks.length} completed task(s) cleared`);
      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to clear completed tasks");
    } finally {
      setBulkLoading(false);
    }
  };

  const handleProfileUpdate = async (payload) => {
    try {
      setProfileLoading(true);
      setProfileMessage("");
      await updateProfile(payload);
      setProfileMessage("Profile updated successfully");
    } catch (err) {
      setProfileMessage(err.response?.data?.message || "Failed to update profile");
    } finally {
      setProfileLoading(false);
    }
  };

  const visibleTasks = useMemo(() => {
    const normalizedSearch = search.toLowerCase();

    const filtered = tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(normalizedSearch);
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "status") return a.status.localeCompare(b.status);
      return 0;
    });

    return sorted;
  }, [tasks, search, statusFilter, sortBy]);

  const completedCount = tasks.filter((task) => task.status === "completed").length;
  const pendingCount = tasks.length - completedCount;
  const completionRate = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric"
  });

  return (
    <main className="min-h-screen px-3 py-4 md:px-6 md:py-6">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-[300px_1fr]">
        <aside className="glass-card flex h-fit flex-col gap-4 p-4 fade-up lg:sticky lg:top-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Account</p>
              <h2 className="text-xl font-extrabold text-slate-900">{user?.name || "User"}</h2>
            </div>
            <button onClick={logout} className="btn-danger px-3 py-2 text-xs">
              Logout
            </button>
          </div>

          <TaskForm
            onSubmit={handleSubmitTask}
            editingTask={editingTask}
            onCancel={() => setEditingTask(null)}
            compact
            titleInputRef={taskTitleInputRef}
            saving={taskSaving}
          />

          <div className="section-card space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Filters</p>
              <p className="text-[11px] text-slate-400">Press `/` to search</p>
            </div>

            <div className="relative">
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks"
                className="field pr-10"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-700"
                >
                  Clear
                </button>
              )}
            </div>

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="field">
              <option value="newest">Sort: Newest first</option>
              <option value="oldest">Sort: Oldest first</option>
              <option value="title">Sort: Title (A-Z)</option>
              <option value="status">Sort: Status</option>
            </select>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setStatusFilter("all")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  statusFilter === "all" ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                All ({tasks.length})
              </button>
              <button
                onClick={() => setStatusFilter("pending")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  statusFilter === "pending"
                    ? "bg-amber-500 text-white"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                Pending ({pendingCount})
              </button>
              <button
                onClick={() => setStatusFilter("completed")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  statusFilter === "completed"
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-100 text-emerald-700"
                }`}
              >
                Completed ({completedCount})
              </button>
            </div>
          </div>

          <div className="section-card space-y-3">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>Progress</span>
              <span className="font-semibold text-slate-900">{completionRate}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="badge-glow bg-slate-100 text-slate-700">Total {tasks.length}</span>
              <span className="badge-glow bg-amber-100 text-amber-700">Pending {pendingCount}</span>
              <span className="badge-glow bg-emerald-100 text-emerald-700">Done {completedCount}</span>
            </div>
          </div>

          <ProfileForm user={user} onUpdate={handleProfileUpdate} loading={profileLoading} compact />
        </aside>

        <section className="glass-card p-5 fade-up md:p-7">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{today}</p>
              <h1 className="text-4xl font-extrabold text-slate-900">Today</h1>
              <p className="mt-1 text-sm text-slate-500">Press `N` to focus quick add.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleCompleteVisiblePending(visibleTasks)}
                disabled={bulkLoading}
                className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-70"
              >
                Complete visible pending
              </button>
              <button
                onClick={() => handleClearVisibleCompleted(visibleTasks)}
                disabled={bulkLoading}
                className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-900 disabled:opacity-70"
              >
                Clear visible completed
              </button>
            </div>
          </div>

          {error && <p className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          {profileMessage && (
            <p className="mb-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-700">{profileMessage}</p>
          )}
          {toast && <p className="mb-4 rounded-xl bg-slate-100 p-3 text-sm text-slate-700">{toast}</p>}

          {undoTask && (
            <div className="mb-4 flex items-center justify-between rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              <p>
                Deleted <span className="font-semibold">{undoTask.title}</span>
              </p>
              <button onClick={handleUndoDelete} className="rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-white hover:bg-amber-600">
                Undo
              </button>
            </div>
          )}

          <div className="space-y-2">
            {tasksLoading ? (
              <div className="section-card p-8 text-center text-slate-500 fade-up">Loading tasks...</div>
            ) : visibleTasks.length > 0 ? (
              visibleTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={setEditingTask}
                  onDelete={handleDeleteTask}
                  onToggleStatus={handleToggleTaskStatus}
                  onDuplicate={handleDuplicateTask}
                />
              ))
            ) : (
              <div className="section-card p-8 text-center text-slate-500 fade-up">
                No tasks found for current filters.
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Dashboard;
