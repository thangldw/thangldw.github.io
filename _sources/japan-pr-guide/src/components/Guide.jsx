import { addressOf, LANGUAGES } from "../i18n";

/** Short answers below the tool. Also written into each language's HTML by scripts/release-pages.mjs, for search engines. */
export function Guide({ copy, lang, onLanguage }) {
  const { title, items, others } = copy.guide;
  return (
    <section className="guide">
      <h2>{title}</h2>
      <div className="guide-items">
        {items.map(([question, ...answers]) => <div key={question}><h3>{question}</h3>{answers.map((text) => <p key={text}>{text}</p>)}</div>)}
      </div>
      <p className="guide-languages">{others}{LANGUAGES.filter(({ code }) => code !== lang).map(({ code, label, htmlLang }) => (
        <a href={addressOf(code)} hrefLang={htmlLang} key={code} lang={htmlLang} onClick={onLanguage ? (event) => { event.preventDefault(); onLanguage(code); window.scrollTo({ top: 0 }); } : undefined}>{label}</a>
      ))}</p>
    </section>
  );
}
