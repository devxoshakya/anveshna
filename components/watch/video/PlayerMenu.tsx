import { Maximize2, Minimize2 } from "lucide-react";
import { FaCheck } from "react-icons/fa6";
import { RiCheckboxBlankFill } from "react-icons/ri";
import { TbPlayerTrackPrev, TbPlayerTrackNext } from "react-icons/tb";
import styled from "styled-components";
import { useUiStore } from "@/lib/stores/ui";

const Button = styled.button<{ $autoskip?: boolean }>`
    padding: 0.25rem;
    font-size: 0.8rem;
    border: none;
    margin-right: 0.25rem;
    border-radius: var(--global-border-radius);
    cursor: pointer;
    background-color: var(--global-div);
    color: var(--global-text);
    svg {
        margin-bottom: -0.1rem;
        color: grey;
    }
    @media (max-width: 500px) {
        font-size: 0.7rem;
    }

    &.active {
        background-color: var(--primary-accent);
    }
    ${({ $autoskip }) =>
        $autoskip &&
        `
    color: #d69e00; 
    svg {
      color: #d69e00; 
    }
  `}
`;

interface PlayerMenuProps {
    autoPlay: boolean;
    autoSkip: boolean;
    autoNext: boolean;
    onToggleAutoPlay: () => void;
    onToggleAutoSkip: () => void;
    onToggleAutoNext: () => void;
    onPrevEpisode: () => void;
    onNextEpisode: () => void;
}

export function PlayerMenu({
    autoPlay,
    autoSkip,
    autoNext,
    onToggleAutoPlay,
    onToggleAutoSkip,
    onToggleAutoNext,
    onPrevEpisode,
    onNextEpisode,
}: PlayerMenuProps) {
    const theaterMode = useUiStore((state) => state.theaterMode);
    const toggleTheaterMode = useUiStore((state) => state.toggleTheaterMode);

    return (
        <div
            id="player-menu"
            className="flex items-center md:gap-2 px-1 md:px-2 overflow-x-auto rounded bg-accent no-scrollbar"
        >
            <Button onClick={onToggleAutoPlay} className="flex gap-1">
                {autoPlay ? (
                    <FaCheck className="mt-0.5" />
                ) : (
                    <RiCheckboxBlankFill className="mt-0.5" />
                )}{" "}
                Autoplay
            </Button>
            <Button
                $autoskip
                onClick={onToggleAutoSkip}
                className="flex gap-1"
            >
                {autoSkip ? (
                    <FaCheck className="mt-[2px]" />
                ) : (
                    <RiCheckboxBlankFill className="mt-[2px]" />
                )}{" "}
                Auto Skip
            </Button>
            <Button className="flex gap-1" onClick={onPrevEpisode}>
                <TbPlayerTrackPrev className="mt-[2px]" /> Prev
            </Button>
            <Button onClick={onNextEpisode} className="flex gap-1">
                <TbPlayerTrackNext className="mt-[2px]" /> Next
            </Button>
            <Button onClick={onToggleAutoNext} className="flex gap-1">
                {autoNext ? (
                    <FaCheck className="mt-[2px]" />
                ) : (
                    <RiCheckboxBlankFill className="mt-[2px]" />
                )}{" "}
                Auto Next
            </Button>
            <Button
                onClick={toggleTheaterMode}
                className="flex gap-1"
                aria-label={
                    theaterMode ? "Exit theater mode" : "Enter theater mode"
                }
            >
                {theaterMode ? (
                    <Minimize2 className="mt-[2px]" />
                ) : (
                    <Maximize2 className="mt-[2px]" />
                )}{" "}
                Theater
            </Button>
        </div>
    );
}
