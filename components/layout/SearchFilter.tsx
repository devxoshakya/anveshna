"use client";
import {
  anyOption,
  FilterProps,
  formatOptions,
  genreOptions,
  seasonOptions,
  sortOptions,
  statusOptions,
  yearOptions,
} from "@/hooks/useFilters";
import type { SearchFiltersState } from "@/hooks/useSearchState";
import React from "react";
import { FaCheckCircle, FaTrashAlt } from "react-icons/fa";
import Select, { components } from "react-select";
import makeAnimated from "react-select/animated";
import styled from "styled-components";

interface StateProps {
  data: {
    label: string;
  };
  isSelected: boolean;
  isFocused: boolean;
}

const selectStyles: any = {
  placeholder: (provided: object) => ({
    ...provided,
    color: 'var(--muted-foreground)',
  }),
  singleValue: (provided: object, state: StateProps) => ({
    ...provided,
    color:
      state.data.label === 'Popularity' || state.data.label === 'Any'
        ? 'var(--muted-foreground)'
        : 'var(--primary)',
  }),
  control: (provided: object) => ({
    ...provided,
    width: '11.5rem',
    backgroundColor: 'var(--card)',
    borderColor: 'var(--border)',
    borderWidth: '2px',
    color: 'var(--foreground)',
    boxShadow: 'var(--shadow-sm)',
    borderRadius: 'var(--radius)',
    '&:hover': {
      borderColor: 'var(--primary)',
      transform: 'translateY(-2px)',
    },
    '@media (max-width: 768px)': {
      width: '10rem',
    },
    '@media (max-width: 640px)': {
      width: '100%',
    },
  }),
  menuList: (provided: object) => ({
    ...provided,
    '::-webkit-scrollbar': { display: 'none' },
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    overflow: 'auto'
  }),
  menu: (provided: object) => ({
    ...provided,
    zIndex: 5,
    padding: '0.25rem',
    backgroundColor: 'var(--popover)',
    borderColor: 'var(--border)',
    color: 'var(--popover-foreground)',
    borderRadius: 'var(--radius)',
    boxShadow: '0 2px 0 0 var(--border)',
    '@media (max-width: 640px)': {
      width: '100%',
      minWidth: '100%'
    },
    // Hide scrollbar styles
    '&::-webkit-scrollbar': {
      display: 'none'
    },
    scrollbarWidth: 'none',
    msOverflowStyle: 'none',
    overflow: 'auto'
  }),
  option: (provided: object, state: StateProps) => ({
    ...provided,
    backgroundColor:
      state.isSelected || state.isFocused
        ? 'var(--accent)'
        : 'var(--popover)',
    color:
      state.isSelected || state.isFocused
        ? 'var(--primary)'
        : 'var(--popover-foreground)',
    borderRadius: 'var(--radius-sm)',
    '&:hover': {
      backgroundColor: 'var(--accent)',
      color: 'var(--primary)',
    },
    marginBottom: '0.25rem',
    transition: 'all 0.2s ease-in-out',
  }),
  multiValue: (provided: object) => ({
    ...provided,
    backgroundColor: 'var(--muted)',
    borderRadius: 'var(--radius-sm)',
  }),
  multiValueLabel: (provided: object) => ({
    ...provided,
    color: 'var(--foreground)',
  }),
  multiValueRemove: (provided: object) => ({
    ...provided,
    '&:hover': {
      backgroundColor: 'var(--primary)',
      color: 'var(--primary-foreground)',
    },
  }),
};

const FiltersWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 1.25rem;
  background-color: var(--background);
  border-radius: var(--radius);
  
  /* Hide scrollbars */
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
  &::-webkit-scrollbar {
    display: none;  /* Chrome, Safari and Opera */
  }
  
  @media (max-width: 640px) {
    padding: 1rem 0.875rem;
    gap: 1.25rem;
  }
  
  @media (max-width: 480px) {
    padding: 0.875rem 0.75rem;
    gap: 1rem;
  }
`;

const FiltersContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(11.5rem, 1fr));
  grid-template-rows: auto;
  margin: 0 auto;
  position: relative;
  gap: 1.5rem;
  justify-content: left;
  align-items: flex-start;
  font-size: 0.9rem;
  width: 100%;
  
  @media (max-width: 1024px) {
    grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
    gap: 1.25rem;
  }

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
    gap: 1rem;
  }
  
  @media (max-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem 0.75rem;
  }

  @media (max-width: 480px) {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem 0.5rem;
  }
`;

const FilterSection = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: 100%;
  gap: 0.5rem;
  margin-top: 1rem;
  
  @media (max-width: 640px) {
    gap: 0.375rem;
    width: 100%;
  }
`;

const FilterLabel = styled.label`
  font-weight: var(--font-weight-medium);
  font-size: 0.9rem;
  color: var(--foreground);
  margin-bottom: 0.25rem;
  
  @media (max-width: 640px) {
    font-size: 0.85rem;
    margin-bottom: 0.2rem;
  }
`;

const ButtonBase = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem;
  width: 3rem;
  height: 3rem;
  border: 2px solid var(--border);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius);
  cursor: pointer;
  background-color: var(--card);
  color: var(--card-foreground);
  transition: all 0.2s ease-in-out;
  text-align: center;
  box-shadow: 0 2px 0 0 var(--border);
  
  &:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
  }
  
  &:active {
    transform: translateY(0);
  }
  
  svg {
    width: 1.25rem;
    height: 1.25rem;
  }
  
  @media (max-width: 500px) {
    width: 2.75rem;
    height: 2.75rem;
    padding: 0.6rem;
  }
`;

const ClearFilters = styled(ButtonBase)`
  &:hover,
  &:active,
  &:focus {
    background-color: var(--destructive);
    color: var(--destructive-foreground);
    border-color: var(--destructive-border);
    box-shadow: 0 2px 0 0 var(--destructive-border);
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 0.75rem;

  @media (max-width: 640px) {
    justify-content: start;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }
`;

const animatedComponents = makeAnimated();

const CustomOption = (props: any) => {
  return (
    <components.Option {...props}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span>{props.data.label}</span>
        {props.isSelected && <FaCheckCircle style={{ marginLeft: "10px" }} />}
      </div>
    </components.Option>
  );
};

const FilterSelect: React.FC<FilterProps> = ({
  label,
  options,
  onChange,
  value,
  isMulti = false,
}) => {
  return (
    <FilterSection>
      <FilterLabel>{label}</FilterLabel>
      <Select
        aria-label={label}
        components={{
          ...animatedComponents,
          Option: CustomOption,
          IndicatorSeparator: () => null,
        }}
        isMulti={isMulti}
        options={options}
        onChange={onChange}
        value={value}
        placeholder="Any"
        styles={selectStyles}
        isSearchable={false}
        className="w-32 md:w-auto"
      />
    </FilterSection>
  );
};

interface SearchFiltersProps {
  filters: SearchFiltersState;
  onChange: <K extends keyof SearchFiltersState>(
    key: K,
    value: SearchFiltersState[K],
  ) => void;
  onReset: () => void;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  filters,
  onChange,
  onReset,
}) => {
  const filtersChanged =
    filters.genres.length > 0 ||
    filters.year.value !== anyOption.value ||
    filters.season.value !== anyOption.value ||
    filters.format.value !== anyOption.value ||
    filters.status.value !== anyOption.value ||
    filters.sort.value !== "POPULARITY_DESC";

  return (
    <FiltersWrapper>
      <div>
        <FiltersContainer>
          <FilterSelect
            label="Genres"
            options={genreOptions}
            isMulti
            onChange={(value) =>
              onChange("genres", value as SearchFiltersState["genres"])
            }
            value={filters.genres}
          />
          <FilterSelect
            label="Year"
            options={yearOptions()}
            onChange={(value) =>
              onChange("year", value as SearchFiltersState["year"])
            }
            value={filters.year}
          />
          <FilterSelect
            label="Season"
            options={seasonOptions}
            onChange={(value) =>
              onChange("season", value as SearchFiltersState["season"])
            }
            value={filters.season}
          />
          <FilterSelect
            label="Type"
            options={formatOptions}
            onChange={(value) =>
              onChange("format", value as SearchFiltersState["format"])
            }
            value={filters.format}
          />
          <FilterSelect
            label="Status"
            options={statusOptions}
            onChange={(value) =>
              onChange("status", value as SearchFiltersState["status"])
            }
            value={filters.status}
          />
          <FilterSelect
            label="Sort By"
            options={sortOptions}
            onChange={(value) =>
              onChange("sort", value as SearchFiltersState["sort"])
            }
            value={filters.sort}
          />
        </FiltersContainer>
      </div>
      <ButtonContainer>
        {filtersChanged && (
          <ClearFilters
            type="button"
            aria-label="Clear filters"
            onClick={onReset}
          >
            <FaTrashAlt />
          </ClearFilters>
        )}
      </ButtonContainer>
    </FiltersWrapper>
  );
};