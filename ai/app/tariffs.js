// Which button a plan card gets, and which plan the visitor chose before signing in.
export const PLAN_RANK = ["free", "standard", "premium", "pro15", "pro", "pro50", "pro100", "gold"];
const SOLD = ["standard", "premium", "gold"];
export const isPaid = id => SOLD.includes(id);
// current is null while nobody is signed in.
export function planAction(id, current) {
  if (!current) return "choose";
  if (id === current) return "current";
  if (id === "free") return "none";
  // A lower plan is never sold to a subscriber: the payment would not change the plan.
  return PLAN_RANK.indexOf(id) < PLAN_RANK.indexOf(current) ? "included" : "buy";
}
// The payment page opens by itself only for a free account: a subscriber must press the button.
export const opensPayment = (wanted, current) => current === "free" && isPaid(wanted);
const DAY = 86400000;
export function remember(store, key, id, now = Date.now()) {
  if (isPaid(id)) store.setItem(key, id + "|" + now); else store.removeItem(key);
}
export function recall(store, key, now = Date.now()) {
  const [id, at] = String(store.getItem(key) || "").split("|");
  return isPaid(id) && now - Number(at) < DAY ? id : null;
}
