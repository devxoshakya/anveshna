import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppSelect } from "@/components/ui/app-select";

const options = [
  { value: "TV", label: "TV" },
  { value: "MOVIE", label: "Movie" },
  { value: "OVA", label: "OVA", disabled: true },
];

beforeEach(cleanup);
afterEach(cleanup);

describe("AppSelect", () => {
  test("renders the selected option and leading icon", () => {
    render(
      <AppSelect
        value="TV"
        onChange={() => {}}
        options={options}
        ariaLabel="Format"
        leadingIcon={<span>icon</span>}
        compact
      />,
    );

    expect(screen.getByText("TV")).toBeTruthy();
    expect(screen.getByText("icon")).toBeTruthy();
  });

  test("opens the menu and reports a selection", () => {
    const onChange = mock((_: string) => {});
    render(
      <AppSelect
        value="TV"
        onChange={onChange}
        options={options}
        ariaLabel="Format"
      />,
    );

    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(screen.getByText("Movie"));

    expect(onChange).toHaveBeenCalledWith("MOVIE");
  });

  test("ignores disabled options", () => {
    const onChange = mock((_: string) => {});
    render(
      <AppSelect
        value="TV"
        onChange={onChange}
        options={options}
        ariaLabel="Format"
      />,
    );

    fireEvent.mouseDown(screen.getByRole("combobox"));
    fireEvent.click(screen.getByText("OVA"));

    expect(onChange).not.toHaveBeenCalled();
  });
});
