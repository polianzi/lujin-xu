/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { RefundClaim } from '../types';
import { ShieldCheck, ShieldAlert, Check, X, Info, HelpCircle } from 'lucide-react';

const INITIAL_CLAIMS: RefundClaim[] = [
  { id: 'REF-201', orderId: 'ORD-1001', amount: 1299, reason: '设备开机屏幕黑屏不亮', status: 'pending', riskScore: 0, historicalReturnRate: 0.05 },
  { id: 'REF-202', orderId: 'ORD-1002', amount: 3599, reason: '不想要了，七天无理由退货', status: 'pending', riskScore: 0, historicalReturnRate: 0.42 }, // 历史退货率高
  { id: 'REF-203', orderId: 'ORD-1003', amount: 80, reason: '外包装有少许褶皱压痕', status: 'pending', riskScore: 0, historicalReturnRate: 0.12 }
];

export default function ReturnsRefunds() {
  const [claims, setClaims] = useState<RefundClaim[]>(INITIAL_CLAIMS);

  // 核心规则算法：自动退款欺诈风控引擎
  const calculateFraudRisk = (claim: RefundClaim) => {
    let score = 15; // 基础底分

    // 1. 金额加权 (大额商品风险系数高)
    if (claim.amount > 3000) score += 35;
    else if (claim.amount > 1000) score += 20;
    else if (claim.amount > 500) score += 10;

    // 2. 个人历史退货行为偏置 (恶意退货比率)
    if (claim.historicalReturnRate > 0.40) score += 40;
    else if (claim.historicalReturnRate > 0.20) score += 20;
    else if (claim.historicalReturnRate > 0.10) score += 10;

    // 3. 语义理由偏重分析
    const text = claim.reason || '';
    if (text && (text.includes('假') || text.includes('不想要') || text.includes('不喜欢'))) {
      score += 15;
    }

    return Math.min(100, score);
  };

  // 运行风控审计，评估最终动作决策
  const evaluateRefundClaim = (claim: RefundClaim) => {
    const score = calculateFraudRisk(claim);
    let recommendation: 'auto_approve' | 'manual_review' | 'high_risk_reject' = 'manual_review';

    if (score < 30 && claim.amount < 500) {
      recommendation = 'auto_approve';
    } else if (score >= 70) {
      recommendation = 'high_risk_reject';
    }

    return { score, recommendation };
  };

  const executeAction = (id: string, action: 'auto_approved' | 'manual_review' | 'rejected') => {
    setClaims(claims.map(c => c.id === id ? { ...c, status: action } : c));
  };

  return (
    <div className="space-y-6" id="returns_refunds_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">退款智能欺诈风控审计</h2>
        <p className="text-xs text-gray-500 mt-1">分析历史买家退货率、单笔退款总额及退货原因，利用加权评分机制自动决策放行、拦截或高危预警。</p>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-100 bg-zinc-50/50">
          <span className="text-xs font-semibold text-gray-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-zinc-600" />
            待处理售后退款申请流
          </span>
        </div>

        <div className="divide-y divide-zinc-100">
          {claims.map(claim => {
            const { score, recommendation } = evaluateRefundClaim(claim);
            return (
              <div key={claim.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-zinc-500">{claim.id}</span>
                    <span className="text-xs font-mono text-zinc-400">关联单号: {claim.orderId}</span>
                    <span className="text-xs font-medium text-gray-900 ml-4">申请金额: ¥{claim.amount}</span>
                  </div>
                  <p className="text-xs text-gray-600">
                    <strong className="text-gray-400">退款诉求:</strong> {claim.reason}
                  </p>
                  <div className="flex gap-4 text-[10px] text-gray-500 pt-1">
                    <span>买家历史退货频次比率: <strong className="text-gray-700 font-mono">{(claim.historicalReturnRate * 100).toFixed(0)}%</strong></span>
                    <span>决策建议: 
                      {recommendation === 'auto_approve' ? (
                        <span className="text-emerald-600 font-semibold ml-1">直接秒退 (极速退)</span>
                      ) : recommendation === 'high_risk_reject' ? (
                        <span className="text-rose-600 font-semibold ml-1">欺诈风阻 (拦截转人工)</span>
                      ) : (
                        <span className="text-indigo-600 font-semibold ml-1">人工审核</span>
                      )}
                    </span>
                  </div>
                </div>

                {/* 风控计算卡片 */}
                <div className="flex items-center gap-4">
                  <div className="text-center bg-zinc-50 p-2.5 rounded-xl border border-zinc-100 min-w-[90px]">
                    <span className="text-[9px] text-gray-400 block uppercase">风险评分</span>
                    <span className={`text-base font-bold font-mono ${
                      score >= 70 ? 'text-rose-600' : score >= 30 ? 'text-indigo-600' : 'text-emerald-600'
                    }`}>{score} / 100</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {claim.status === 'pending' ? (
                      <div className="flex gap-1">
                        <button
                          onClick={() => executeAction(claim.id, 'auto_approved')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white p-1.5 rounded-lg text-xs cursor-pointer"
                          title="通过退款"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => executeAction(claim.id, 'rejected')}
                          className="bg-rose-600 hover:bg-rose-700 text-white p-1.5 rounded-lg text-xs cursor-pointer"
                          title="风控拦截拒绝"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => executeAction(claim.id, 'manual_review')}
                          className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 p-1.5 rounded-lg text-xs cursor-pointer"
                          title="转入人工深度勘验"
                        >
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className={`text-[10px] px-2 py-1 rounded text-center font-medium ${
                        claim.status === 'auto_approved' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : claim.status === 'rejected' 
                          ? 'bg-rose-100 text-rose-800' 
                          : 'bg-zinc-100 text-zinc-600'
                      }`}>
                        {claim.status === 'auto_approved' ? '已执行秒退放行' : claim.status === 'rejected' ? '风控系统已拦截拒绝' : '挂起转人工深度复核'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
