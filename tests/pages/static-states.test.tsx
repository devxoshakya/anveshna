import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import NotFound from "@/app/not-found";
import Loader from "@/app/loading";
import SharedError from "@/app/(shared)/error";

beforeEach(cleanup);
afterEach(cleanup);

describe("static app states", () => {
  test("renders the not-found page", () => {
    render(<NotFound />);

    expect(screen.getByText("404")).toBeTruthy();
    expect(screen.getByText("Page not found")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Back to home" }).getAttribute("href")).toBe(
      "/home",
    );
  });

  test("renders the global loader", () => {
    render(<Loader />);

    expect(screen.getByAltText("Logo").getAttribute("src")).toBe("/loader.png");
    expect(screen.getByText(/Powered by/)).toBeTruthy();
  });

  test("renders the shared error and retries", () => {
    const reset = mock(() => {});
    const error = Object.assign(new Error("failed"), { digest: "abc" });
    const consoleError = console.error;
    console.error = () => {};

    try {
      render(<SharedError error={error} reset={reset} />);

      expect(screen.getByText("Something went wrong")).toBeTruthy();
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(reset).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole("button", { name: "Go home" }));
      expect(window.location.pathname).toBe("/");
    } finally {
      console.error = consoleError;
    }
  });
});
