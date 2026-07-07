/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LedgerEntry } from '../types';
import { Landmark, Scale, Plus, ShieldAlert, CheckCircle, AlertCircle } from 'lucide-react';

const INITIAL_LEDGER: LedgerEntry[] = [
  { id: 'TX-801', timestamp: '2026-07-06 08:00:00', debitAccount: '银行主结算户', creditAccount: '应收买家款', amount: 1299, orderId: 'ORD-1001', isBalanced: true },
  { id: 'TX-802', timestamp: '2026-07-06 08:05:00', debitAccount: '主营业务收入', creditAccount: '递延预收款', amount: 1299, orderId: 'ORD-1001', isBalanced: true },
  { id: 'TX-803', timestamp: '2026-07-06 08:10:00', debitAccount: '应付物流劳务费', creditAccount: '银行主结算户', amount: 17, orderId: 'ORD-1001', isBalanced: true },
  { id: 'TX-804', timestamp: '2026-07-06 08:20:00', debitAccount: '银行退款往来户', creditAccount: '主营业务收入', amount: 499, orderId: 'ORD-1003', isBalanced: false }, // 漏记对冲科目借方金额
];

export default function FinancialSettlement() {
  const [ledger, setLedger] = useState<LedgerEntry[]>(INITIAL_LEDGER);
  
  // 新增分录表单
  const [debit, setDebit] = useState('银行主结算户');
  const [credit, setCredit] = useState('应收买家款');
  const [amount, setAmount] = useState(100);
  const [simulateMismatch, setSimulateMismatch] = useState(false);

  // 核心规则引擎：复式记账一致性对账稽核算法
  const auditLedgerConsistency = (entries: LedgerEntry[]) => {
    let debitSums: Record<string, number> = {};
    let creditSums: Record<string, number> = {};
    let totalDebitSum = 0;
    let totalCreditSum = 0;

    entries.forEach(entry => {
      // 只有在分录本身处于平衡状态（对冲校验无误）时才进行总账累计
      if (entry.isBalanced) {
        debitSums[entry.debitAccount] = (debitSums[entry.debitAccount] || 0) + entry.amount;
        creditSums[entry.creditAccount] = (creditSums[entry.creditAccount] || 0) + entry.amount;
        totalDebitSum += entry.amount;
        totalCreditSum += entry.amount;
      }
    });

    const isSystemBalanced = totalDebitSum === totalCreditSum;
    const discrepancies = entries.filter(e => !e.isBalanced);

    return {
      totalDebitSum,
      totalCreditSum,
      isSystemBalanced,
      discrepancyCount: discrepancies.length,
      unbalancedEntries: discrepancies
    };
  };

  const handlePostEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0) return;

    const newEntry: LedgerEntry = {
      id: `TX-${Math.floor(800 + Math.random() * 200)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      debitAccount: debit,
      creditAccount: credit,
      amount: amount,
      // 故意模拟一致性遭到破坏的异常单据（如贷借双方不等，或一方漏写情况）
      isBalanced: !simulateMismatch
    };

    setLedger([...ledger, newEntry]);
  };

  const handleResolveEntry = (id: string) => {
    setLedger(ledger.map(e => e.id === id ? { ...e, isBalanced: true } : e));
  };

  const auditReport = auditLedgerConsistency(ledger);

  return (
    <div className="space-y-6" id="financial_settlement_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">财务稽核与复式平衡对账</h2>
        <p className="text-xs text-gray-500 mt-1">引入企业级复式借贷记账法规则，在每一笔账单提交时触发对冲性一致性审查，防止金额漏记与资金坏账。</p>
      </div>

      {/* 财务看板概览 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-500 block uppercase">借方交易账户发生额总计</span>
            <span className="text-lg font-bold text-gray-900 font-mono block mt-1">¥{auditReport.totalDebitSum.toLocaleString()}</span>
          </div>
          <Landmark className="w-8 h-8 text-zinc-400 opacity-60" />
        </div>
        <div className="bg-white p-4 rounded-xl border border-zinc-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-gray-500 block uppercase">贷方交易账户发生额总计</span>
            <span className="text-lg font-bold text-gray-900 font-mono block mt-1">¥{auditReport.totalCreditSum.toLocaleString()}</span>
          </div>
          <Scale className="w-8 h-8 text-zinc-400 opacity-60" />
        </div>
        <div className={`p-4 rounded-xl border flex items-center justify-between ${
          auditReport.discrepancyCount > 0 ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
        }`}>
          <div>
            <span className="text-[10px] block uppercase opacity-75">总分类账本一致性状态</span>
            <span className="text-sm font-bold block mt-1">
              {auditReport.discrepancyCount > 0 ? `警告: 发现 ${auditReport.discrepancyCount} 笔失衡账目` : '平衡账目: 无资金漏记'}
            </span>
          </div>
          {auditReport.discrepancyCount > 0 ? <ShieldAlert className="w-8 h-8 opacity-75" /> : <CheckCircle className="w-8 h-8 opacity-75" />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：复式分录填报 */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-zinc-600" />
            填报财务会计凭证 (分录)
          </h3>
          <form onSubmit={handlePostEntry} className="space-y-3">
            <div>
              <label className="text-xs text-gray-600 block mb-1">借方记账科目 (Debit Account)</label>
              <select 
                value={debit} 
                onChange={e => setDebit(e.target.value)}
                className="w-full text-xs px-2 py-1.5 border border-zinc-200 rounded-lg outline-none"
              >
                <option value="银行主结算户">银行主结算户</option>
                <option value="主营业务收入">主营业务收入</option>
                <option value="主营业务成本">主营业务成本</option>
                <option value="应收买家款">应收买家款</option>
                <option value="银行退款往来户">银行退款往来户</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">贷方对冲科目 (Credit Account)</label>
              <select 
                value={credit} 
                onChange={e => setCredit(e.target.value)}
                className="w-full text-xs px-2 py-1.5 border border-zinc-200 rounded-lg outline-none"
              >
                <option value="应收买家款">应收买家款</option>
                <option value="递延预收款">递延预收款</option>
                <option value="物理存货准备金">物理存货准备金</option>
                <option value="应付物流劳务费">应付物流劳务费</option>
                <option value="银行主结算户">银行主结算户</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">交易转账金额 (¥)</label>
              <input 
                type="number" 
                required
                value={amount} 
                onChange={e => setAmount(Math.max(1, Number(e.target.value)))}
                className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none font-mono focus:ring-1 focus:ring-zinc-900"
              />
            </div>

            {/* 一致性偏置选项 */}
            <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-100 space-y-1.5">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={simulateMismatch}
                  onChange={e => setSimulateMismatch(e.target.checked)}
                  className="rounded text-zinc-950 focus:ring-zinc-950"
                />
                <span className="text-[11px] text-gray-600 font-medium">模拟入账金额失衡 (异常对账测试)</span>
              </label>
              <p className="text-[9px] text-gray-400">
                开启此项将提交一笔未平衡的单边账，借以观察财务一致性稽核引擎如何在第一现场实施警报拦截。
              </p>
            </div>

            <button 
              type="submit" 
              className="w-full bg-zinc-900 text-white py-2 rounded-lg text-xs font-medium hover:bg-zinc-800 transition cursor-pointer"
            >
              提交会计凭证过账
            </button>
          </form>
        </div>

        {/* 右侧：流水与失衡核对清单 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/60 border-b border-zinc-200 text-xs text-gray-500 font-medium">
                  <th className="p-3.5 pl-5">交易流水号</th>
                  <th className="p-3.5">发生时间</th>
                  <th className="p-3.5">借方明细科目</th>
                  <th className="p-3.5">贷方明细科目</th>
                  <th className="p-3.5">入账金额</th>
                  <th className="p-3.5 text-right pr-5">平衡核稽状态</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-zinc-100">
                {ledger.map(entry => (
                  <tr key={entry.id} className="hover:bg-zinc-50/40">
                    <td className="p-3.5 pl-5 font-mono text-zinc-500 font-medium">{entry.id}</td>
                    <td className="p-3.5 text-zinc-400 font-mono">{entry.timestamp}</td>
                    <td className="p-3.5 text-gray-800 font-medium">{entry.debitAccount}</td>
                    <td className="p-3.5 text-gray-800">{entry.creditAccount}</td>
                    <td className="p-3.5 font-semibold font-mono text-gray-900">¥{entry.amount}</td>
                    <td className="p-3.5 text-right pr-5">
                      {entry.isBalanced ? (
                        <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100 font-semibold inline-block">
                          对冲平衡
                        </span>
                      ) : (
                        <div className="flex justify-end items-center gap-1.5">
                          <span className="text-[10px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded border border-rose-100 font-semibold animate-pulse">
                            金额失衡
                          </span>
                          <button
                            onClick={() => handleResolveEntry(entry.id)}
                            className="text-[10px] bg-zinc-900 text-white px-1.5 py-0.5 rounded hover:bg-zinc-800 cursor-pointer"
                          >
                            对齐平账
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3.5 border-t border-zinc-100 text-[10px] text-zinc-500 pl-5">
            总账审计流水明细。在复式记账法引擎保护下，所有处于失衡状态下的凭证在冲账之前，均不累加进汇总对账财务大表。
          </div>
        </div>
      </div>
    </div>
  );
}
