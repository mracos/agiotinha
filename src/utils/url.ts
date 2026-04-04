import { System } from "../calculators/types";

export interface UrlState {
  tab: "simulador" | "comparativo" | "glossario";
  principal: number;
  rate: number;
  term: number;
  system: System;
  period: "mensal" | "anual";
}

const DEFAULTS: UrlState = {
  tab: "simulador",
  principal: 50000,
  rate: 1.5,
  term: 24,
  system: "price",
  period: "mensal",
};

export function readUrl(): UrlState {
  const params = new URLSearchParams(window.location.search);
  return {
    tab: (params.get("tab") as UrlState["tab"]) || DEFAULTS.tab,
    principal: Number(params.get("valor")) || DEFAULTS.principal,
    rate: Number(params.get("taxa")) || DEFAULTS.rate,
    term: Number(params.get("prazo")) || DEFAULTS.term,
    system: (params.get("sistema") as System) || DEFAULTS.system,
    period: (params.get("periodo") as UrlState["period"]) || DEFAULTS.period,
  };
}

export function writeUrl(state: UrlState): void {
  const params = new URLSearchParams();
  params.set("tab", state.tab);
  params.set("valor", String(state.principal));
  params.set("taxa", String(state.rate));
  params.set("prazo", String(state.term));
  params.set("sistema", state.system);
  params.set("periodo", state.period);
  const url = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", url);
}

export function getShareUrl(state: UrlState): string {
  const params = new URLSearchParams();
  params.set("tab", state.tab);
  params.set("valor", String(state.principal));
  params.set("taxa", String(state.rate));
  params.set("prazo", String(state.term));
  params.set("sistema", state.system);
  params.set("periodo", state.period);
  return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
}
