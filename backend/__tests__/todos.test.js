const express = require("express");
const request = require("supertest");

jest.mock("../models/todo", () => {
  const MockTodo = jest.fn();
  MockTodo.find = jest.fn();
  MockTodo.findOne = jest.fn();
  MockTodo.deleteOne = jest.fn();
  return MockTodo;
});

const Todo = require("../models/todo");
const routes = require("../routes");

function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/api", routes);
  return app;
}

describe("Todos API (/api/todos)", () => {
  let app;
  let consoleLogSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    app = createTestApp();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  test("GET /api/todos returns incomplete todos", async () => {
    const mockTodos = [
      {
        _id: "507f1f77bcf86cd799439011",
        title: "Write tests",
        description: "Add unit tests for backend routes",
        is_complete: false,
        due_date: "2026-12-30T00:00:00.000Z",
      },
    ];
    Todo.find.mockResolvedValue(mockTodos);

    const res = await request(app).get("/api/todos");

    expect(res.status).toBe(200);
    expect(Todo.find).toHaveBeenCalledWith({ is_complete: false });
    expect(res.body).toEqual(mockTodos);
  });

  test("GET /api/todos/:id returns a single todo by id", async () => {
    const mockTodo = {
      _id: "507f1f77bcf86cd799439011",
      title: "Read docs",
      description: "Review API documentation",
      is_complete: false,
    };
    Todo.findOne.mockResolvedValue(mockTodo);

    const res = await request(app).get("/api/todos/507f1f77bcf86cd799439011");

    expect(res.status).toBe(200);
    expect(Todo.findOne).toHaveBeenCalledWith({
      _id: "507f1f77bcf86cd799439011",
    });
    expect(res.body).toEqual(mockTodo);
  });

  test("POST /api/todos creates a new todo with provided fields", async () => {
    const payload = {
      title: "Deploy app",
      description: "Run CI/CD pipeline",
      is_complete: false,
      due_date: "2026-12-31T00:00:00.000Z",
    };

    Todo.mockImplementation(function MockTodo(data) {
      Object.assign(this, data);
      this.save = jest.fn().mockResolvedValue(this);
    });

    const res = await request(app).post("/api/todos").send(payload);

    expect(res.status).toBe(200);
    expect(Todo).toHaveBeenCalledWith(payload);
    expect(res.body).toMatchObject(payload);
  });

  test("POST /api/todos defaults is_complete to false and sets due_date when omitted", async () => {
    Todo.mockImplementation(function MockTodo(data) {
      Object.assign(this, data);
      this.save = jest.fn().mockResolvedValue(this);
    });

    const res = await request(app).post("/api/todos").send({
      title: "Minimal todo",
      description: "No optional fields",
    });

    expect(res.status).toBe(200);
    expect(Todo).toHaveBeenCalledTimes(1);
    const constructedArg = Todo.mock.calls[0][0];
    expect(constructedArg.title).toBe("Minimal todo");
    expect(constructedArg.description).toBe("No optional fields");
    expect(constructedArg.is_complete).toBe(false);
    expect(constructedArg.due_date).toBeInstanceOf(Date);
  });

  test("PATCH /api/todos/:id updates fields and saves the todo", async () => {
    const existingTodo = {
      _id: "507f1f77bcf86cd799439011",
      title: "Old title",
      description: "Old desc",
      is_complete: false,
      due_date: "2026-12-25T00:00:00.000Z",
      save: jest.fn().mockResolvedValue(true),
    };
    Todo.findOne.mockResolvedValue(existingTodo);

    const res = await request(app)
      .patch("/api/todos/507f1f77bcf86cd799439011")
      .send({ title: "New title", is_complete: true });

    expect(res.status).toBe(200);
    expect(Todo.findOne).toHaveBeenCalledWith({
      _id: "507f1f77bcf86cd799439011",
    });
    expect(existingTodo.title).toBe("New title");
    expect(existingTodo.is_complete).toBe(true);
    expect(existingTodo.description).toBe("Old desc");
    expect(existingTodo.save).toHaveBeenCalledTimes(1);
    expect(res.body).toMatchObject({
      _id: "507f1f77bcf86cd799439011",
      title: "New title",
      description: "Old desc",
      is_complete: true,
    });
  });

  test("PATCH /api/todos/:id returns 404 when todo does not exist", async () => {
    Todo.findOne.mockResolvedValue(null);

    const res = await request(app)
      .patch("/api/todos/nonexistent-id")
      .send({ title: "Updated" });

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Todo does not exist!" });
  });

  test("DELETE /api/todos/:id deletes todo and returns 204", async () => {
    Todo.deleteOne.mockResolvedValue({ deletedCount: 1 });

    const res = await request(app).delete("/api/todos/507f1f77bcf86cd799439011");

    expect(res.status).toBe(204);
    expect(Todo.deleteOne).toHaveBeenCalledWith({
      _id: "507f1f77bcf86cd799439011",
    });
  });

  test("DELETE /api/todos/:id returns 404 when deletion fails", async () => {
    Todo.deleteOne.mockRejectedValue(new Error("CastError"));

    const res = await request(app).delete("/api/todos/invalid-id");

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Todo does not exist!" });
  });
});
