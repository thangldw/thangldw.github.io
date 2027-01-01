import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

vi.mock("./domain/historical", async (importOriginal) => ({ ...await importOriginal(), ASSESSMENT_DATE: "2026-12-24" }));

const score = () => screen.getByTestId("score").textContent;
const row = (id) => document.querySelector(`[data-question="${id}"]`);
const start = (address = "/?lang=en") => {
  window.history.replaceState(null, "", address);
  const user = userEvent.setup();
  render(<App />);
  return user;
};
const button = (name) => screen.getByRole("button", { name });
const language = async (user, name) => { await user.click(document.querySelector(".lang-toggle")); await user.click(button(name)); };
const openRow = (user, id) => user.click(row(id).querySelector(".question-head"));
const pick = async (user, id, name) => {
  if (!row(id).classList.contains("open")) await openRow(user, id);
  await user.click(within(row(id)).getByRole("button", { name }));
};
const goTo = async (user, name) => {
  await user.click(within(screen.getByRole("navigation", { name: "Stages" })).getByRole("link", { name }));
  await waitFor(() => expect(screen.getByRole("heading", { level: 1, name })).toBeInTheDocument());
};
const setDate = (value) => fireEvent.change(screen.getByLabelText("Planned filing date"), { target: { value } });

beforeEach(() => { window.scrollTo = vi.fn(); });

describe("languages", () => {
  it.each([["vi", "Bạn muốn xin gì?", "vi"], ["en", "What are you applying for?", "en"], ["zh", "您想申请什么？", "zh-Hans"]])("shows one language at a time: %s", (lang, ask, tag) => {
    start(`/?lang=${lang}`);
    expect(screen.getByText(ask)).toBeVisible();
    expect(document.documentElement.lang).toBe(tag);
    expect(document.title).toContain("Japan Kodo & PR Guide");
  });

  it("switches language without losing answers or the stage, and remembers it in the address", async () => {
    const user = start();
    await user.click(button("Try a sample profile"));
    await goTo(user, "Prepare");
    await language(user, "中文");
    expect(screen.getByRole("heading", { level: 1, name: "准备材料" })).toBeInTheDocument();
    expect(score()).toBe("75");
    expect(window.location.pathname + window.location.search).toBe("/japan-pr-guide/zh/");
    expect(window.location.hash).toBe("#prepare");
  });
});

describe("scoring", () => {
  it("starts empty, with one question open, and does not call the missing salary too low", async () => {
    const user = start();
    expect(score()).toBe("0");
    expect(document.querySelectorAll(".question.open")).toHaveLength(1);
    await goTo(user, "Prepare");
    expect(screen.getByRole("heading", { name: "You need 70 more points to reach 70" })).toBeInTheDocument();
  });

  it("stamps the points and moves on to the next unanswered question", async () => {
    const user = start();
    await pick(user, "activity", /Specialised or technical/);
    await waitFor(() => expect(row("degree")).toHaveClass("open"), { timeout: 2000 });
    await pick(user, "degree", /^Master's/);
    expect(score()).toBe("20");
    expect(within(row("degree")).getByRole("img", { name: "plus 20 points" })).toBeInTheDocument();
    await waitFor(() => expect(row("experience")).toHaveClass("open"), { timeout: 2000 });
    await waitFor(() => expect(row("experience").querySelector(".question-head")).toHaveFocus());
  });

  it("explains a salary under 3 million yen", async () => {
    const user = start();
    await user.click(button("Try a sample profile"));
    await pick(user, "income", "Under ¥3 million");
    expect(screen.getByRole("banner")).toHaveTextContent("at least ¥3 million a year");
    await goTo(user, "Prepare");
    expect(screen.getByRole("heading", { name: "The salary is below the minimum" })).toBeInTheDocument();
  });

  it("finds a partner university by keyboard and can change it", async () => {
    const user = start("/?lang=vi");
    await openRow(user, "uni");
    await user.type(screen.getByRole("combobox"), "bach khoa");
    expect(screen.getAllByRole("option")).toHaveLength(2);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(score()).toBe("10");
    expect(button("Đổi trường")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(score()).toBe("0");
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.type(screen.getByRole("combobox"), "tokyo");
    expect(screen.getByText(/Không có trong danh sách đối tác/)).toBeVisible();
  });

  it("clears everything", async () => {
    const user = start();
    await user.click(button("Try a sample profile"));
    await user.click(button("Clear and start over"));
    expect(score()).toBe("0");
    expect(row("activity")).toHaveClass("open");
  });
});

describe("purposes", () => {
  it("asks about the past only for permanent residence", async () => {
    const user = start();
    const stages = () => within(screen.getByRole("navigation", { name: "Stages" })).getAllByRole("link").map((link) => link.textContent);
    expect(stages()).toEqual(["Count points", "Prepare"]);
    await user.click(button(/^Permanent residence/));
    expect(stages()).toEqual(["Count points", "Look back", "Prepare"]);
  });

  it("lists the documents for HSP 1 in Japan and from abroad", async () => {
    const user = start();
    await user.click(button("Try a sample profile"));
    await goTo(user, "Prepare");
    expect(screen.getByRole("checkbox", { name: /Application to change status/ })).toBeInTheDocument();
    await user.click(button("I'm abroad"));
    expect(screen.queryByRole("checkbox", { name: /Application to change status/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: /Certificate of Eligibility/ }));
    expect(screen.getByText(/^1 of \d+ ready$/)).toBeInTheDocument();
    expect(document.querySelectorAll(".print-sheet .ticked")).toHaveLength(1);
  });

  it("offers the three-year route when 80 points were missed a year ago", async () => {
    const user = start();
    await user.click(button(/^Permanent residence/));
    await user.click(button("Try a sample profile"));
    await pick(user, "japanese", /JLPT N2/);
    expect(score()).toBe("85");
    await goTo(user, "Look back");
    expect(screen.getByRole("heading", { name: "Your points on 24 Dec 2025" })).toBeInTheDocument();
    expect(screen.getByText(/Still missing/)).toBeVisible();
    await pick(user, "age", "30 to 34");
    await pick(user, "experience", "5 to 6 years");
    await pick(user, "income", "¥5 million");
    // 20 master's + 10 experience + 10 age + 15 salary + 10 partner university + 10 N2
    expect(score()).toBe("75");
    await user.click(button("Check the 3-year route"));
    expect(screen.getByRole("heading", { name: "Your points on 24 Dec 2023" })).toBeInTheDocument();
    // Answers belong to their own date, so the new date is asked again.
    expect(screen.getByText(/Still missing/)).toBeVisible();
  });

  it("follows the filing date: leap day, invalid typing and the April 2027 change", async () => {
    const user = start();
    await user.click(button(/^Permanent residence/));
    await user.click(button("Try a sample profile"));
    await goTo(user, "Look back");
    setDate("2028-02-29");
    expect(screen.getByRole("heading", { name: "Your points on 28 Feb 2025" })).toBeInTheDocument();
    setDate("");
    expect(screen.getByRole("heading", { name: "Your points on 28 Feb 2025" })).toBeInTheDocument();
    setDate("2027-03-31");
    await goTo(user, "Prepare");
    expect(screen.getAllByText(/a 3-year residence card is still accepted/)[0]).toBeInTheDocument();
    setDate("2027-04-01");
    expect(screen.getAllByText(/a 3-year card is accepted only if/)[0]).toBeInTheDocument();
  });

  it("warns that points must hold between the two dates", async () => {
    const user = start();
    await user.click(button(/^Permanent residence/));
    await goTo(user, "Look back");
    await user.click(screen.getByRole("checkbox", { name: "Your salary went down" }));
    expect(screen.getByText(/You need 70 points the whole time/)).toBeVisible();
  });
});

describe("permanent residence conditions", () => {
  const item = (id) => document.querySelector(`[data-requirement="${id}"]`);
  const answer = (user, id, name) => user.click(within(item(id)).getByRole("button", { name }));
  const open = async (address) => {
    const user = start(address);
    await user.click(button(/^Permanent residence/));
    await goTo(user, "Prepare");
    return user;
  };

  it("starts unanswered, not missing, and applies the new rules by filing date", async () => {
    const user = await open();
    expect(item("points")).toHaveTextContent("Not answered");
    expect(item("duties")).toHaveTextContent("Not answered");
    expect(item("pension")).toHaveTextContent("Not yet in force");
    expect(item("household")).toHaveTextContent("does not say whether");
    setDate("2027-04-01");
    expect(item("pension")).toHaveTextContent("Judge yourself");
    expect(item("japanese")).toHaveTextContent("Exempt");
    await user.click(screen.getByText("Before and after 1 Apr 2027: 5 items differ"));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(6);
  });

  it("asks HSP holders for no past points table", async () => {
    const user = await open();
    expect(screen.getByRole("checkbox", { name: /years before filing/ })).toBeInTheDocument();
    await user.click(button("HSP (Kodo)"));
    expect(screen.queryByRole("checkbox", { name: /years before filing/ })).not.toBeInTheDocument();
  });

  it("keeps the answers across languages, prints them and clears them", async () => {
    const user = await open();
    await answer(user, "duties", "Yes");
    expect(item("duties")).toHaveTextContent("Met");
    expect(document.querySelector(".print-requirements")).toHaveTextContent("Met Tax, pension, insurance");
    await language(user, "中文");
    expect(item("duties")).toHaveTextContent("已满足");
    await language(user, "English");
    await user.click(button("‹ Edit my answers"));
    await user.click(button("Try a sample profile"));
    await user.click(button("Clear and start over"));
    await goTo(user, "Prepare");
    expect(item("duties")).toHaveTextContent("Not answered");
  });

  it("reports short points as missing even when the past check is complete", async () => {
    const user = start();
    await user.click(button(/^Permanent residence/));
    await user.click(button("Try a sample profile"));
    await goTo(user, "Look back");
    await pick(user, "age", "30 to 34");
    await pick(user, "experience", "5 to 6 years");
    await pick(user, "income", "¥5 million");
    await user.click(button("‹ Edit my answers"));
    await pick(user, "income", "¥3 million");
    await goTo(user, "Prepare");
    expect(item("points")).toHaveTextContent("Not met");
  });

  it("asks the transition questions only for a 3-year card from April 2027", async () => {
    const user = await open();
    await answer(user, "card", "3 years");
    expect(item("card")).toHaveTextContent("Met");
    setDate("2027-04-01");
    for (const name of [/31 Mar 2027/, /first filing/]) await user.click(within(screen.getByRole("group", { name })).getByRole("button", { name: "Yes" }));
    expect(item("card")).toHaveTextContent("Judge yourself");
  });
});

describe("printing and navigation", () => {
  it("names the PDF after the purpose and date, then restores the title", async () => {
    const user = start();
    await goTo(user, "Prepare");
    window.print = vi.fn();
    await user.click(button("Print or save as PDF"));
    expect(window.print).toHaveBeenCalledOnce();
    const title = document.title;
    act(() => window.dispatchEvent(new Event("beforeprint")));
    expect(document.title).toBe("Checklist-Kodo-1-2026-12-24");
    act(() => window.dispatchEvent(new Event("afterprint")));
    expect(document.title).toBe(title);
  });

  it("says so when the browser cannot print", async () => {
    const user = start();
    await goTo(user, "Prepare");
    window.print = undefined;
    await user.click(button("Print or save as PDF"));
    expect(screen.getByText(/This browser cannot print/)).toBeVisible();
  });

  it("stays on the stage when the skip link changes the address", async () => {
    const user = start();
    await goTo(user, "Prepare");
    window.location.hash = "root";
    await new Promise((resolve) => { setTimeout(resolve, 20); });
    expect(screen.getByRole("heading", { level: 1, name: "Prepare" })).toBeInTheDocument();
  });
});
