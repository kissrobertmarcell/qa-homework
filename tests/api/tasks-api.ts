import type {
  APIRequestContext,
  APIResponse,
} from '@playwright/test';

export type Task = {
  id: string | number;
  title: string;
  completed: boolean;
};

export type TaskPayload = Partial<Task>;

type ApiResult<T> = {
  response: APIResponse;
  body: T;
};

export class TasksApi {
  private readonly baseUrl: string;

  constructor(
    private readonly request: APIRequestContext,
    baseUrl: string,
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, '');
  }

  private url(id?: string | number): string {
    return id === undefined
      ? `${this.baseUrl}/tasks`
      : `${this.baseUrl}/tasks/${id}`;
  }

  async createTask(data: TaskPayload = { title: 'Default task', completed: false }): Promise<ApiResult<Task | Record<string, unknown>>> {
    const response = await this.request.post(this.url(), {
      data,
    });

    const body = await response.json().catch(() => ({} as Record<string, unknown>));

    return { response, body: body as Task | Record<string, unknown> };
  }

  async getTask(id: string | number): Promise<ApiResult<Task | Record<string, unknown>>> {
    const response = await this.request.get(this.url(id));
    const body = await response.json().catch(() => ({} as Record<string, unknown>));

    return { response, body: body as Task | Record<string, unknown> };
  }

  async updateTask(
    id: string | number,
    data: TaskPayload,
  ): Promise<ApiResult<Task | Record<string, unknown>>> {
    const response = await this.request.put(this.url(id), {
      data,
    });

    const body = await response.json().catch(() => ({} as Record<string, unknown>));

    return { response, body: body as Task | Record<string, unknown> };
  }

  async deleteTask(id: string | number): Promise<APIResponse> {
    return this.request.delete(this.url(id));
  }

  async cleanupTask(id: string | number | undefined): Promise<void> {
    if (id === undefined) {
      return;
    }

    await this.request.delete(this.url(id)).catch(() => undefined);
  }
}