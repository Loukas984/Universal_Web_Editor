export type Breakpoint = "mobile" | "tablet" | "desktop";

export type StyleTokenSet = {
  colors: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    brand: string;
    brand2: string;
  };
  typography: {
    fontFamily: string;
    h1: { size: number; weight: number; lineHeight: number };
    h2: { size: number; weight: number; lineHeight: number };
    body: { size: number; weight: number; lineHeight: number };
    small: { size: number; weight: number; lineHeight: number };
  };
  radius: { sm: number; md: number; lg: number };
  spacing: { xs: number; sm: number; md: number; lg: number; xl: number };
  grid: { maxWidth: number; gutter: number };
};

export type NodeBase = {
  id: string;
  type: string;
  name?: string;
  children?: string[];
};

export type SectionNode = NodeBase & {
  type: "section";
  props: { id?: string; background?: string; paddingY?: number };
};

export type ColumnsNode = NodeBase & {
  type: "columns";
  props: { columns: number; gap?: number };
};

export type TextNode = NodeBase & {
  type: "text";
  props: { tag: "p" | "h1" | "h2" | "h3" | "span"; text: string; align?: "left" | "center" | "right" };
};

export type ButtonNode = NodeBase & {
  type: "button";
  props: { label: string; href?: string; variant?: "solid" | "outline"; align?: "left" | "center" | "right" };
};

export type ImageNode = NodeBase & {
  type: "image";
  props: { src: string; alt: string; width?: number; rounded?: boolean };
};

export type CardNode = NodeBase & {
  type: "card";
  props: { title: string; body: string };
};

export type FormNode = NodeBase & {
  type: "form";
  props: { submitLabel: string };
};

export type InputNode = NodeBase & {
  type: "input";
  props: { label: string; name: string; required?: boolean; kind?: "text" | "email" };
};

export type AnyNode =
  | SectionNode
  | ColumnsNode
  | TextNode
  | ButtonNode
  | ImageNode
  | CardNode
  | FormNode
  | InputNode;

export type ResponsiveStyle = {
  base?: Record<string, string | number | boolean>;
  mobile?: Record<string, string | number | boolean>;
  tablet?: Record<string, string | number | boolean>;
  desktop?: Record<string, string | number | boolean>;
};

export type PageSpec = {
  schemaVersion: 1;
  meta: { name: string; lang: string; title: string; description: string };
  tokens: StyleTokenSet;
  rootId: string;
  nodes: Record<string, AnyNode>;
  styles: Record<string, ResponsiveStyle>; // nodeId -> style overrides
};
