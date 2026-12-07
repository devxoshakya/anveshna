import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import { ChatMessages } from "@/components/chat/ChatMessages";
import type { Message } from "@/types/chat";

const baseMessage: Omit<Message, "id" | "role" | "content"> = {
  timestamp: new Date("2026-01-01T00:00:00Z"),
};

const animeData = {
  success: true,
  id: 1,
  result: {
    anilist_id: 1,
    anime: "Test Anime",
    overview: "A test overview.",
    episodes: 12,
    genres: ["Action"],
    review: "A test review.",
    confidence: "High" as const,
  },
  media: {
    id: 1,
    title: { english: "Test Anime" },
    image: "/test.jpg",
  },
};

const recommendationData = {
  success: true,
  recommendation: [
    { id: 1, title: { english: "First Recommendation" }, rating: 80 },
    { id: 2, title: { english: "Second Recommendation" }, rating: 95 },
  ],
};

beforeEach(cleanup);
afterEach(cleanup);

describe("ChatMessages", () => {
  test("renders user and assistant markdown messages", () => {
    render(
      <ChatMessages
        messages={[
          {
            ...baseMessage,
            id: "1",
            role: "user",
            content: "Hello **world**",
          },
          {
            ...baseMessage,
            id: "2",
            role: "assistant",
            content: "A **bold** reply",
          },
        ]}
      />,
    );

    expect(screen.getByText(/Hello/)).toBeTruthy();
    expect(screen.getByText("world")).toBeTruthy();
    expect(screen.getByText(/^A/)).toBeTruthy();
    expect(screen.getByText("bold")).toBeTruthy();
  });

  test("renders markdown lists and inline code", () => {
    const { container } = render(
      <ChatMessages
        messages={[
          {
            ...baseMessage,
            id: "1",
            role: "assistant",
            content: "- one\n- two\n\n1. first\n\n`inline code`",
          },
        ]}
      />,
    );

    expect(container.querySelectorAll("ul")).toHaveLength(1);
    expect(container.querySelectorAll("ol")).toHaveLength(1);
    expect(container.querySelector("ul")?.textContent).toContain("one");
    expect(container.querySelector("ol")?.textContent).toContain("first");
    expect(container.querySelector("code")?.textContent).toBe("inline code");
  });

  test("renders file previews and revokes their object URLs", () => {
    const createObjectURL = URL.createObjectURL;
    const revokeObjectURL = URL.revokeObjectURL;
    let revoked = 0;
    URL.createObjectURL = () => "blob:preview";
    URL.revokeObjectURL = () => {
      revoked += 1;
    };

    const file = new File(["image"], "screenshot.png", { type: "image/png" });
    const { unmount } = render(
      <ChatMessages
        messages={[
          {
            ...baseMessage,
            id: "1",
            role: "user",
            content: "",
            files: [file],
          },
        ]}
      />,
    );

    expect(screen.getByAltText("screenshot.png").getAttribute("src")).toBe(
      "blob:preview",
    );
    unmount();
    expect(revoked).toBe(1);

    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  test("renders an identified anime card", () => {
    render(
      <ChatMessages
        messages={[
          {
            ...baseMessage,
            id: "1",
            role: "assistant",
            content: "",
            animeData,
          },
        ]}
      />,
    );

    expect(screen.getByText("A test overview.")).toBeTruthy();
    expect(screen.getByText("A test review.")).toBeTruthy();
  });

  test("renders recommendation cards sorted by rating", () => {
    const { container } = render(
      <ChatMessages
        messages={[
          {
            ...baseMessage,
            id: "1",
            role: "assistant",
            content: "",
            recommendationData: recommendationData as any,
          },
        ]}
      />,
    );

    expect(screen.getByText("Anime Recommendations.")).toBeTruthy();
    expect(screen.getByText("First Recommendation")).toBeTruthy();
    expect(screen.getByText("Second Recommendation")).toBeTruthy();

    const links = Array.from(container.querySelectorAll("a")).map((link) =>
      link.getAttribute("href"),
    );
    expect(links).toEqual(["/watch/2", "/watch/1"]);
  });

  test("shows the mode loader until streamed content arrives", () => {
    const { rerender } = render(
      <ChatMessages messages={[]} isLoading currentMode="chat" />,
    );
    expect(screen.getByAltText("Loading")).toBeTruthy();

    rerender(
      <ChatMessages
        messages={[
          {
            ...baseMessage,
            id: "1",
            role: "assistant",
            content: "Streaming",
            isStreaming: true,
          },
        ]}
        isLoading
        currentMode="chat"
      />,
    );

    expect(screen.queryByAltText("Loading")).toBeNull();
    expect(document.querySelector(".animate-pulse")).toBeTruthy();
  });
});
