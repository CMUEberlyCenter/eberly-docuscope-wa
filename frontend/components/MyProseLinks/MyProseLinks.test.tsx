import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import CoverLetter from "../../test/CoverLetter.json";
import { MyProseLinks } from "./MyProseLinks";

const hostname = new URL("https://myprose.example.org/nested/path");
afterEach(() => vi.unstubAllGlobals());
describe("MyProseLinks", () => {
  test.each([
    [true, "cover-letter", "cover-letter"],
    [false, "cover-letter", "task-123"],
    [true, "", "task-123"],
    [true, undefined, "task-123"],
  ])(
    "resolves task URLs for public=%s and id=%s",
    (isPublic, id, expectedId) => {
      render(
        <MyProseLinks
          selected={{
            ...CoverLetter,
            public: isPublic,
            _id: "task-123",
            info: { ...CoverLetter.info, id },
          }}
          hostname={hostname}
        />
      );
      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(3);
      ["", "/draft", "/review"].forEach((suffix, index) => {
        const url = `https://myprose.example.org/myprose/${expectedId}${suffix}`;
        expect(links[index].getAttribute("href")).toBe(url);
        expect(screen.getByText(url)).toBeTruthy();
      });
    }
  );
  test.each([false, true])(
    "renders and copies all URLs (selected=%s)",
    (hasTask) => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal("navigator", { clipboard: { writeText } });
      render(
        <MyProseLinks
          selected={
            hasTask ? { ...CoverLetter, public: false, _id: "task-123" } : null
          }
          hostname={hostname}
        />
      );
      const links = screen.getAllByRole("link");
      expect(links).toHaveLength(hasTask ? 3 : 1);
      if (!hasTask)
        expect(links[0].getAttribute("href")).toBe(
          "https://myprose.example.org/myprose"
        );
      const buttons = screen.getAllByRole("button");
      expect(buttons).toHaveLength(links.length);
      buttons.forEach((button, index) => {
        fireEvent.click(button);
        expect(writeText).toHaveBeenNthCalledWith(
          index + 1,
          links[index].getAttribute("href")
        );
      });
      expect(writeText).toHaveBeenCalledTimes(links.length);
    }
  );
});
