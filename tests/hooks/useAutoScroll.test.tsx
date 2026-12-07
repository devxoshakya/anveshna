import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useAutoScroll } from "@/hooks/useAutoScroll";

function Harness({
  dependencies,
  scrollTo,
  enabled = true,
  behavior = "smooth",
  delay = 0,
}: {
  dependencies: unknown[];
  scrollTo: (options: ScrollToOptions) => void;
  enabled?: boolean;
  behavior?: ScrollBehavior;
  delay?: number;
}) {
  const ref = useAutoScroll<HTMLDivElement>(dependencies, {
    enabled,
    behavior,
    delay,
  });

  return (
    <div
      data-testid="box"
      ref={(element) => {
        if (!element) return;
        Object.defineProperties(element, {
          scrollHeight: { configurable: true, value: 500 },
          clientHeight: { configurable: true, value: 100 },
          scrollTop: { configurable: true, writable: true, value: 0 },
        });
        element.scrollTo = scrollTo;
        ref.current = element;
      }}
    />
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

beforeEach(cleanup);
afterEach(cleanup);

describe("useAutoScroll", () => {
  test("scrolls smoothly when dependencies change", () => {
    const scrollTo = mock((_: ScrollToOptions) => {});
    const { rerender } = render(
      <Harness dependencies={[0]} scrollTo={scrollTo} />,
    );

    expect(scrollTo).toHaveBeenCalledWith({
      top: 500,
      behavior: "smooth",
    });

    rerender(<Harness dependencies={[1]} scrollTo={scrollTo} />);
    expect(scrollTo).toHaveBeenCalledTimes(2);
  });

  test("uses direct scrolling for non-smooth behavior", () => {
    const scrollTo = mock((_: ScrollToOptions) => {});
    render(
      <Harness
        dependencies={[0]}
        scrollTo={scrollTo}
        behavior="auto"
      />,
    );

    expect(screen.getByTestId("box").scrollTop).toBe(500);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  test("honors disabled and delayed scrolling", async () => {
    const scrollTo = mock((_: ScrollToOptions) => {});
    const { rerender } = render(
      <Harness dependencies={[0]} scrollTo={scrollTo} enabled={false} />,
    );
    expect(scrollTo).not.toHaveBeenCalled();

    rerender(
      <Harness dependencies={[0]} scrollTo={scrollTo} enabled delay={20} />,
    );
    await act(async () => {
      await wait(30);
    });
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  test("stops auto-scrolling while the user is reading history", async () => {
    const scrollTo = mock((_: ScrollToOptions) => {});
    const { rerender } = render(
      <Harness dependencies={[0]} scrollTo={scrollTo} />,
    );
    expect(scrollTo).toHaveBeenCalledTimes(1);
    scrollTo.mockClear();

    const box = screen.getByTestId("box");
    box.scrollTop = 0;
    fireEvent.scroll(box);
    await act(async () => {
      await wait(160);
    });

    rerender(<Harness dependencies={[1]} scrollTo={scrollTo} />);
    expect(scrollTo).not.toHaveBeenCalled();

    box.scrollTop = 400;
    fireEvent.scroll(box);
    await act(async () => {
      await wait(160);
    });

    rerender(<Harness dependencies={[2]} scrollTo={scrollTo} />);
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
