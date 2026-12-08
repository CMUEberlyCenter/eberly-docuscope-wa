// Uses Bootstrap css classes
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "#components/ui/tooltip.tsx";
import classNames from "classnames";
import type { FC, HTMLProps } from "react";
import style from "./Rating.module.scss";

type RatingProps = HTMLProps<HTMLDivElement> & {
  value: number;
  scale?: number; // Optional scale, default is 5, minimum is 1, maximum is 5
};

/**
 * Render rating stars.
 * @param params
 * @param params.value the raw [0-1] rating value.
 * @param params.scale the scale of the rating, default is 5, minimum is 1, maximum is 5.
 * @returns
 */
export const Rating: FC<RatingProps> = ({
  scale,
  value,
  className,
  ...props
}) => {
  const maxValue = 5; // Only have 5 colors specified in the CSS
  scale = Math.min(Math.max(1, Math.floor(scale || 5)), maxValue); // Default scale to 5 if not provided
  const rating = value * scale;
  const fullSymbols = Math.floor(rating);

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <div
            {...props}
            className={classNames(className, style["assess-rating"])}
            role="meter"
            aria-valuemin={0}
            aria-valuemax={scale}
            aria-valuenow={rating}
          >
            <div
              className={classNames(
                `tw:flex tw:items-baseline`,
                style[`rating-${fullSymbols}`]
              )}
            >
              {new Array(scale)
                .fill(0)
                .map((_, i) => i)
                .map((i) => {
                  let percent = 0;
                  if (i - fullSymbols < 0) {
                    percent = 100;
                  } else if (i - fullSymbols === 0) {
                    percent = (rating - i) * 100;
                  }
                  return (
                    <span key={`rating-${i}`} className="tw:relative">
                      <i
                        className={`fa-regular fa-star ${percent < 100 ? "tw:visible" : "tw:invisible"}`}
                      ></i>
                      <i
                        className="fa-solid fa-star tw:inline-block tw:absolute tw:overflow-hidden"
                        style={{ top: 5, left: 0, width: `${percent}%` }}
                      ></i>
                    </span>
                  );
                })}
            </div>
            <span className="tw:sr-only tw:ms-2">{rating}</span>
          </div>
        }
      />
      <TooltipContent side="right">{rating.toFixed(1)}</TooltipContent>
    </Tooltip>
  );
};
