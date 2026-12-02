import type { WritingTask } from '#/lib/WritingTask';
import { useFileText } from '#components/FileUpload/FileTextContext.tsx';
import { useWritingTask } from '#components/WritingTaskContext/WritingTaskContext.tsx';
import { useEffect } from 'react';
import { usePageContext } from 'vike-react/usePageContext';
import { navigate } from 'vike/client/router';
import { useReviewDispatch } from './ReviewContext';

type ReviewDocumentMutation = (data: {
  document: string;
  writing_task?: Optional<WritingTask>;
}) => void;

/** Display the tagged document returned by a review tool. */
export function useTaggedReviewDocument(taggedDocument?: string) {
  const dispatch = useReviewDispatch();

  useEffect(() => {
    if (taggedDocument) {
      dispatch({ type: 'update', sentences: taggedDocument });
    }
  }, [taggedDocument, dispatch]);
}

/** Request a review when its inputs change and clear its text on cleanup. */
export function useReviewDocument(mutate?: ReviewDocumentMutation) {
  const [document] = useFileText();
  const [{ task: writing_task }] = useWritingTask();
  const {
    urlParsed: { searchOriginal },
  } = usePageContext();
  const searchParams = searchOriginal || '';
  const dispatch = useReviewDispatch();

  useEffect(() => {
    if (document) {
      mutate?.({ document, writing_task });
    } else {
      navigate(`..${searchParams}`);
    }
    return () => {
      if (mutate) {
        dispatch({ type: 'unset' });
        dispatch({ type: 'remove' });
      }
    };
  }, [document, mutate, writing_task, dispatch, searchParams]);
}
