import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import { StatusIndicator } from "@/components/shared/StatusIndicator";

afterEach(cleanup);

describe("StatusIndicator", () => {
  test("maps every supported status to a dot", () => {
    const statuses = [
      "RELEASING",
      "Ongoing",
      "Completed",
      "FINISHED",
      "CANCELLED",
      "Cancelled",
      "NOT_YET_RELEASED",
      "Not yet aired",
      "UNKNOWN",
    ];

    for (const status of statuses) {
      const { container, unmount } = render(
        <StatusIndicator status={status} />,
      );
      expect(container.querySelector("div")).toBeTruthy();
      unmount();
    }
  });

  test("uses a distinct indicator per status group", () => {
    const classOf = (status: string) => {
      const { container, unmount } = render(
        <StatusIndicator status={status} />,
      );
      const className = container.querySelector("div")?.className;
      unmount();
      return className;
    };

    const classes = [
      classOf("RELEASING"),
      classOf("FINISHED"),
      classOf("CANCELLED"),
      classOf("NOT_YET_RELEASED"),
      classOf("UNKNOWN"),
    ];

    expect(new Set(classes).size).toBe(classes.length);
  });
});
