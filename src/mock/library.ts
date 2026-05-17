import type { ID, LibraryLoan } from "./types";
import { sleep } from "./_helpers";
import { store } from "./seed";

export async function issueLoan(itemId: ID, borrowerId: ID, dueOn: string): Promise<LibraryLoan> {
  await sleep(150);
  const item = store.library.find((b) => b.id === itemId);
  if (!item || item.copiesAvailable <= 0) {
    throw new Error("No copies available");
  }
  item.copiesAvailable -= 1;
  const loan: LibraryLoan = {
    id: `ln_${store.loans.length + 1}`.padEnd(6, "0"),
    itemId,
    borrowerId,
    loanedOn: new Date().toISOString().slice(0, 10),
    dueOn,
  };
  store.loans.push(loan);
  return loan;
}

export async function returnLoan(loanId: ID) {
  await sleep(120);
  const loan = store.loans.find((l) => l.id === loanId);
  if (!loan) return;
  loan.returnedOn = new Date().toISOString().slice(0, 10);
  const item = store.library.find((b) => b.id === loan.itemId);
  if (item) item.copiesAvailable = Math.min(item.copiesTotal, item.copiesAvailable + 1);
}
