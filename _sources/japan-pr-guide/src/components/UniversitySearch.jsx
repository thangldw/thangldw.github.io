import { useId, useRef, useState } from "react";
import { countryName, INNOVATIVE_ASIA_SOURCE, innovativeAsiaUniversities, searchInnovativeAsiaUniversities, universityName } from "../data/innovativeAsia";

export function UniversitySearch({ copy, lang, value, onSelect }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const focusOnMount = useRef(false);
  const words = copy.university;
  const hits = searchInnovativeAsiaUniversities(query);
  const official = <a href={INNOVATIVE_ASIA_SOURCE.url} rel="noreferrer" target="_blank">{words.official}</a>;

  function pick(name) {
    focusOnMount.current = true;
    setQuery("");
    onSelect(name);
  }

  // The field and the chosen school replace each other, so keyboard focus moves to whichever appears.
  const focusRef = (node) => {
    if (node && focusOnMount.current) {
      focusOnMount.current = false;
      node.focus({ preventScroll: true });
    }
  };

  if (value) {
    const local = universityName(value, lang);
    return (
      <div className="school chosen">
        <span>{local}<small>{local === value ? "" : `${value}. `}{words.chosen}</small>{value.includes("BUET") ? <small className="school-note">{words.buet}</small> : null}</span>
        <button onClick={() => pick("")} ref={focusRef} type="button">{words.change}</button>
      </div>
    );
  }

  function onKeyDown(event) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      if (hits[active]) pick(hits[active].name);
    } else if (event.key === "Escape") setQuery("");
    else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && hits.length) {
      event.preventDefault();
      const next = (active + (event.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length;
      setActive(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView?.({ block: "nearest" });
    }
  }

  return (
    <div className="school">
      <label htmlFor={`${id}-input`}>{words.label}</label>
      <span className="hint" id={`${id}-hint`}>{words.hint(innovativeAsiaUniversities.length)}. {official}</span>
      <input
        aria-activedescendant={hits[active] ? `${id}-${active}` : undefined}
        aria-autocomplete="list"
        aria-controls={hits.length ? `${id}-list` : undefined}
        aria-describedby={`${id}-hint`}
        aria-expanded={hits.length > 0}
        autoComplete="off"
        id={`${id}-input`}
        onChange={(event) => { setQuery(event.target.value); setActive(0); }}
        onKeyDown={onKeyDown}
        placeholder={words.placeholder}
        ref={focusRef}
        role="combobox"
        type="text"
        value={query}
      />
      <p className="sr-only" role="status">{query.trim() && hits.length ? words.found(hits.length) : ""}</p>
      {hits.length ? (
        <ul aria-label={words.list} id={`${id}-list`} role="listbox">
          {hits.map(({ name, country }, index) => {
            const local = universityName(name, lang);
            return (
              <li aria-selected={index === active} id={`${id}-${index}`} key={name} onClick={() => pick(name)} role="option">
                {local}<small>{local === name ? "" : `${name}, `}{countryName(country, lang)}</small>
              </li>
            );
          })}
        </ul>
      ) : query.trim() ? <p className="school-none" role="status">{words.none}</p> : null}
    </div>
  );
}
