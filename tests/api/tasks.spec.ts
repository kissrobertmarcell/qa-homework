import { expect, test } from '@playwright/test';
import { TasksApi, type Task } from './tasks-api';

const apiBaseUrl = requiredEnv('API_BASE_URL');

function requiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

test.describe('Tasks API', () => {
  let tasksApi: TasksApi;

  test.beforeEach(async ({ request }) => {
    tasksApi = new TasksApi(request, apiBaseUrl);
  });

  test('POST /tasks creates a new task', async () => {
    let taskId: string | number | undefined;

    try {
      const { response, body } = await tasksApi.createTask({
        title: 'Write API tests',
        completed: false,
      });

      taskId = (body as Task).id;

      expect(response.status()).toBe(201);
      expect(body).toMatchObject({
        title: 'Write API tests',
        completed: false,
      });
      expect((body as Task).id).toBeTruthy();
    } finally {
      await tasksApi.cleanupTask(taskId);
    }
  });

  test('POST /tasks rejects invalid payload', async () => {
    const { response, body } = await tasksApi.createTask({
      completed: false,
    });

    expect(response.status()).toBe(400);
    expect(body).toBeTruthy();
  });

  test('GET /tasks/{id} retrieves a task by ID', async () => {
    let taskId: string | number | undefined;

    try {
      const { response: createResponse, body: createdTask } =
        await tasksApi.createTask({
          title: 'Retrieve task by ID',
          completed: false,
        });

      taskId = (createdTask as Task).id;

      expect(createResponse.status()).toBe(201);

      const { response, body } = await tasksApi.getTask(taskId);

      expect(response.status()).toBe(200);
      expect(body).toMatchObject({
        id: taskId,
        title: 'Retrieve task by ID',
        completed: false,
      });
    } finally {
      await tasksApi.cleanupTask(taskId);
    }
  });

  test('GET /tasks/{id} returns 404 for a missing task', async () => {
    const { response, body } = await tasksApi.getTask(999999);

    expect(response.status()).toBe(404);
    expect(body).toBeTruthy();
  });

  test('PUT /tasks/{id} updates a task by ID', async () => {
    let taskId: string | number | undefined;

    try {
      const { response: createResponse, body: createdTask } =
        await tasksApi.createTask({
          title: 'Update task by ID',
          completed: false,
        });

      taskId = (createdTask as Task).id;

      expect(createResponse.status()).toBe(201);

      const { response, body } = await tasksApi.updateTask(taskId, {
        title: 'Updated task title',
        completed: true,
      });

      expect(response.status()).toBe(200);
      expect(body).toMatchObject({
        id: taskId,
        title: 'Updated task title',
        completed: true,
      });
    } finally {
      await tasksApi.cleanupTask(taskId);
    }
  });

  test('PUT /tasks/{id} returns 404 for a missing task', async () => {
    const { response, body } = await tasksApi.updateTask(999999, {
      title: 'Updated task title',
      completed: true,
    });

    expect(response.status()).toBe(404);
    expect(body).toBeTruthy();
  });

  test('DELETE /tasks/{id} deletes a task by ID', async () => {
    const { response: createResponse, body: createdTask } =
      await tasksApi.createTask({
        title: 'Delete task by ID',
        completed: false,
      });

    const taskId = (createdTask as Task).id;

    expect(createResponse.status()).toBe(201);

    const deleteResponse = await tasksApi.deleteTask(taskId);

    expect(deleteResponse.status()).toBe(204);

    const { response } = await tasksApi.getTask(taskId);

    expect(response.status()).toBe(404);
  });

  test('DELETE /tasks/{id} returns 404 for a missing task', async () => {
    const response = await tasksApi.deleteTask(999999);

    expect(response.status()).toBe(404);
  });
});