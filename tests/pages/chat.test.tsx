import { afterEach, describe, expect, test } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ChatPage from "@/app/(shared)/chat/page";

const originalFetch = globalThis.fetch;

function textResponse(text: string) {
  const encoder = new TextEncoder();
  return {
    ok: true,
    statusText: "OK",
    body: new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(encoder.encode(text));
        controller.close();
      },
    }),
  } as unknown as Response;
}

afterEach(() => {
  cleanup();
  globalThis.fetch = originalFetch;
  localStorage.clear();
});

describe("chat page", () => {
  test("renders the placeholder before any message", () => {
    const { container } = render(<ChatPage />);

    expect(container).toBeTruthy();
    expect(screen.getByPlaceholderText("Upload an image to identify anime...")).toBeTruthy();
  });

  test("renders the message list after sending a prompt", async () => {
    globalThis.fetch = (async () =>
      textResponse("Pippo reply")) as unknown as typeof fetch;
    const user = userEvent.setup();

    render(<ChatPage />);
    await user.click(screen.getByRole("button", { name: "Chat mode" }));

    const textarea = screen.getByPlaceholderText("Chat with Pippo AI...");
    await user.type(textarea, "Hello there{Enter}");

    await waitFor(() => expect(screen.getByText("Hello there")).toBeTruthy());
    await waitFor(() => expect(screen.getByText("Pippo reply")).toBeTruthy());
  });
});
