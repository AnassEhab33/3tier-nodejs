import { render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import App from "./App";

jest.mock("axios");

afterEach(() => {
  jest.clearAllMocks();
});

test("renders Todos heading and Add Todo button", async () => {
  axios.get.mockResolvedValueOnce({ data: [] });

  render(<App />);

  expect(screen.getByRole("heading", { name: /todos/i })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /add todo/i })).toBeInTheDocument();

  await waitFor(() => {
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});
