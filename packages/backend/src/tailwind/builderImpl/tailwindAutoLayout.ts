import { pxToLayoutSize } from "../conversionTables";

type TailwindGridNode = SceneNode & {
  layoutMode?: "NONE" | "HORIZONTAL" | "VERTICAL" | "GRID";
  gridColumnCount?: number;
  gridRowCount?: number;
  gridColumnSizes?: Array<{ type?: string; value?: number }>;
  gridRowSizes?: Array<{ type?: string; value?: number }>;
};

const getGridTrackClasses = (node: SceneNode): string[] => {
  const gridNode = node as GridLayoutMixin;
  const classes: string[] = [];

  const columnCount =
    typeof gridNode.gridColumnCount === "number" && gridNode.gridColumnCount > 0
      ? gridNode.gridColumnCount
      : 0;
  const rowCount =
    typeof gridNode.gridRowCount === "number" && gridNode.gridRowCount > 0
      ? gridNode.gridRowCount
      : 0;

  if (columnCount > 0) {
    console.log("COLUMNS: ", gridNode.gridColumnSizes ?? []);
    const cols = splitGridTemplate(gridNode.gridColumnsSizing);
    classes.push(`grid-cols-[${cols.join("_")}]`);
  }

  if (rowCount > 0) {
    const rows = splitGridTemplate(gridNode.gridRowsSizing);    
    classes.push(`grid-rows-[${rows.join("_")}]`);
  }

  return classes;
};

const getGridTemplateClasses = (node: SceneNode): string[] => {
  return getGridTrackClasses(node);
};

const getFlexDirection = (node: SceneNode, autoLayout: InferredAutoLayoutResult): string => {
  if (autoLayout.layoutMode === "GRID") return getGridTemplateClasses(node).join(" ");
  return autoLayout.layoutMode === "HORIZONTAL" ? "" : "flex-col";
};

const getJustifyContent = (node: InferredAutoLayoutResult): string => {
  switch (node.primaryAxisAlignItems) {
    case undefined:
    case "MIN":
      return "justify-start";
    case "CENTER":
      return "justify-center";
    case "MAX":
      return "justify-end";
    case "SPACE_BETWEEN":
      return "justify-between";
  }
};

const getAlignItems = (node: InferredAutoLayoutResult): string => {
  switch (node.counterAxisAlignItems) {
    case undefined:
    case "MIN":
      return "items-start";
    case "CENTER":
      return "items-center";
    case "MAX":
      return "items-end";
    case "BASELINE":
      return "items-baseline";
  }
};

const getGap = (node: SceneNode, autoLayout: InferredAutoLayoutResult): string =>{
  if(autoLayout.layoutMode === "GRID"){
    const gridNode = node as GridLayoutMixin;
    const colGap = pxToLayoutSize(gridNode.gridColumnGap);
    const rowGap = pxToLayoutSize(gridNode.gridRowGap);
    if(colGap == rowGap && gridNode.gridColumnGap > 0 && gridNode.gridRowGap > 0 && colGap !== "0" && rowGap !== "0"){
      return gridNode.gridColumnGap > 0 && autoLayout.primaryAxisAlignItems !== "SPACE_BETWEEN"
        ? `gap-${colGap}`
        : "";
    }

    let gapClasses = []
    gapClasses.push(gridNode.gridColumnGap > 0 && colGap !== "0" && autoLayout.primaryAxisAlignItems !== "SPACE_BETWEEN"
      ? `gap${gridNode.gridRowCount > 1 ? "-x" : ""}-${colGap}`
      : "");

    gapClasses.push(gridNode.gridRowGap > 0 && rowGap !== "0" && autoLayout.primaryAxisAlignItems !== "SPACE_BETWEEN"
      ? `gap${gridNode.gridRowCount > 1 ? "-y" : ""}-${rowGap}`
      : "");
    return gapClasses.join(" ");
  }
  
  return autoLayout.itemSpacing > 0 && autoLayout.primaryAxisAlignItems !== "SPACE_BETWEEN"
    ? `gap-${pxToLayoutSize(autoLayout.itemSpacing)}`
    : ""
};

const getFlexWrap = (node: InferredAutoLayoutResult): string =>
  node.layoutWrap === "WRAP" ? "flex-wrap" : "";

const getAlignContent = (node: InferredAutoLayoutResult): string => {
  if (node.layoutWrap !== "WRAP") return "";

  switch (node.counterAxisAlignItems) {
    case undefined:
    case "MIN":
      return "content-start";
    case "CENTER":
      return "content-center";
    case "MAX":
      return "content-end";
    case "BASELINE":
      return "content-baseline";
    default:
      return "content-normal";
  }
};

const getDisplay = (
  node: SceneNode,
  autoLayout: InferredAutoLayoutResult,
): string => {
  if (autoLayout.layoutMode === "GRID") {
    const gridNode = node as GridLayoutMixin;
    console.log("[OBJECT GRID]:", gridNode);
    
    return "grid";
  }

  if (node.parent && "layoutMode" in node.parent) {
    if (node.parent.layoutMode === autoLayout.layoutMode) {
      return "flex";
    }
  }

  return "inline-flex";
};

const splitGridTemplate = (input: string): string[] => {
  return input
    .trim()                  // remove leading/trailing spaces
    .replace(/\s+/g, ' ')    // collapse multiple spaces into one
    .split(' ');             // split on the single space
}

export const tailwindAutoLayoutProps = (
  node: SceneNode,
  autoLayout: InferredAutoLayoutResult,
): string => {
  const classes = [
    getDisplay(node, autoLayout),
    getFlexDirection(node, autoLayout),
    getJustifyContent(autoLayout),
    getAlignItems(autoLayout),
    getGap(node, autoLayout),
    getFlexWrap(autoLayout),
    getAlignContent(autoLayout),
  ].filter(Boolean);

  return classes.join(" ");
};
