// js/render.js
import { h } from "./ui.js";
import { parseContent } from "./content.js";
import { SUBJECT_LABELS } from "../shared/normalize.js";

const MATH = {
  delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }],
  throwOnError: false,
};

export function renderQuestions(list, container, { start = 0, limit = 10, append = false, solutions = {} } = {}) {
  const stage = document.createElement("div");
  const end = Math.min(start + limit, list.length);
  for (let i = start; i < end; i++) stage.append(createCard(list[i], solutions[list[i].id]));
  renderMathInElement(stage, MATH);       // render only this detached batch
  const frag = document.createDocumentFragment();
  frag.append(...stage.childNodes);       // commit the whole batch in one DOM write
  if (append) container.append(frag);
  else container.replaceChildren(frag);
  return end;
}

function createCard(q, solution) {
  const body = h("div", { className: "q__body" });
  for (const part of parseContent(q.text)) {
    body.append(part.type === "text"
      ? h("p", { textContent: part.value })            // textContent, never innerHTML
      : h("img", { src: part.src, loading: "lazy", alt: `Figure for question ${q.no}` }));
  }

  const subjectLabel = SUBJECT_LABELS[q.subject] ?? "Other";
  const foot = h("div", { className: "q__foot" }, h("span", { className: "chip" }, subjectLabel));
  if (q.tags.length > 1) {
    foot.append(h("details", { className: "q__tags" },
      h("summary", {}, `Seen in ${q.tags.length} exams`),
      h("p", {}, q.tags.join(" · "))));
  }
  if (solution) {
    const disclosure = h("details", { className: "q__solution" }, h("summary", {}, "View solution"));
    disclosure.addEventListener("toggle", () => {
      if (!disclosure.open || disclosure.dataset.rendered) return;
      const solutionBody = h("div", { className: "q__solution-body" },
        ...solution.steps.map(step => h("p", { textContent: step })));
      if (solution.sourcePages?.length) {
        solutionBody.append(h("p", { className: "q__solution-source", textContent: `Translated from the Bangla solution booklet · PDF page${solution.sourcePages.length > 1 ? "s" : ""} ${solution.sourcePages.join(", ")}` }));
      }
      renderMathInElement(solutionBody, MATH);
      disclosure.append(solutionBody);
      disclosure.dataset.rendered = "true";
    });
    foot.append(disclosure);
  }

  return h("article", { className: "q", id: q.id },
    h("span", { className: "q__no" }, String(q.no)),
    h("div", { className: "q__main" }, body, foot));
}
