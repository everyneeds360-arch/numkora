import { D, round2 } from "@/lib/money";

export interface ScheduleRow {
  period: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface LoanResult {
  firstPayment: number;
  lastPayment: number;
  totalPaid: number;
  totalInterest: number;
  schedule: ScheduleRow[];
}

/**
 * Monthly loan schedule. Interest is charged monthly at annualRate/12 on the outstanding
 * balance and rounded to cents each month; the final payment absorbs rounding residue.
 * `balloon` (residual value) remains unpaid after the last regular instalment and is
 * paid together with it (leasing).
 */
export function loanSchedule(
  principal: number,
  annualRatePct: number,
  months: number,
  method: "annuity" | "linear" = "annuity",
  balloon = 0,
): LoanResult {
  const n = Math.max(1, Math.round(months));
  const P = Math.max(0, principal);
  const B = Math.min(Math.max(0, balloon), P);
  const r = D(annualRatePct).div(100).div(12);

  let annuity = 0;
  if (method === "annuity") {
    const amortized = r.eq(0) ? D(P - B) : D(P).sub(D(B).div(r.add(1).pow(n)));
    annuity = r.eq(0)
      ? round2(amortized.div(n))
      : round2(amortized.mul(r).div(D(1).sub(r.add(1).pow(-n))));
  }
  const linearPrincipal = D(P - B).div(n);

  const schedule: ScheduleRow[] = [];
  let balance = D(P);
  let totalPaid = D(0);
  let totalInterest = D(0);
  for (let k = 1; k <= n; k++) {
    const interest = D(round2(balance.mul(r)));
    let principalPart: ReturnType<typeof D>;
    if (k === n) {
      principalPart = balance;
    } else if (method === "annuity") {
      principalPart = D(annuity).sub(interest);
    } else {
      principalPart = D(round2(linearPrincipal));
    }
    if (principalPart.gt(balance)) principalPart = balance;
    const payment = principalPart.add(interest);
    balance = balance.sub(principalPart);
    totalPaid = totalPaid.add(payment);
    totalInterest = totalInterest.add(interest);
    schedule.push({
      period: k,
      payment: round2(payment),
      principal: round2(principalPart),
      interest: round2(interest),
      balance: round2(balance),
    });
  }
  return {
    firstPayment: schedule[0]?.payment ?? 0,
    lastPayment: schedule[schedule.length - 1]?.payment ?? 0,
    totalPaid: round2(totalPaid),
    totalInterest: round2(totalInterest),
    schedule,
  };
}

export interface CompoundPoint {
  year: number;
  contributions: number;
  interest: number;
  balance: number;
}

/**
 * Compound growth with optional monthly contributions made at the end of each month.
 * Compounding: 12 = monthly, 4 = quarterly, 1 = yearly. Interest accrues monthly with the
 * equivalent periodic rate so that contributions are handled uniformly.
 */
export function compoundGrowth(
  initial: number,
  monthly: number,
  annualRatePct: number,
  years: number,
  compounding: 1 | 4 | 12 = 12,
): { final: number; contributions: number; interest: number; series: CompoundPoint[] } {
  const months = Math.round(years * 12);
  const nominal = D(annualRatePct).div(100);
  // Equivalent monthly rate for the chosen compounding frequency.
  const monthlyRate = D(1).add(nominal.div(compounding)).pow(D(compounding).div(12)).sub(1);
  let balance = D(initial);
  let contributions = D(initial);
  const series: CompoundPoint[] = [{ year: 0, contributions: round2(contributions), interest: 0, balance: round2(balance) }];
  for (let m = 1; m <= months; m++) {
    balance = balance.mul(monthlyRate.add(1)).add(monthly);
    contributions = contributions.add(monthly);
    if (m % 12 === 0 || m === months) {
      series.push({
        year: round2(m / 12),
        contributions: round2(contributions),
        interest: round2(balance.sub(contributions)),
        balance: round2(balance),
      });
    }
  }
  return {
    final: round2(balance),
    contributions: round2(contributions),
    interest: round2(balance.sub(contributions)),
    series,
  };
}

/** Required end-of-month contribution to reach `target` in `months` at an annual rate (monthly compounding). */
export function requiredMonthlySaving(target: number, initial: number, annualRatePct: number, months: number): number {
  const n = Math.max(1, Math.round(months));
  const r = D(annualRatePct).div(100).div(12);
  if (r.eq(0)) return round2(Math.max(0, (target - initial) / n));
  const growth = r.add(1).pow(n);
  const remaining = D(target).sub(D(initial).mul(growth));
  if (remaining.lte(0)) return 0;
  return round2(remaining.mul(r).div(growth.sub(1)));
}
