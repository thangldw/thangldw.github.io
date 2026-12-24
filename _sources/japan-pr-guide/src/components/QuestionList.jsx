import { Icon, Moku, Seal } from "../art";
import { isPicked, pointsOf } from "../domain/answers";
import { universityName } from "../data/innovativeAsia";
import { UniversitySearch } from "./UniversitySearch";

export const labelsFor = (copy, question, activity) => (question.id === "income" && activity === "c" ? copy.incomeC : copy.q[question.id].o);

function answerText(copy, lang, answers, question) {
  if (!answers.seen.includes(question.id)) return copy.ui.unanswered;
  const labels = labelsFor(copy, question, answers.activity);
  const chosen = question.options.filter((option) => isPicked(answers, question, option));
  return chosen.map((option) => (option === "innovativeAsiaManual" ? universityName(answers.factors.innovativeAsiaUniversity, lang) : labels[option][0])).join(", ") || copy.ui.nothing;
}

/** One question open at a time; every row shows its answer and the points it earns. */
export function QuestionList({ copy, lang, answers, result, questions, asks = {}, open, onOpen, onPick, onUniversity, onDone, stamped }) {
  return questions.map((question, index) => {
    const { id, many, options } = question;
    const words = copy.q[id];
    const isOpen = open === id;
    const points = pointsOf(question, result);
    const labels = labelsFor(copy, question, answers.activity);
    return (
      <div className={isOpen ? "question open" : "question"} data-question={id} key={id}>
        <button aria-expanded={isOpen} className="question-head" onClick={() => onOpen(isOpen ? null : id)} type="button">
          <Icon id={id} />
          <span className="question-text">
            <b>{isOpen ? asks[id] || words.ask : words.name}</b>
            {isOpen ? (words.hint ? <small>{words.hint}</small> : null) : <small>{answerText(copy, lang, answers, question)}</small>}
          </span>
          {points ? (
            <span className={stamped === id ? "mark fresh" : "mark"}>
              <Seal label={copy.ui.plus(points)} points={points} tone={index} />
              {stamped === id ? <><Moku /><i aria-hidden="true">{copy.ui.stamp}</i></> : null}
            </span>
          ) : id !== "activity" && answers.seen.includes(id) ? <span className="mark none">0</span> : null}
        </button>
        {isOpen ? (
          <>
            <div className={many ? "options many" : "options"}>
              {options.map((option) => (option === "innovativeAsiaManual" ? (
                <UniversitySearch copy={copy} key={option} lang={lang} onSelect={onUniversity} value={answers.factors.innovativeAsiaUniversity} />
              ) : (
                <button aria-pressed={isPicked(answers, question, option)} className="option" key={option} onClick={() => onPick(question, option)} type="button">
                  <span>{labels[option][0]}{labels[option][1] ? <small>{labels[option][1]}</small> : null}</span>
                </button>
              )))}
            </div>
            {many ? <button className="done" onClick={() => onDone(question)} type="button">{options.some((option) => isPicked(answers, question, option)) ? copy.ui.done : copy.ui.noneApply}</button> : null}
          </>
        ) : null}
      </div>
    );
  });
}
