import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoForm from "./todo-form";

describe("TodoForm", () => {
  test("renders input fields and Save button", () => {
    render(<TodoForm saveTodo={jest.fn()} />);

    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/due date/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
  });

  test("submits entered form values via saveTodo", () => {
    const saveTodo = jest.fn();
    render(<TodoForm saveTodo={saveTodo} />);

    userEvent.type(screen.getByLabelText(/title/i), "Prepare CI");
    userEvent.type(
      screen.getByLabelText(/description/i),
      "Configure lint and test jobs"
    );
    userEvent.type(screen.getByLabelText(/due date/i), "2026-12-31");
    userEvent.click(screen.getByRole("button", { name: /save/i }));

    expect(saveTodo).toHaveBeenCalledTimes(1);
    expect(saveTodo).toHaveBeenCalledWith({
      title: "Prepare CI",
      description: "Configure lint and test jobs",
      due_date: "2026-12-31",
    });
  });
});
