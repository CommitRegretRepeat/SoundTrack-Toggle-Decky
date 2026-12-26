import { definePlugin } from "@decky/api";
import { PanelSection, PanelSectionRow, ToggleField, afterPatch, findModuleExport, getGamepadNavigationTrees, type Patch } from "@decky/ui";
import { useState } from "react";

const pref = "decky.soundtrack-toggle.hidden.v1";
const tabId = "quickaccess_tab_7";

export default definePlugin(() => {
  let hidden = true;
  try { hidden = localStorage.getItem(pref) !== "false"; } catch {}
  let active = true;
  const styles = new Map<Document, HTMLStyleElement>();
  const manager = window.g_PopupManager;
  let nav: Patch | undefined;

  function attach(doc?: Document) {
    if (!active || !hidden || !doc?.head || styles.get(doc)?.isConnected) return;
    const style = doc.createElement("style");
    style.textContent = "#" + tabId + " { display: none !important; }";
    doc.head.appendChild(style);
    styles.set(doc, style);
  }

  function sync() {
    if (!hidden || !active) {
      styles.forEach(style => style.remove());
      styles.clear();
      nav?.unpatch();
      nav = undefined;
      return;
    }
    attach(document);
    for (const popup of manager?.m_mapPopups?.values() ?? []) {
      try { attach(popup.m_popup?.document); } catch {}
    }
    // Reject only this tab as a focus candidate. Steam still chooses the next one.
    try {
      const trees = getGamepadNavigationTrees?.() ?? [];
      for (const tree of trees) attach(tree?.Root?.Element?.ownerDocument);
      const valid = (p: any) => typeof p?.FindNextFocusableChildInDirection === "function" &&
        typeof p.FindFocusableNode === "function";
      const root = trees.find((tree: any) => valid(tree?.Root))?.Root;
      const proto = root && valid(Object.getPrototypeOf(root)) ? Object.getPrototypeOf(root)
        : findModuleExport?.(candidate => valid(candidate?.prototype))?.prototype;
      if (proto && !nav) nav = afterPatch(proto, "FindFocusableNode", (_, result) =>
        active && hidden && result?.m_element?.id === tabId ? null : result);
    } catch (err) { console.warn("Soundtrack Toggle navigation unavailable", err); }
  }

  function onOpen(popup?: { m_popup: Window }) {
    try { attach(popup?.m_popup?.document); } catch {}
  }
  const opened = manager?.AddPopupCreatedCallback?.(onOpen);
  const closed = manager?.AddPopupDestroyedCallback?.(popup => {
    for (const [doc, style] of styles) {
      if (doc !== document && (!doc.defaultView || doc.defaultView.closed ||
          doc.defaultView === popup?.m_popup)) {
        style.remove();
        styles.delete(doc);
      }
    }
  });
  sync();

  function Settings() {
    const [checked, setChecked] = useState(hidden);
    const [failed, setFailed] = useState(false);
    return <PanelSection><PanelSectionRow>
      <ToggleField label="Hide Soundtracks" checked={checked}
        description={failed ? "Setting applied for this session only." : "Only affects the Quick Access Menu."}
        onChange={value => {
          if (!active || hidden === value) return;
          hidden = value;
          sync();
          setChecked(value);
          try { localStorage.setItem(pref, String(value)); setFailed(false); }
          catch { setFailed(true); }
        }}/>
    </PanelSectionRow></PanelSection>;
  }

  return {
    name: "Soundtrack Toggle",
    icon: <svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor">
      <path d="M9 4l12-2v14a4 3.5 0 1 1-2-3V7L11 8.4V18a4 3.5 0 1 1-2-3Z"/>
    </svg>,
    content: <Settings/>,
    onDismount() {
      active = false;
      opened?.Unregister();
      closed?.Unregister();
      sync();
    }
  };
});
