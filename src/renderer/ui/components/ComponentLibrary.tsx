import React, { useMemo, useState } from "react";
import { makeId } from "../../../shared/id";
import { useStore } from "../../state/store";
import type { AnyNode } from "../../model/types";

type LibraryItem = {
  id: string;
  label: string;
  icon: string;
  category: "Layout" | "Content" | "Forms" | "Media";
  build: () => AnyNode;
};

const ITEMS: LibraryItem[] = [
  {
    id: "section",
    label: "Section",
    icon: "▭",
    category: "Layout",
    build: () => ({
      id: makeId(),
      type: "section",
      props: { id: "section", background: "plain", paddingY: 44 },
      children: [],
    } as any),
  },
  {
    id: "columns",
    label: "Colonnes",
    icon: "▦",
    category: "Layout",
    build: () => ({
      id: makeId(),
      type: "columns",
      props: { columns: 2, gap: 16 },
      children: [],
    } as any),
  },
  {
    id: "heading",
    label: "Titre",
    icon: "T",
    category: "Content",
    build: () => ({
      id: makeId(),
      type: "text",
      props: { tag: "h2", text: "Titre section", align: "left" },
    } as any),
  },
  {
    id: "text",
    label: "Texte",
    icon: "¶",
    category: "Content",
    build: () => ({
      id: makeId(),
      type: "text",
      props: { tag: "p", text: "Paragraphe descriptif…", align: "left" },
    } as any),
  },
  {
    id: "card",
    label: "Card",
    icon: "▢",
    category: "Content",
    build: () => ({
      id: makeId(),
      type: "card",
      props: { title: "Card", body: "Texte de contenu" },
    } as any),
  },
  {
    id: "button",
    label: "Bouton",
    icon: "⟡",
    category: "Content",
    build: () => ({
      id: makeId(),
      type: "button",
      props: { label: "CTA", href: "#", variant: "solid", align: "left" },
    } as any),
  },
  {
    id: "image",
    label: "Image",
    icon: "🖼",
    category: "Media",
    build: () => ({
      id: makeId(),
      type: "image",
      props: { src: "https://picsum.photos/800/420", alt: "Image", width: 800, rounded: true },
    } as any),
  },
  {
    id: "form",
    label: "Formulaire",
    icon: "⌁",
    category: "Forms",
    build: () => ({
      id: makeId(),
      type: "form",
      props: { submitLabel: "Envoyer" },
      children: [],
    } as any),
  },
  {
    id: "input",
    label: "Input",
    icon: "▣",
    category: "Forms",
    build: () => ({
      id: makeId(),
      type: "input",
      props: { label: "Champ", name: "field", required: false, kind: "text" },
    } as any),
  },
];

export default function ComponentLibrary() {
  const spec = useStore((s) => s.spec);
  const selectedId = useStore((s) => s.selectedId);
  const addChildNode = useStore((s) => s.addChildNode);
  const notify = useStore((s) => s.notify);

  const [search, setSearch] = useState("");
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [recents, setRecents] = useState<string[]>([]);

  const parentId = selectedId ?? spec?.rootId;

  function add(node: AnyNode, sourceId: string) {
    if (!spec || !parentId) {
      notify("Aucun projet", "Créez ou ouvrez un projet.");
      return;
    }
    const canHaveChildren = (nodeId: string) => {
      const parent = spec.nodes[nodeId] as any;
      return ["section", "columns", "form"].includes(parent?.type);
    };

    const parentMap = new Map<string, string>();
    for (const n of Object.values(spec.nodes) as any[]) {
      (n.children ?? []).forEach((cid: string) => parentMap.set(cid, n.id));
    }

    let targetId = parentId;
    if (!canHaveChildren(targetId)) {
      let cur: string | undefined = targetId;
      while (cur && !canHaveChildren(cur)) {
        cur = parentMap.get(cur);
      }
      targetId = cur ?? spec.rootId;
    }

    addChildNode(targetId, node);
    setRecents((prev) => [sourceId, ...prev.filter((id) => id !== sourceId)].slice(0, 6));
    notify("Composant ajouté", node.type);
  }

  const filtered = useMemo(() => {
    if (!search.trim()) return ITEMS;
    const q = search.toLowerCase();
    return ITEMS.filter((item) => item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q));
  }, [search]);

  const grouped = useMemo(() => {
    const map: Record<string, LibraryItem[]> = { Layout: [], Content: [], Forms: [], Media: [] };
    filtered.forEach((item) => map[item.category].push(item));
    return map;
  }, [filtered]);

  const toggleFav = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const onKeyAdd = (e: React.KeyboardEvent<HTMLDivElement>, item: LibraryItem) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    add(item.build(), item.id);
  };

  return (
    <div className="libraryWrap">
      <input
        className="librarySearch"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Rechercher un composant..."
      />

      {recents.length > 0 ? (
        <div className="librarySection">
          <div className="libraryTitle">Récents</div>
          <div className="libraryGrid">
            {recents.map((id) => {
              const item = ITEMS.find((i) => i.id === id);
              if (!item) return null;
              return (
                <div
                  key={`recent-${id}`}
                  className="libraryItem"
                  role="button"
                  tabIndex={0}
                  onClick={() => add(item.build(), item.id)}
                  onKeyDown={(e) => onKeyAdd(e, item)}
                >
                  <span className="libraryIcon">{item.icon}</span>
                  <span className="libraryLabel">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="librarySection">
          <div className="libraryTitle">{category}</div>
          <div className="libraryGrid">
            {items.map((item) => (
              <div
                key={item.id}
                className="libraryItem"
                role="button"
                tabIndex={0}
                onClick={() => add(item.build(), item.id)}
                onKeyDown={(e) => onKeyAdd(e, item)}
              >
                <span className="libraryIcon">{item.icon}</span>
                <span className="libraryLabel">{item.label}</span>
                <button
                  type="button"
                  className={`favIcon ${favorites.has(item.id) ? "active" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFav(item.id);
                  }}
                  aria-label={favorites.has(item.id) ? "Retirer des favoris" : "Ajouter aux favoris"}
                >
                  {favorites.has(item.id) ? "★" : "☆"}
                </button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
