
import { useState } from "react";
import type { FormEvent } from "react";

import type {
  Task,
  TaskStatus,
  CreateTaskInput,
} from "../types";

interface TaskFormProps {
  task?: Task;
  busy: boolean;
  onSubmit: (input: CreateTaskInput) => Promise<void>;
  onCancel: () => void;
}

export default function TaskForm({
  task,
  busy,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(
    task?.description ?? ""
  );
  const [status, setStatus] = useState<TaskStatus>(
    task?.status ?? "TODO"
  );
  const [error, setError] = useState("");

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy) return;

    setError("");

    if (!title.trim() || title.length > 120) {
      setError("Title must contain 1–120 characters.");
      return;
    }

    if (description.length > 1000) {
      setError("Description must not exceed 1000 characters.");
      return;
    }

    await onSubmit({
      title: title.trim(),
      description,
      status,
    });
  }

  return (
    <form
      className="task-form"
      onSubmit={(event) => void handleSubmit(event)}
    >
      <h2>{task ? "Edit task" : "Create new task"}</h2>

      <fieldset disabled={busy}>
        <div className="form-group">
          <label htmlFor="task-title">Title *</label>

          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter task title"
            maxLength={120}
            required
          />

          <small>{title.length} / 120</small>
        </div>

        <div className="form-group">
          <label htmlFor="task-description">
            Description
          </label>

          <textarea
            id="task-description"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            placeholder="Enter task description"
            rows={4}
            maxLength={1000}
          />

          <small>{description.length} / 1000</small>
        </div>

        <div className="form-group">
          <label htmlFor="task-status">Status</label>

          <select
            id="task-status"
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as TaskStatus)
            }
          >
            <option value="TODO">To do</option>
            <option value="DONE">Completed</option>
          </select>
        </div>

        {error && (
          <p className="error" role="alert">{error}</p>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-button"
          >
            {busy
              ? "Saving..."
              : task
                ? "Save changes"
                : "Create task"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
