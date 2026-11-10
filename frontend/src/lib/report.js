export const REPORT_EVENT = "bv-report";

export function openReport(target) {
  window.dispatchEvent(new CustomEvent(REPORT_EVENT, { detail: target }));
}
