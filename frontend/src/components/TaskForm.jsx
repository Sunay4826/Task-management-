import { useEffect, useState } from "react";

const initialState = { title: "", description: "", status: "pending" };

const TaskForm = ({
  onSubmit,
  editingTask,
  onCancel,
  compact = false,
  titleInputRef = null,
  saving = false
}) => {
  const [formData, setFormData] = useState(initialState);
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (editingTask) {
      setFormData({
        title: editingTask.title,
        description: editingTask.description || "",
        status: editingTask.status || "pending"
      });
      return;
    }
    setFormData(initialState);
  }, [editingTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanTitle = formData.title.trim();

    if (!cleanTitle) {
      setLocalError("Task title is required");
      return;
    }

    if (cleanTitle.length < 2) {
      setLocalError("Task title must be at least 2 characters");
      return;
    }

    setLocalError("");
    await onSubmit({ ...formData, title: cleanTitle });
    if (!editingTask) setFormData(initialState);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`section-card fade-up ${compact ? "space-y-2 p-4" : "space-y-3"}`}
    >
      <h2 className="text-base font-bold text-slate-900">{editingTask ? "Edit task" : "Add task"}</h2>
      {!compact && (
        <p className="text-sm text-slate-500">Capture what needs to be done and track progress fast.</p>
      )}

      {localError && <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{localError}</p>}

      <input
        ref={titleInputRef}
        type="text"
        name="title"
        placeholder="Task title"
        value={formData.title}
        onChange={handleChange}
        className="field"
      />
      <textarea
        name="description"
        placeholder="Description"
        value={formData.description}
        onChange={handleChange}
        rows={compact ? 2 : 3}
        className="field resize-none"
      />
      <select name="status" value={formData.status} onChange={handleChange} className="field">
        <option value="pending">Pending</option>
        <option value="completed">Completed</option>
      </select>

      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={saving} className="btn-primary px-3 py-2 text-xs disabled:opacity-70">
          {saving ? "Saving..." : editingTask ? "Update" : "Add"}
        </button>
        {editingTask && (
          <button type="button" onClick={onCancel} className="btn-secondary px-3 py-2 text-xs">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
