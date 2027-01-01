import { renderToStaticMarkup } from "react-dom/server";
import { Moku } from "./art";
import { Guide } from "./components/Guide";
import { languageOf } from "./i18n";

export { addressOf, LANGUAGES } from "./i18n";

/** What a language's HTML holds before the app starts: the same title, greeting and answers the app then shows. */
export function staticPage(code) {
  const { copy } = languageOf(code);
  return renderToStaticMarkup(
    <div className="moku-app">
      <div className="page-top"><header className="hero">
        <h1 className="page-title">{copy.ui.heading}</h1>
        <div className="speech"><Moku /><p className="page-lead">{copy.say.hello}</p></div>
      </header></div>
      <div className="app-space" />
      <Guide copy={copy} lang={code} />
      <p className="legal">{copy.ui.legal}</p>
    </div>,
  );
}
