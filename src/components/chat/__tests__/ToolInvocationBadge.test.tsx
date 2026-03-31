import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
});
import { ToolInvocationBadge } from "../ToolInvocationBadge";
import { ToolInvocation } from "ai";

function makeInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state: "call" | "result" = "call"
): ToolInvocation {
  return state === "result"
    ? { state, toolCallId: "1", toolName, args, result: "ok" }
    : { state, toolCallId: "1", toolName, args };
}

test("str_replace_editor create", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "/src/components/Card.jsx",
      })}
    />
  );
  expect(screen.getByText("Creating Card.jsx")).toBeDefined();
});

test("str_replace_editor str_replace", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "str_replace",
        path: "/src/App.jsx",
      })}
    />
  );
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("str_replace_editor insert", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "insert",
        path: "/src/App.jsx",
      })}
    />
  );
  expect(screen.getByText("Editing App.jsx")).toBeDefined();
});

test("str_replace_editor view", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "view",
        path: "/src/App.jsx",
      })}
    />
  );
  expect(screen.getByText("Reading App.jsx")).toBeDefined();
});

test("file_manager rename", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", {
        command: "rename",
        path: "/src/Old.jsx",
        new_path: "/src/New.jsx",
      })}
    />
  );
  expect(screen.getByText("Renaming Old.jsx")).toBeDefined();
});

test("file_manager delete", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", {
        command: "delete",
        path: "/src/Unused.jsx",
      })}
    />
  );
  expect(screen.getByText("Deleting Unused.jsx")).toBeDefined();
});

test("shows spinner while in progress", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "/src/App.jsx",
      }, "call")}
    />
  );
  expect(container.querySelector(".animate-spin")).toBeTruthy();
});

test("shows green dot when done", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", {
        command: "create",
        path: "/src/App.jsx",
      }, "result")}
    />
  );
  expect(container.querySelector(".bg-emerald-500")).toBeTruthy();
  expect(container.querySelector(".animate-spin")).toBeFalsy();
});

test("unknown tool falls back to tool name", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("unknown_tool", { path: "/foo" })}
    />
  );
  expect(screen.getByText("unknown_tool")).toBeDefined();
});
