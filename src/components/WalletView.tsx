import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Coins, RotateCcw, Wallet } from 'lucide-react';
import { LedgerEntry, LedgerEntryType, Member } from '../types/skillswap';
import { formatDateTime } from '../utils/skillswapLogic';
import { BlueprintReveal } from './portfolio/BlueprintReveal';

interface WalletViewProps {
  member: Member;
  balance: number;
  ledger: LedgerEntry[];
}

export function WalletView({ member, balance, ledger }: WalletViewProps) {
  const [filterType, setFilterType] = useState<'All' | LedgerEntryType>('All');

  const memberLedger = useMemo(
    () =>
      ledger
        .filter((entry) => entry.memberId === member.id)
        .sort((a, b) => b.dateMs - a.dateMs),
    [ledger, member.id]
  );

  const ledgerSum = useMemo(
    () => memberLedger.reduce((sum, entry) => sum + entry.amount, 0),
    [memberLedger]
  );

  const stats = useMemo(() => {
    let earned = 0;
    let spent = 0;
    let refunded = 0;
    for (const entry of memberLedger) {
      if (entry.type === 'Earning') earned += entry.amount;
      if (entry.type === 'Booking') spent += Math.abs(entry.amount);
      if (entry.type === 'Refund') refunded += entry.amount;
    }
    return { earned, spent, refunded };
  }, [memberLedger]);

  const visibleEntries = useMemo(() => {
    if (filterType === 'All') return memberLedger;
    return memberLedger.filter((entry) => entry.type === filterType);
  }, [memberLedger, filterType]);

  return (
    <BlueprintReveal immediate>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-2 border-b border-neutral-800 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-white sm:text-5xl">
              CREDIT <span className="text-[#FACC15]">WALLET</span>
            </h1>
            <p className="mt-1 text-sm text-neutral-400">
              Time-credit ledger audit for <strong className="text-white">{member.name}</strong>.
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-neutral-400">
            INVARIANT: {member.startingCredits} START + (
            {ledgerSum >= 0 ? `+${ledgerSum}` : ledgerSum} NET) ={' '}
            <strong className="text-[#FACC15]">{balance} CREDITS</strong>
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-neutral-800 bg-[#0D0D0D]/90 p-5">
            <p className="font-mono text-xs uppercase tracking-wider text-neutral-400">
              Starting Credits
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-white">
              {member.startingCredits}
            </p>
            <p className="mt-1 font-mono text-xs text-neutral-500">Initial member grant</p>
          </div>

          <div className="border-2 border-[#FACC15] bg-[#181404] p-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-[#FACC15]">
                Current Balance
              </p>
              <Coins className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
            </div>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-[#FACC15]">
              {balance}
            </p>
            <p className="mt-1 font-mono text-xs text-yellow-200/80">10 + sum of ledger entries</p>
          </div>

          <div className="border border-neutral-800 bg-[#0D0D0D]/90 p-5">
            <p className="font-mono text-xs uppercase tracking-wider text-neutral-400">
              Earned &amp; Refunded
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-emerald-400">
              +{stats.earned + stats.refunded}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-neutral-500">
              {stats.earned} EARNED · {stats.refunded} REFUNDED
            </p>
          </div>

          <div className="border border-neutral-800 bg-[#0D0D0D]/90 p-5">
            <p className="font-mono text-xs uppercase tracking-wider text-neutral-400">
              Spent on Bookings
            </p>
            <p className="mt-2 font-display text-4xl font-extrabold tabular-nums text-red-400">
              -{stats.spent}
            </p>
            <p className="mt-1 font-mono text-xs tabular-nums text-neutral-500">
              {memberLedger.length} LEDGER {memberLedger.length === 1 ? 'ENTRY' : 'ENTRIES'}
            </p>
          </div>
        </div>

        {/* Transaction Ledger */}
        <div className="overflow-hidden border border-neutral-800 bg-[#0D0D0D]/90">
          <div className="flex flex-col gap-3 border-b border-neutral-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                  TRANSACTION LEDGER
                </h2>
              </div>
              <p className="mt-0.5 font-mono text-[11px] text-neutral-400">
                Every booking, refund, and mentor payout is logged here. Balance = 10 + ledger sum.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 border border-neutral-800 bg-[#070707] p-1">
              {(['All', 'Booking', 'Refund', 'Earning'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={`px-3 py-1.5 font-mono text-xs font-bold uppercase transition-colors whitespace-nowrap ${
                    filterType === type
                      ? 'bg-[#FACC15] text-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {visibleEntries.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display text-xl font-bold uppercase text-white">
                NO LEDGER TRANSACTIONS YET
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                {filterType === 'All'
                  ? 'Book a session in the Marketplace or complete a mentoring session to log entries here.'
                  : `No "${filterType}" entries recorded for ${member.name}.`}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-neutral-800 bg-[#080808] font-mono text-xs font-bold uppercase tracking-wider text-neutral-400">
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Session ID</th>
                    <th className="px-5 py-3">Details</th>
                    <th className="px-5 py-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/80">
                  {visibleEntries.map((entry) => {
                    const isPositive = entry.amount > 0;
                    const isZero = entry.amount === 0;
                    return (
                      <tr key={entry.id} className="hover:bg-[#141414] transition-colors">
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs tabular-nums text-neutral-400">
                          {formatDateTime(entry.dateMs)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase ${
                              entry.type === 'Earning'
                                ? 'text-emerald-400'
                                : entry.type === 'Refund'
                                  ? 'text-[#FACC15]'
                                  : 'text-red-400'
                            }`}
                          >
                            {entry.type === 'Earning' && (
                              <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {entry.type === 'Refund' && (
                              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {entry.type === 'Booking' && (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{entry.type}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-bold text-white">
                          {entry.sessionId}
                        </td>
                        <td className="px-5 py-3.5 text-sm text-neutral-300">{entry.description}</td>
                        <td
                          className={`whitespace-nowrap px-5 py-3.5 text-right font-mono text-sm font-bold tabular-nums ${
                            isPositive
                              ? 'text-emerald-400'
                              : isZero
                                ? 'text-neutral-400'
                                : 'text-red-400'
                          }`}
                        >
                          {isPositive ? `+${entry.amount}` : entry.amount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </BlueprintReveal>
  );
}
