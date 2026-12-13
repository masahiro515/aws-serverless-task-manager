
import { useEffect, useRef, useState } from "react";

import {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  ApiError,
} from "../api";

import type {
  Task,
  CreateTaskInput,
} from "../types";

import TaskForm from "./TaskForm";

type TaskListState =
  | { status: "loading" }
  | { status: "success"; tasks: Task[] }
  | { status: "error"; message: string };

type EditorState =
  | { mode: "create" }
  | { mode: "edit"; task: Task }
  | null;

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return "Invalid input. Please check your values.";
      case 401:
        return "Session expired. Please sign in again.";
      case 403:
        return "You do not have permission.";
      case 404:
        return "Task not found. Please refresh.";
      case 409:
        return "A conflict occurred. Please refresh.";
      case 429:
        return "Too many requests. Please try again later.";
      default:
        return `Request failed (HTTP ${error.status}).`;
    }
  }

  return "Unable to connect to the API.";
}

export default function TaskList({
  token,
}: {
  token: string;
}) {
  const [state, setState] = useState<TaskListState>({
    status: "loading",
  });

  const [revision, setRevision] = useState(0);
  const [editor, setEditor] = useState<EditorState>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState("");

  const actionLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTasks() {
      try {
        const tasks = await listTasks(
          token,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setState({
            status: "success",
            tasks,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setState({
            status: "error",
            message: errorMessage(error),
          });
        }
      }
    }

    void loadTasks();

    return () => controller.abort();
  }, [token, revision]);

  function refreshTasks() {
    setState({ status: "loading" });
    setRevision((value) => value + 1);
  }

  async function runAction(
    action: () => Promise<void>
  ) {
    if (actionLock.current) return;

    actionLock.current = true;
    setBusy(true);
    setActionError("");
    setNotice("");

    try {
      await action();
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  function openCreate() {
    setActionError("");
    setNotice("");
    setEditor({ mode: "create" });
  }

  async function openEdit(taskId: string) {
    await runAction(async () => {
      const task = await getTask(token, taskId);

      setEditor({
        mode: "edit",
        task,
      });
    });
  }

  async function saveTask(input: CreateTaskInput) {
    if (!editor) return;

    await runAction(async () => {
      if (editor.mode === "create") {
        await createTask(token, input);
        setNotice("Task created successfully.");
      } else {
        await updateTask(
          token,
          editor.task.taskId,
          input
        );

        setNotice("Task updated successfully.");
      }

      setEditor(null);
      refreshTasks();
    });
  }

  async function toggleStatus(task: Task) {
    await runAction(async () => {
      await updateTask(token, task.taskId, {
        status: task.status === "DONE" ? "TODO" : "DONE",
      });

      setNotice("Task status updated.");
      refreshTasks();
    });
  }

  async function removeTask(task: Task) {
    if (actionLock.current) return;

    const confirmed = window.confirm(
      `Delete "${task.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    await runAction(async () => {
      await deleteTask(token, task.taskId);

      setNotice("Task deleted successfully.");
      refreshTasks();
    });
  }

  const tasks =
    state.status === "success" ? state.tasks : [];

  const completed = tasks.filter(
    (task) => task.status === "DONE"
  ).length;

  const todo = tasks.length - completed;

  const actionsDisabled =
    busy || editor !== null || state.status !== "success";

  return (
    <main className="workspace">
      <h1>My workspace</h1>

      <p className="muted">
        Manage your tasks and stay productive.
      </p>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total tasks</span>
          <strong>
            {state.status === "success" ? tasks.length : "—"}
          </strong>
        </div>

        <div className="stat-card">
          <span>To do</span>
          <strong className="todo">
            {state.status === "success" ? todo : "—"}
          </strong>
        </div>

        <div className="stat-card">
          <span>Completed</span>
          <strong className="done">
            {state.status === "success" ? completed : "—"}
          </strong>
        </div>
      </div>

      {actionError && (
        <p className="error" role="alert">
          {actionError}
        </p>
      )}

      {notice && (
        <p className="success-message" role="status">
          {notice}
        </p>
      )}

      {editor && (
        <TaskForm
          key={
            editor.mode === "edit"
              ? editor.task.taskId
              : "new-task"
          }
          task={
            editor.mode === "edit"
              ? editor.task
              : undefined
          }
          busy={busy}
          onSubmit={saveTask}
          onCancel={() => {
            setEditor(null);
            setActionError("");
          }}
        />
      )}

      <section className="task-panel">
        <div className="section-header">
          <h2>My tasks</h2>

          <div className="toolbar">
            <button
              className="secondary-button"
              onClick={() => {
                setActionError("");
                setNotice("");
                refreshTasks();
              }}
              disabled={
                busy ||
                editor !== null ||
                state.status === "loading"
              }
            >
              Refresh
            </button>

            <button
              className="primary-button"
              onClick={openCreate}
              disabled={actionsDisabled}
            >
              + New task
            </button>
          </div>
        </div>

        {state.status === "loading" && (
          <p className="muted">Loading tasks...</p>
        )}

        {state.status === "error" && (
          <p className="error" role="alert">
            {state.message}
          </p>
        )}

        {state.status === "success" &&
          tasks.length === 0 && (
            <div className="empty-state">
              <h3>No tasks yet</h3>
              <p>Create your first task to get started.</p>
            </div>
          )}

        {state.status === "success" &&
          tasks.map((task) => (
            <article
              className="task-row"
              key={task.taskId}
            >
              <input
                className="task-checkbox"
                type="checkbox"
                checked={task.status === "DONE"}
                disabled={actionsDisabled}
                aria-label={`Mark ${task.title} as ${
                  task.status === "DONE"
                    ? "to do"
                    : "completed"
                }`}
                onChange={() => void toggleStatus(task)}
              />

              <div className="task-content">
                <h3
                  className={
                    task.status === "DONE"
                      ? "completed-title"
                      : ""
                  }
                >
                  {task.title}
                </h3>

                <p>{task.description}</p>
              </div>

              <div className="task-actions">
                <span
                  className={`status ${task.status.toLowerCase()}`}
                >
                  {task.status === "DONE"
                    ? "Completed"
                    : "To do"}
                </span>

                <button
                  className="secondary-button"
                  disabled={actionsDisabled}
                  onClick={() =>
                    void openEdit(task.taskId)
                  }
                >
                  Edit
                </button>

                <button
                  className="danger-button"
                  disabled={actionsDisabled}
                  onClick={() => void removeTask(task)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
      </section>
    </main>
  );
}
