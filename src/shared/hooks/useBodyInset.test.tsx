// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { useRef } from "react";
import { useBodyInset } from "./useBodyInset";

function Bar({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useBodyInset(ref, active);
  return <div ref={ref} />;
}

describe("useBodyInset", () => {
  it("pads the body and publishes the bar height while active, and clears both after", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ height: 64 } as DOMRect);
    const { rerender } = render(<Bar active />);
    expect(document.body.style.paddingBottom).toBe("64px");
    expect(document.documentElement.style.getPropertyValue("--bottom-bar-height")).toBe("64px");
    rerender(<Bar active={false} />);
    expect(document.body.style.paddingBottom).toBe("");
    expect(document.documentElement.style.getPropertyValue("--bottom-bar-height")).toBe("");
    vi.restoreAllMocks();
  });
});
