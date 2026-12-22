import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Home from "./home";

jest.mock("axios");

describe("Home", () => {
  let consoleLogSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
  });

  test("fetches and renders todos on mount", async () => {
    axios.get.mockResolvedValueOnce({
      data: [
        {
          _id: "1",
          title: "First Todo",
          description: "First description",
          is_complete: false,
          due_date: "2026-12-30",
        },
        {
          _id: "2",
          title: "Second Todo",
          description: "Second description",
          is_complete: false,
          due_date: "2026-12-31",
        },
      ],
    });

    render(<Home />);

    expect(await screen.findByText("First Todo")).toBeInTheDocument();
    expect(screen.getByText("First description")).toBeInTheDocument();
    expect(screen.getByText("Due: 2026-12-30")).toBeInTheDocument();
    expect(screen.getByText("Second Todo")).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith(expect.stringMatching(/\/todos$/));
  });

  test("handles API fetch failure without crashing", async () => {
    axios.get.mockRejectedValueOnce(new Error("Network Error"));

    render(<Home />);

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByRole("heading", { name: /todos/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add todo/i })).toBeInTheDocument();
  });

  test("opens modal, creates a new todo, refreshes list, and closes modal", async () => {
    axios.get
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({
        data: [
          {
            _id: "10",
            title: "New Task",
            description: "Created from modal",
            is_complete: false,
            due_date: "2026-12-31",
          },
        ],
      });
    axios.post.mockResolvedValueOnce({ data: { _id: "10" } });

    render(<Home />);

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledTimes(1);
    });

    userEvent.click(screen.getByRole("button", { name: /add todo/i }));
    expect(screen.getByText("Add new Todo")).toBeInTheDocument();

    userEvent.type(screen.getByLabelText(/title/i), "New Task");
    userEvent.type(screen.getByLabelText(/description/i), "Created from modal");
    userEvent.type(screen.getByLabelText(/due date/i), "2026-12-31");
    userEvent.click(screen.getByRole("button", { name: /save/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringMatching(/\/todos$/),
        {
          title: "New Task",
          description: "Created from modal",
          due_date: "2026-12-31",
        }
      );
    });

    expect(await screen.findByText("New Task")).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledTimes(2);
    await waitFor(() => {
      expect(screen.queryByText("Add new Todo")).not.toBeInTheDocument();
    });
  });

  test("marks a todo complete via PATCH when checkbox is clicked", async () => {
    axios.get
      .mockResolvedValueOnce({
        data: [
          {
            _id: "abc123",
            title: "Complete me",
            description: "Toggle checkbox",
            is_complete: false,
            due_date: "2026-12-25",
          },
        ],
      })
      .mockResolvedValueOnce({ data: [] });
    axios.patch.mockResolvedValueOnce({ data: { _id: "abc123", is_complete: true } });

    render(<Home />);

    const checkbox = await screen.findByRole("checkbox");
    userEvent.click(checkbox);

    await waitFor(() => {
      expect(axios.patch).toHaveBeenCalledWith(
        expect.stringMatching(/\/todos\/abc123$/),
        { is_complete: true }
      );
    });
    expect(axios.get).toHaveBeenCalledTimes(2);
  });
});
