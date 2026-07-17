import { HTMLSettings } from "types";
import { formatMultipleJSXArray } from "../../common/parseJSX";

const getFlexDirection = (node: InferredAutoLayoutResult): string => {
  if (node.layoutMode === "GRID") return "";
  return node.layoutMode === "HORIZONTAL" ? "" : "column";
};

const getJustifyContent = (node: InferredAutoLayoutResult): string => {
  switch (node.primaryAxisAlignItems) {
    case undefined:
    case "MIN":
      return "flex-start";
    case "CENTER":
      return "center";
    case "MAX":
      return "flex-end";
    case "SPACE_BETWEEN":
      return "space-between";
  }
};

const getAlignItems = (node: InferredAutoLayoutResult): string => {
  switch (node.counterAxisAlignItems) {
    case undefined:
    case "MIN":
      return "flex-start";
    case "CENTER":
      return "center";
    case "MAX":
      return "flex-end";
    case "BASELINE":
      return "baseline";
  }
};

const splitGridTemplate = (input: string): string[] =>
  (input ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .filter(Boolean);

const getGridTemplateColumns = (node: SceneNode): string => {
  const gridNode = node as GridLayoutMixin;
  if (!gridNode.gridColumnCount || gridNode.gridColumnCount <= 0) return "";
  return splitGridTemplate(gridNode.gridColumnsSizing).join(" ");
};

const getGridTemplateRows = (node: SceneNode): string => {
  const gridNode = node as GridLayoutMixin;
  if (!gridNode.gridRowCount || gridNode.gridRowCount <= 0) return "";
  return splitGridTemplate(gridNode.gridRowsSizing).join(" ");
};

// When column-gap and row-gap are equal, we can collapse them into a single
// `gap` shorthand. Otherwise each axis is emitted separately via
// getColumnGap / getRowGap.
const getGap = (
  node: SceneNode,
  autoLayout: InferredAutoLayoutResult,
): string | number => {
  if (autoLayout.primaryAxisAlignItems === "SPACE_BETWEEN") return "";

  if (autoLayout.layoutMode === "GRID") {
    const gridNode = node as GridLayoutMixin;
    const colGap = gridNode.gridColumnGap ?? 0;
    const rowGap = gridNode.gridRowGap ?? 0;

    return colGap > 0 && colGap === rowGap ? colGap : "";
  }

  return autoLayout.itemSpacing > 0 ? autoLayout.itemSpacing : "";
};

const getColumnGap = (
  node: SceneNode,
  autoLayout: InferredAutoLayoutResult,
): string | number => {
  if (autoLayout.layoutMode !== "GRID") return "";
  if (autoLayout.primaryAxisAlignItems === "SPACE_BETWEEN") return "";

  const gridNode = node as GridLayoutMixin;
  const colGap = gridNode.gridColumnGap ?? 0;
  const rowGap = gridNode.gridRowGap ?? 0;

  return colGap > 0 && colGap !== rowGap ? colGap : "";
};

const getRowGap = (
  node: SceneNode,
  autoLayout: InferredAutoLayoutResult,
): string | number => {
  if (autoLayout.layoutMode !== "GRID") return "";
  if (autoLayout.primaryAxisAlignItems === "SPACE_BETWEEN") return "";

  const gridNode = node as GridLayoutMixin;
  const colGap = gridNode.gridColumnGap ?? 0;
  const rowGap = gridNode.gridRowGap ?? 0;

  return rowGap > 0 && rowGap !== colGap ? rowGap : "";
};

const getFlexWrap = (node: InferredAutoLayoutResult): string =>
  node.layoutWrap === "WRAP" ? "wrap" : "";

const getAlignContent = (node: InferredAutoLayoutResult): string => {
  if (node.layoutWrap !== "WRAP") return "";

  switch (node.counterAxisAlignItems) {
    case undefined:
    case "MIN":
      return "flex-start";
    case "CENTER":
      return "center";
    case "MAX":
      return "flex-end";
    case "BASELINE":
      return "baseline";
    default:
      return "normal";
  }
};

const getFlex = (
  node: SceneNode,
  autoLayout: InferredAutoLayoutResult,
): string => {
  if (autoLayout.layoutMode === "GRID") return "grid";

  return node.parent &&
    "layoutMode" in node.parent &&
    node.parent.layoutMode === autoLayout.layoutMode
    ? "flex"
    : "inline-flex";
};

export const htmlAutoLayoutProps = (
  node: SceneNode & InferredAutoLayoutResult,
  settings: HTMLSettings,
): string[] =>
  formatMultipleJSXArray(
    {
      display: getFlex(node, node),
      "flex-direction": getFlexDirection(node),
      "grid-template-columns": getGridTemplateColumns(node),
      "grid-template-rows": getGridTemplateRows(node),
      "justify-content": getJustifyContent(node),
      "align-items": getAlignItems(node),
      gap: getGap(node, node),
      "column-gap": getColumnGap(node, node),
      "row-gap": getRowGap(node, node),
      "flex-wrap": getFlexWrap(node),
      "align-content": getAlignContent(node),
    },
    settings.htmlGenerationMode === "jsx",
  );