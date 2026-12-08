import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, test, vi } from "vitest";
import { TopicalProgression } from "./TopicalProgression";

vi.mock("#components/FileUpload/FileTextContext.tsx", () => ({
  useFileText: () => ["document"],
}));
vi.mock("../ReviewContext/OnTopicDataContext", () => ({
  useOnTopicData: () => ({
    review: {
      response: {
        coherence: {
          num_paras: 1,
          data: ["zebra", "Apple_tree", "banana"].map((label) => ({
            topic: ["NN", "", label],
            paragraphs: [null],
            sent_count: 0,
          })),
        },
      },
    },
  }),
}));
vi.mock("../ReviewContext/ReviewContext", () => ({
  ReviewToolCard: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
vi.mock("react-i18next", () => {
  const t = (key: string) => key;
  return {
    Translation: ({
      children,
    }: {
      children: (translate: typeof t) => ReactNode;
    }) => children(t),
    useTranslation: () => ({ t }),
  };
});
vi.mock("vike-react/usePageContext", () => ({
  usePageContext: () => ({ urlParsed: {} }),
}));
vi.mock("vike/client/router", () => ({ navigate: vi.fn() }));

describe("TopicalProgression", () => {
  test("sorts by the displayed topic when sentence counts are equal", () => {
    render(<TopicalProgression />);

    const topicLabels = () =>
      screen.getAllByRole("rowheader").map((cell) => cell.textContent);
    const sortButton = screen.getByRole("button", {
      name: "organization.coherence.paragraphs",
    });
    const originalOrder = ["zebra", "Apple tree", "banana"];
    expect(topicLabels()).toEqual(originalOrder);

    fireEvent.click(sortButton);
    expect(topicLabels()).toEqual(["Apple tree", "banana", "zebra"]);
    expect(sortButton.parentElement?.getAttribute("aria-sort")).toBe(
      "ascending"
    );

    fireEvent.click(sortButton);
    expect(topicLabels()).toEqual(["zebra", "banana", "Apple tree"]);
    expect(sortButton.parentElement?.getAttribute("aria-sort")).toBe(
      "descending"
    );

    fireEvent.click(sortButton);
    expect(topicLabels()).toEqual(originalOrder);
  });
});
