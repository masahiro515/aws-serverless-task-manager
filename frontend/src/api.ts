
import type {
  Task,
  TaskListResponse,
  TaskResponse,
  CreateTaskInput,
  UpdateTaskInput,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL.replace(
  /\/+$/,
  ""
);

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number) {
    super(`API request failed (${status})`);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(
  path: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// GET /tasks
export async function listTasks(
  token: string,
  signal?: AbortSignal
): Promise<Task[]> {
  const response = await request<TaskListResponse>(
    "/tasks",
    token,
    { signal }
  );

  return response.tasks;
}

// GET /tasks/{taskId}
export async function getTask(
  token: string,
  taskId: string
): Promise<Task> {
  const response = await request<TaskResponse>(
    `/tasks/${encodeURIComponent(taskId)}`,
    token
  );

  return response.task;
}

// POST /tasks
export async function createTask(
  token: string,
  input: CreateTaskInput
): Promise<Task> {
  const response = await request<TaskResponse>(
    "/tasks",
    token,
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );

  return response.task;
}

// PATCH /tasks/{taskId}
export async function updateTask(
  token: string,
  taskId: string,
  input: UpdateTaskInput
): Promise<Task> {
  const response = await request<TaskResponse>(
    `/tasks/${encodeURIComponent(taskId)}`,
    token,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );

  return response.task;
}

// DELETE /tasks/{taskId}
export async function deleteTask(
  token: string,
  taskId: string
): Promise<void> {
  await request<void>(
    `/tasks/${encodeURIComponent(taskId)}`,
    token,
    {
      method: "DELETE",
    }
  );
}
