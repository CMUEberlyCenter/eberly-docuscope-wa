import { createContext, Dispatch, FC, ReactNode, use, useReducer } from "react";
import { ToolCategory } from "./ReviewToolCategoryNav";

type ReviewToolState = Partial<Record<ToolCategory, string | null>>;

const ReviewToolContext = createContext<
  [ReviewToolState, Dispatch<ReviewToolState>]
>([
  {
    big_picture: null,
    fine_tuning: null,
  },
  () => undefined,
]);
export const useReviewToolContext = () => use(ReviewToolContext);

export const ReviewToolContextProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [ctx, setCtx] = useReducer(
    (state: ReviewToolState, newState: ReviewToolState) => {
      return { ...state, ...newState };
    },
    {
      big_picture: null,
      fine_tuning: null,
    }
  );

  return (
    <ReviewToolContext value={[ctx, setCtx]}>{children}</ReviewToolContext>
  );
};
