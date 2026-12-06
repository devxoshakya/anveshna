"use client";

import Select, {
  components,
  type SingleValueProps,
  type StylesConfig,
} from "react-select";

export interface AppSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

type SelectOption = {
  value: string;
  label: string;
  isDisabled?: boolean;
};

interface AppSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: AppSelectOption[];
  ariaLabel: string;
  className?: string;
  leadingIcon?: React.ReactNode;
  compact?: boolean;
}

const styles: StylesConfig<SelectOption, false> = {
  control: (base, state) => ({
    ...base,
    minHeight: 40,
    height: 40,
    background: "var(--background)",
    borderColor: state.isFocused ? "var(--primary)" : "var(--border)",
    borderWidth: 1,
    borderRadius: "var(--radius)",
    boxShadow: state.isFocused ? "0 0 0 1px var(--primary)" : "none",
    cursor: "pointer",
    transition: "border-color 150ms ease, box-shadow 150ms ease",
    ":hover": { borderColor: "var(--primary)" },
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "0 10px",
    fontSize: 14,
    fontWeight: 600,
    color: "var(--foreground)",
  }),
  singleValue: (base) => ({
    ...base,
    margin: 0,
    color: "var(--foreground)",
  }),
  indicatorsContainer: (base) => ({
    ...base,
    height: 38,
  }),
  dropdownIndicator: (base) => ({
    ...base,
    padding: 6,
    color: "var(--muted-foreground)",
  }),
  indicatorSeparator: () => ({ display: "none" }),
  menu: (base) => ({
    ...base,
    zIndex: 1000,
    padding: 4,
    overflow: "hidden",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    background: "var(--popover)",
    boxShadow: "var(--shadow-md)",
  }),
  menuList: (base) => ({
    ...base,
    maxHeight: 280,
    padding: 0,
  }),
  option: (base, state) => ({
    ...base,
    borderRadius: "var(--radius-sm)",
    padding: "9px 10px",
    fontSize: 14,
    fontWeight: 500,
    color: state.isSelected ? "var(--primary)" : "var(--popover-foreground)",
    background:
      state.isSelected || state.isFocused ? "var(--accent)" : "transparent",
    cursor: "pointer",
    ":active": { background: "var(--accent)" },
  }),
  menuPortal: (base) => ({ ...base, zIndex: 1000 }),
  placeholder: (base) => ({ ...base, color: "var(--muted-foreground)" }),
};

export function AppSelect({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  leadingIcon,
  compact = false,
}: AppSelectProps) {
  const selectOptions: SelectOption[] = options.map(
    ({ value: optionValue, label, disabled }) => ({
      value: optionValue,
      label,
      isDisabled: disabled,
    }),
  );
  const selected = selectOptions.find((option) => option.value === value);

  const SingleValue = (props: SingleValueProps<SelectOption>) => (
    <components.SingleValue {...props}>
      <span className="flex items-center gap-1.5">
        {leadingIcon}
        {props.children}
      </span>
    </components.SingleValue>
  );

  return (
    <Select<SelectOption, false>
      aria-label={ariaLabel}
      className={className}
      classNamePrefix="app-select"
      components={{ SingleValue }}
      isSearchable={false}
      menuPosition="fixed"
      menuPortalTarget={
        typeof document === "undefined" ? undefined : document.body
      }
      onChange={(option) => option && onChange(option.value)}
      options={selectOptions}
      styles={
        compact
          ? {
              ...styles,
              control: (base, state) => ({
                ...styles.control!(base, state),
                minHeight: 36,
                height: 36,
              }),
              valueContainer: (base, state) => ({
                ...styles.valueContainer!(base, state),
                padding: "0 8px",
                fontSize: 12,
              }),
              indicatorsContainer: (base, state) => ({
                ...styles.indicatorsContainer!(base, state),
                height: 34,
              }),
              option: (base, state) => ({
                ...styles.option!(base, state),
                padding: "7px 9px",
                fontSize: 12,
              }),
            }
          : styles
      }
      value={selected ?? null}
    />
  );
}
