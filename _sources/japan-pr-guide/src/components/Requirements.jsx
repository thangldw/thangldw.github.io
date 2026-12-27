import { APRIL_2027, RULES_CHECKED } from "../domain/requirements";
import { SOURCES } from "../domain/policy";
import { Choice, DateField } from "./parts";

const YES_NO = ["yes", "no"];

/** The answers each condition asks for, in the order shown. */
function asksFor(id, facts, filing) {
  if (["duties", "notices", "record", "absence"].includes(id)) return [[id, YES_NO]];
  if (id === "household") return [["household", ["1", "2", "3", "4", "5"]]];
  if (id === "pension") return [["assets", YES_NO]];
  if (id === "children") return [["children", ["none", "enrolled", "notEnrolled"]]];
  if (id !== "card") return [];
  const transition = facts.card === "3" && filing >= APRIL_2027;
  return [["card", ["5", "3", "short"]], ...(transition ? [["held", YES_NO], ["first", YES_NO]] : [])];
}

export function Requirements({ copy, items, changes, facts, onFact, filing, onFiling }) {
  const words = copy.check;
  const status = (id) => <span className={`status ${id}`}>{words.status[id]}</span>;
  return (
    <div className="card requirements">
      <h2>{words.title}</h2>
      <p className="soft">{words.intro}</p>
      <div className="controls"><DateField label={copy.past.filing} onChange={onFiling} value={filing} /></div>
      <details className="compare">
        <summary>{words.compare.title(changes.length)}</summary>
        <p className="soft">{words.compare.note}</p>
        <table>
          <thead><tr><th scope="col">{words.compare.item}</th><th scope="col">{words.compare.before}</th><th scope="col">{words.compare.after}</th></tr></thead>
          <tbody>{changes.map(({ id, before, after }) => <tr key={id}><th scope="row">{words.items[id][0]}</th><td>{status(before)}</td><td>{status(after)}</td></tr>)}</tbody>
        </table>
      </details>
      <ul>
        {items.map(({ id, status: state, from, note }) => {
          const [name, detail] = words.items[id];
          return (
            <li data-requirement={id} key={id}>
              <p className="requirement-head"><b>{name}</b>{status(state)}</p>
              {from ? <small className="from">{words.from(copy.date(from))}</small> : null}
              <small>{detail}</small>
              {note ? <small>{words.notes[note]}</small> : null}
              {id === "household" && facts.household ? <small>{words.household(facts.household)}</small> : null}
              {asksFor(id, facts, filing).map(([key, options]) => (
                <div className="ask" key={key}>
                  <span>{words.asks[key]}</span>
                  <Choice label={words.asks[key]} onChange={(value) => onFact(key, value)} options={options.map((value) => [value, words.answers[key]?.[value] ?? words.answers.yesNo[value] ?? value])} value={facts[key]} />
                </div>
              ))}
            </li>
          );
        })}
      </ul>
      <p className="soft small sourced"><a href={SOURCES.guideline} rel="noreferrer" target="_blank">{copy.ui.source}</a><span>{copy.ui.checked(copy.date(RULES_CHECKED))}</span></p>
    </div>
  );
}
