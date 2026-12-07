import { AccessDeniedReviewTool } from "#components/AccessDenied/AccessDeniedReviewTool";
import { AccessDeniedReason } from "#lib/AccessDeniedReason";
import type { ReviewTool } from "#lib/ReviewResponse";
import { isEnabled } from "#lib/WritingTask";
import type { FC } from "react";
import { useData } from "vike-react/useData";
import { usePageContext } from "vike-react/usePageContext";
import type { Data } from "./+data";

type SnapshotReviewGateProps = {
  tool: Exclude<ReviewTool, "ontopic" | "docuscope">;
  toolLabel?: string;
  Review: FC<{ id: string }>;
};

/** Keep the snapshot layout visible without mounting a denied tool's query. */
export function SnapshotReviewGate({
  tool,
  toolLabel = tool,
  Review,
}: SnapshotReviewGateProps) {
  const { task, tool_config } = useData<Data>();
  const {
    settings,
    routeParams: { id },
  } = usePageContext();

  if (!settings?.[tool]) {
    return (
      <AccessDeniedReviewTool
        tool={toolLabel}
        reason={AccessDeniedReason.SERVER_DENY}
      />
    );
  }
  if (task && !isEnabled(task, tool)) {
    return (
      <AccessDeniedReviewTool
        tool={toolLabel}
        reason={AccessDeniedReason.WRITING_TASK_DENY}
      />
    );
  }
  if (!tool_config.includes(tool)) {
    return (
      <AccessDeniedReviewTool
        tool={toolLabel}
        reason={AccessDeniedReason.SNAPSHOT_CONFIG_DENY}
      />
    );
  }

  return <Review id={id} />;
}
