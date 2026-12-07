import { AccessDeniedReason } from "#lib/AccessDeniedReason";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { createContext } from "react";
import { expect, test, vi } from "vitest";
import { Page } from "./+Page";

const { fetchReview, settings } = vi.hoisted(() => ({
  fetchReview: vi.fn(async () => ({ analysis: null })),
  settings: { logical_flow: false },
}));

vi.mock("./Page.telefunc", () => ({ onLogicalFlow: fetchReview }));
vi.mock("vike-react/useData", () => ({
  useData: () => ({ task: null, tool_config: ["logical_flow"] }),
}));
vi.mock("vike-react/usePageContext", () => ({
  usePageContext: () => ({ settings, routeParams: { id: "snapshot" } }),
}));
vi.mock("#components/AccessDenied/AccessDeniedReviewTool", () => ({
  AccessDeniedReviewTool: ({ reason }: { reason: string }) => reason,
}));
vi.mock("#components/Review/LogicalFlow", () => ({
  LogicalFlow: () => "Logical flow review",
  LogicalFlowContext: createContext(null),
}));

test("the snapshot page fetches only after access is allowed", async () => {
  const client = new QueryClient();
  const page = () => (
    <QueryClientProvider client={client}>
      <Page />
    </QueryClientProvider>
  );
  const { rerender } = render(page());
  expect(screen.getByText(AccessDeniedReason.SERVER_DENY)).toBeInTheDocument();
  expect(fetchReview).not.toHaveBeenCalled();

  settings.logical_flow = true;
  rerender(page());
  expect(await screen.findByText("Logical flow review")).toBeInTheDocument();
  expect(fetchReview).toHaveBeenCalledExactlyOnceWith("snapshot");
});
