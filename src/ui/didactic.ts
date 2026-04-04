import { EXPLANATIONS } from "../utils/didactic";

export function renderExplanation(key: string): string {
  const exp = EXPLANATIONS[key];
  if (!exp) return "";

  return `
    <div class="explicacao">
      <button class="explicacao-toggle" data-key="${key}">
        [?] ${exp.titulo}
      </button>
      <div class="explicacao-content" id="exp-${key}" hidden>
        <p>${exp.texto}</p>
      </div>
    </div>
  `;
}

export function setupDidacticToggles(): void {
  document.querySelectorAll(".explicacao-toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = (btn as HTMLButtonElement).dataset.key;
      if (!key) return;
      const content = document.getElementById(`exp-${key}`);
      if (!content) return;
      const isHidden = content.hasAttribute("hidden");
      if (isHidden) {
        content.removeAttribute("hidden");
      } else {
        content.setAttribute("hidden", "");
      }
      btn.classList.toggle("active", isHidden);
    });
  });
}
