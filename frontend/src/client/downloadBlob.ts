/** Start a browser download and release the object URL after the click. */
export function downloadBlob(content: Blob, filename: string) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(content);
  try {
    link.href = url;
    link.download = filename;
    link.hidden = true;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    // Leave time for the browser to consume the URL before revoking it.
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
