const TaskCard = ({ task, onEdit, onDelete, onToggleStatus, onDuplicate }) => {
  return (
    <article className="group fade-up rounded-2xl border border-slate-200 bg-white/90 p-4 transition hover:border-teal-200 hover:bg-white">
      <div className="flex items-start gap-3">
        <button
          onClick={() =>
            onToggleStatus(task.id, task.status === "completed" ? "pending" : "completed")
          }
          className={`mt-1 h-6 w-6 rounded-full border-2 transition ${
            task.status === "completed"
              ? "border-emerald-600 bg-emerald-600"
              : "border-slate-300 hover:border-teal-600"
          }`}
          aria-label={task.status === "completed" ? "Mark pending" : "Mark completed"}
        >
          <span className="block text-center text-xs font-bold leading-5 text-white">
            {task.status === "completed" ? "✓" : ""}
          </span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="truncate text-lg font-semibold text-slate-900">{task.title}</h3>
            <span
              className={`badge-glow ${
                task.status === "completed"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {task.status}
            </span>
          </div>

          {task.description ? <p className="mt-1 text-sm text-slate-600">{task.description}</p> : null}

          <div className="mt-3 flex flex-wrap gap-2 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
            <button onClick={() => onEdit(task)} className="btn-secondary px-3 py-1.5 text-xs">
              Edit
            </button>
            <button
              onClick={() => onDuplicate(task)}
              className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
            >
              Duplicate
            </button>
            <button
              onClick={() =>
                onToggleStatus(task.id, task.status === "completed" ? "pending" : "completed")
              }
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition ${
                task.status === "completed"
                  ? "bg-amber-500 hover:bg-amber-600"
                  : "bg-emerald-600 hover:bg-emerald-700"
              }`}
            >
              {task.status === "completed" ? "Undo" : "Complete"}
            </button>
            <button onClick={() => onDelete(task.id)} className="btn-danger px-3 py-1.5 text-xs">
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default TaskCard;
