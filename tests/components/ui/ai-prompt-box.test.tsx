import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PromptInputBox } from "@/components/ui/ai-prompt-box";

const image = () =>
  new File(["image"], "screenshot.png", { type: "image/png" });

beforeEach(cleanup);
afterEach(cleanup);

describe("PromptInputBox", () => {
  test("requires an image in search mode and links to chat mode", async () => {
    const user = userEvent.setup();
    const onSend = mock(() => {});
    render(<PromptInputBox onSend={onSend} />);

    const textarea = screen.getByPlaceholderText(
      "Upload an image to identify anime...",
    );
    await user.type(textarea, "hello{Enter}");

    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByText(/Search mode requires an image/)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Send message" }),
    ).toHaveProperty("disabled", true);

    const chatButtons = screen.getAllByRole("button", { name: "Chat mode" });
    await user.click(chatButtons[0]);

    expect(screen.queryByText(/Search mode requires an image/)).toBeNull();
    expect(
      screen.getByPlaceholderText("Chat with Pippo AI..."),
    ).toBeTruthy();

    const chatTextarea = screen.getByPlaceholderText("Chat with Pippo AI...");
    await user.clear(chatTextarea);
    await user.type(chatTextarea, "hello{Enter}");
    expect(onSend).toHaveBeenCalledWith("hello", [], "chat");
  });

  test("submits recommendation prompts and disables uploads", async () => {
    const user = userEvent.setup();
    const onSend = mock(() => {});
    render(<PromptInputBox onSend={onSend} />);

    await user.click(
      screen.getByRole("button", { name: "Recommendation mode" }),
    );

    expect(screen.getByText(/Recommendation mode:/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Upload image" })).toHaveProperty(
      "disabled",
      true,
    );

    const textarea = screen.getByPlaceholderText(
      "Ask for anime recommendations...",
    );
    await user.type(textarea, "shows like Frieren");
    await user.click(screen.getByRole("button", { name: "Send message" }));

    expect(onSend).toHaveBeenCalledWith(
      "shows like Frieren",
      [],
      "recommendation",
    );
  });

  test("links recommendation guidance to chat mode", async () => {
    const user = userEvent.setup();
    render(<PromptInputBox />);

    await user.click(
      screen.getByRole("button", { name: "Recommendation mode" }),
    );
    await user.click(
      screen.getAllByRole("button", { name: "Chat mode" })[0],
    );

    expect(screen.getByPlaceholderText("Chat with Pippo AI...")).toBeTruthy();
    expect(screen.queryByText(/Recommendation mode:/)).toBeNull();

    await user.type(
      screen.getByPlaceholderText("Chat with Pippo AI..."),
      "hello{Enter}",
    );
    expect(
      screen.getByPlaceholderText("Chat with Pippo AI..."),
    ).toHaveProperty("value", "");
  });

  test("uploads, previews, and submits an image", async () => {
    const onSend = mock(() => {});
    const { container } = render(<PromptInputBox onSend={onSend} />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
    const inputClick = HTMLInputElement.prototype.click;
    HTMLInputElement.prototype.click = mock(() => {});
    try {
      await userEvent.click(
        screen.getByRole("button", { name: "Upload image" }),
      );
    } finally {
      HTMLInputElement.prototype.click = inputClick;
    }

    fireEvent.change(input, { target: { files: [image()] } });

    await waitFor(() =>
      expect(screen.getByAltText("screenshot.png")).toBeTruthy(),
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Send message" }),
    );

    expect(onSend).toHaveBeenCalledWith("", [expect.any(File)], "search");
  });

  test("removes a preview and clears files when changing mode", async () => {
    const { container } = render(<PromptInputBox />);
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;

    fireEvent.change(input, { target: { files: [image()] } });
    await waitFor(() =>
      expect(screen.getByAltText("screenshot.png")).toBeTruthy(),
    );

    const preview = screen.getByAltText("screenshot.png").parentElement!;
    fireEvent.click(preview.querySelector("button")!);
    expect(screen.queryByAltText("screenshot.png")).toBeNull();

    fireEvent.change(input, { target: { files: [image()] } });
    await waitFor(() =>
      expect(screen.getByAltText("screenshot.png")).toBeTruthy(),
    );
    await userEvent.click(screen.getByRole("button", { name: "Chat mode" }));
    expect(screen.queryByAltText("screenshot.png")).toBeNull();
  });

  test("accepts dropped images and opens the full preview", async () => {
    const { container } = render(<PromptInputBox />);
    const dropZone = container.firstElementChild!;

    fireEvent.drop(dropZone, {
      dataTransfer: { files: [image()] },
    });
    await waitFor(() =>
      expect(screen.getByAltText("screenshot.png")).toBeTruthy(),
    );

    await userEvent.click(screen.getByAltText("screenshot.png"));
    expect(screen.getByAltText("Full preview")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByAltText("Full preview")).toBeNull());
  });

  test("rejects invalid drops and accepts pasted images", async () => {
    const { container } = render(<PromptInputBox />);
    const dropZone = container.firstElementChild!;

    fireEvent.dragOver(dropZone);
    fireEvent.dragLeave(dropZone);
    fireEvent.drop(dropZone, {
      dataTransfer: {
        files: [new File(["text"], "notes.txt", { type: "text/plain" })],
      },
    });
    expect(screen.queryByAltText("notes.txt")).toBeNull();

    const large = new File(["image"], "large.png", { type: "image/png" });
    Object.defineProperty(large, "size", { value: 11 * 1024 * 1024 });
    const originalLog = console.log;
    console.log = () => {};
    try {
      fireEvent.drop(dropZone, { dataTransfer: { files: [large] } });
      expect(screen.queryByAltText("large.png")).toBeNull();

      await userEvent.click(
        screen.getByRole("button", { name: "Recommendation mode" }),
      );
      fireEvent.drop(dropZone, { dataTransfer: { files: [image()] } });
      expect(screen.queryByAltText("screenshot.png")).toBeNull();
    } finally {
      console.log = originalLog;
    }

    await userEvent.click(screen.getByRole("button", { name: "Search mode" }));
    fireEvent.paste(document, {
      clipboardData: {
        items: [{ type: "image/png", getAsFile: () => image() }],
      },
    });

    await waitFor(() =>
      expect(screen.getByAltText("screenshot.png")).toBeTruthy(),
    );

    const restoreLog = console.log;
    console.log = () => {};
    try {
      fireEvent.paste(document, {
        clipboardData: {
          items: [
            {
              type: "image/png",
              getAsFile: () =>
                new File(["text"], "not-image.txt", { type: "text/plain" }),
            },
          ],
        },
      });
      expect(screen.queryByAltText("not-image.txt")).toBeNull();

      fireEvent.paste(document, {
        clipboardData: {
          items: [{ type: "image/png", getAsFile: () => null }],
        },
      });
    } finally {
      console.log = restoreLog;
    }
  });

  test("disables input while loading", () => {
    render(<PromptInputBox isLoading />);

    expect(
      screen.getByPlaceholderText("Upload an image to identify anime..."),
    ).toHaveProperty("disabled", true);
    expect(
      screen.getByRole("button", { name: "Stop generation" }),
    ).toHaveProperty("disabled", true);
  });
});
