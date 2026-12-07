import { afterEach, expect, test, vi } from 'vitest';
import { downloadBlob } from './downloadBlob';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('downloads each blob and releases its URL after the click', () => {
  vi.useFakeTimers();
  vi.spyOn(URL, 'createObjectURL')
    .mockReturnValueOnce('blob:first')
    .mockReturnValueOnce('blob:second');
  const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  const downloads: string[][] = [];
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement
  ) {
    expect(this.isConnected).toBe(true);
    downloads.push([this.href, this.download]);
  });

  downloadBlob(new Blob(['first']), 'first.docx');
  downloadBlob(new Blob(['second']), 'second.docx');

  expect(downloads).toEqual([
    ['blob:first', 'first.docx'],
    ['blob:second', 'second.docx'],
  ]);
  expect(document.querySelector('a[download]')).toBeNull();
  expect(revoke).not.toHaveBeenCalled();
  vi.runAllTimers();
  expect(revoke.mock.calls).toEqual([['blob:first'], ['blob:second']]);
});
