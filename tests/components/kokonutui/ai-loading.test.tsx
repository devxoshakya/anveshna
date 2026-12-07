import { afterEach, beforeEach, describe, expect, jest, test } from "bun:test";
import { act, cleanup, render, screen } from "@testing-library/react";
import AILoadingState from "@/components/kokonutui/ai-loading";
import AITextLoading from "@/components/kokonutui/ai-text-loading";

beforeEach(cleanup);
afterEach(() => {
  cleanup();
  jest.useRealTimers();
});

describe("AITextLoading", () => {
  test("cycles through the provided texts", async () => {
    jest.useFakeTimers();
    render(
      <AITextLoading texts={["One", "Two"]} interval={1000} />,
    );

    expect(screen.getByText("One")).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Two")).toBeTruthy();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText("One")).toBeTruthy();
  });
});

describe("AILoadingState", () => {
  test("renders the mode text and advances the task log", async () => {
    jest.useFakeTimers();
    render(<AILoadingState mode="search" />);

    expect(screen.getByAltText("Loading")).toBeTruthy();
    expect(screen.getByText("Searching anime ...")).toBeTruthy();
    expect(screen.getByText("Initializing search engine...")).toBeTruthy();
    expect(screen.getByText("Connecting to anime databases...")).toBeTruthy();

    for (let i = 0; i < 12; i++) {
      await act(async () => {
        jest.advanceTimersByTime(3000);
      });
    }

    expect(
      screen.getByText("Analyzing your anime preferences..."),
    ).toBeTruthy();
  });

  test("uses chat loading text by default for chat mode", () => {
    render(<AILoadingState mode="chat" />);
    expect(screen.getByText("Thinking stuff ...")).toBeTruthy();
  });
});
