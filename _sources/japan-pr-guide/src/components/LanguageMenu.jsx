import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LANGUAGES } from "../i18n";

const CODES = { vi: "VI", en: "EN", zh: "CN" };

/** The site's single language button, placed in the shared header (#langSlot), with this tool's three languages. */
export function LanguageMenu({ lang, label, onChange }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const toggle = useRef(null);
  const slot = document.getElementById("langSlot");

  useEffect(() => {
    if (!open) return undefined;
    const outside = (event) => { if (!box.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const close = () => { setOpen(false); toggle.current?.focus(); };
  function onKeyDown(event) {
    if (event.key === "Escape" && open) close();
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setOpen(true);
    const step = event.key === "ArrowDown" ? 1 : -1;
    window.requestAnimationFrame(() => {
      const options = [...box.current.querySelectorAll(".lang-list button")];
      const at = options.indexOf(document.activeElement);
      options[at < 0 ? 0 : (at + step + options.length) % options.length]?.focus();
    });
  }

  const name = LANGUAGES.find(({ code }) => code === lang).label;
  const menu = (
    <div aria-label={label} className="locale-switch" onBlur={(event) => { if (event.relatedTarget && !box.current.contains(event.relatedTarget)) setOpen(false); }} onKeyDown={onKeyDown} ref={box} role="group">
      <button aria-controls="langList" aria-expanded={open} aria-label={`${CODES[lang]}, ${name}`} className="lang-toggle" onClick={() => setOpen(!open)} ref={toggle} type="button">{CODES[lang]}</button>
      <div className="lang-list" hidden={!open} id="langList">
        {LANGUAGES.map(({ code, label: text, htmlLang }) => <button aria-pressed={code === lang} key={code} lang={htmlLang} onClick={() => { onChange(code); close(); }} type="button">{text}</button>)}
      </div>
    </div>
  );
  return slot ? createPortal(menu, slot) : menu;
}
