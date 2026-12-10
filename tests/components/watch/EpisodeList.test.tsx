import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { EpisodeList } from "@/components/watch/EpisodeList";

const episodes = [
  {
    id: "1",
    number: 1,
    title: "Episode 1",
    description: "The first episode.",
    aired: "2026-10-02",
    sub: true,
    dub: true,
    image: "/episode-1.jpg",
  },
  {
    id: "2",
    number: 2,
    title: "Episode 2",
    description: "The second episode.",
    aired: "2026-10-09",
    image: "/episode-2.jpg",
  },
];

beforeEach(() => {
  cleanup();
  localStorage.clear();
});
afterEach(cleanup);

function renderList(
  selectedEpisodeId = "1",
  onEpisodeSelect: (id: string) => void = () => {},
) {
  return render(
    <EpisodeList
      animeId="1"
      episodes={episodes}
      selectedEpisodeId={selectedEpisodeId}
      onEpisodeSelect={onEpisodeSelect}
    />,
  );
}

describe("EpisodeList", () => {
  test("renders episodes and dates", () => {
    const { container } = renderList();

    expect(container.textContent).toContain("Episode 1");
    expect(container.textContent).toContain("Oct 02, 2026");
    expect(screen.getByLabelText("Subtitles")).toBeTruthy();
    expect(screen.getByLabelText("Dub")).toBeTruthy();
  });

  test("cycles through list, grid, and image layouts", () => {
    const { container } = renderList();
    const toggle = screen.getByRole("button", {
      name: "Change episode layout",
    });

    fireEvent.click(toggle);
    expect(screen.queryByText("Episode 1")).toBeNull();
    expect(localStorage.getItem("listLayout-[1]")).toBe("grid");

    fireEvent.click(toggle);
    expect(
      container.querySelector('img[alt="Episode 1 thumbnail"]'),
    ).toBeTruthy();
    expect(container.textContent).toContain("The first episode.");
    expect(localStorage.getItem("listLayout-[1]")).toBe("imageList");

    fireEvent.click(toggle);
    expect(screen.getByText("Episode 1")).toBeTruthy();
    expect(localStorage.getItem("listLayout-[1]")).toBe("list");
  });

  test("restores an image-list layout from storage", () => {
    localStorage.setItem("listLayout-[1]", "imageList");
    const { container } = renderList();

    expect(
      container.querySelector('img[alt="Episode 1 thumbnail"]'),
    ).toBeTruthy();
    expect(container.textContent).toContain("The first episode.");
  });

  test("filters episodes by title or number", () => {
    renderList();
    const input = screen.getByPlaceholderText("Filter episodes...");

    fireEvent.change(input, { target: { value: "Episode 2" } });
    expect(screen.queryByText("Episode 1")).toBeNull();
    expect(screen.getByText("Episode 2")).toBeTruthy();

    fireEvent.change(input, { target: { value: "1" } });
    expect(screen.getByText("Episode 1")).toBeTruthy();
    expect(screen.queryByText("Episode 2")).toBeNull();
  });

  test("changes the episode range for long lists", () => {
    const many = Array.from({ length: 120 }, (_, index) => ({
      id: String(index + 1),
      number: index + 1,
      title: `Episode ${index + 1}`,
    }));
    render(
      <EpisodeList
        animeId="1"
        episodes={many}
        selectedEpisodeId="1"
        onEpisodeSelect={() => {}}
      />,
    );

    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(screen.getByText("EPS 101 - 120"));

    expect(screen.getByText("Episode 120")).toBeTruthy();
    expect(screen.queryByText("Episode 1")).toBeNull();
  });

  test("restores watched episodes from storage", () => {
    localStorage.setItem(
      "watched-episodes",
      JSON.stringify({
        "1": [{ id: "2", number: 2, title: "Episode 2" }],
      }),
    );
    renderList("1");

    const watchedButton = screen.getByText("Episode 2").closest("button");
    expect(watchedButton?.className).toContain("bg-primary/10");
  });

  test("moves the range to the selected episode", () => {
    const many = Array.from({ length: 120 }, (_, index) => ({
      id: String(index + 1),
      number: index + 1,
      title: `Episode ${index + 1}`,
    }));
    render(
      <EpisodeList
        animeId="1"
        episodes={many}
        selectedEpisodeId="110"
        onEpisodeSelect={() => {}}
      />,
    );

    expect(screen.getByText("Episode 110")).toBeTruthy();
    expect(screen.getByText("Episode 101")).toBeTruthy();
    expect(screen.queryByText("Episode 1")).toBeNull();
  });

  test("ignores a selected episode that is not in the list", () => {
    renderList("missing");

    expect(screen.getByText("Episode 1")).toBeTruthy();
    expect(localStorage.getItem("watched-episodes-1")).toBeNull();
  });

  test("selects an episode and persists watched state", async () => {
    const onEpisodeSelect = mock((_: string) => {});
    renderList("1", onEpisodeSelect);

    fireEvent.click(screen.getByText("Episode 2"));

    expect(onEpisodeSelect).toHaveBeenCalledWith("2");
    await waitFor(() => {
      expect(localStorage.getItem("watched-episodes-1")).toContain('"id":"2"');
      expect(JSON.parse(localStorage.getItem("watched-episodes") ?? "{}")["1"]).toHaveLength(
        2,
      );
    });
  });

  test("shows the next episode countdown", () => {
    const airingAt = Math.floor(
      (Date.now() + 6 * 86_400_000 + 4 * 3_600_000 + 90_000) / 1000,
    );
    const { container } = render(
      <EpisodeList
        animeId="1"
        episodes={episodes}
        selectedEpisodeId="1"
        onEpisodeSelect={() => {}}
        nextAiringEpisode={{ episode: 3, airingAt }}
      />,
    );

    expect(container.textContent).toContain("Episode 3");
    expect(container.textContent).toContain("6d 4h");
  });

  test("keeps the selected episode visible without throwing", async () => {
    renderList("2");
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(screen.getByText("Episode 2")).toBeTruthy();
  });
});
