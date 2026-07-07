/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MerchantBill } from '../types';
import { Store, Percent, RefreshCw, Layers } from 'lucide-react';

const INITIAL_MERCHANTS: MerchantBill[] = [
  { id: 'MB-001', merchantName: '极客数码生活馆', salesVolume: 850, rawRevenue: 154000, commissionRate: 0, platformFee: 0, payoutAmount: 0 },
  { id: 'MB-002', merchantName: '古风匠心原创箱包', salesVolume: 120, rawRevenue: 45000, commissionRate: 0, platformFee: 0, payoutAmount: 0 },
  { id: 'MB-003', merchantName: '瑞幸厨房烘焙总店', salesVolume: 2200, rawRevenue: 642000, commissionRate: 0, platformFee: 0, payoutAmount: 0 },
];

export default function MerchantBilling() {
  const [merchants, setMerchants] = useState<MerchantBill[]>(INITIAL_MERCHANTS);
  const [selectedMerchant, setSelectedMerchant] = useState<MerchantBill | null>(INITIAL_MERCHANTS[0]);

  // 核心规则算法：多级阶梯式佣金费率累进式计算器
  const calculateTieredCommission = (bill: MerchantBill) => {
    const rev = bill.rawRevenue;
    let rate = 0.05; // 基础扣率 5% (月销售额在 10 万元以内)

    // 阶梯梯度 1：10 万 - 50 万 -> 4.2%
    // 阶梯梯度 2：50 万以上 -> 3.5%
    if (rev > 500000) {
      rate = 0.035;
    } else if (rev > 100000) {
      rate = 0.042;
    }

    const platformFee = Math.round(rev * rate);
    const payoutAmount = Math.round(rev - platformFee);

    return {
      ratePercent: (rate * 100).toFixed(1),
      platformFee,
      payoutAmount
    };
  };

  const handleUpdateSales = (id: string, newRevenue: number) => {
    const updated = merchants.map(m => {
      if (m.id !== id) return m;
      return { ...m, rawRevenue: newRevenue };
    });
    setMerchants(updated);
    const found = updated.find(m => m.id === id);
    if (found) setSelectedMerchant(found);
  };

  return (
    <div className="space-y-6" id="merchant_billing_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">商户结算与阶梯佣金分配</h2>
        <p className="text-xs text-gray-500 mt-1">评估入驻商户营业销售水位，基于非对称累进阶梯式抽成算法，自动算出应收技术服务费以及商户实收提现净值。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：商户列表与分配展示 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50/60 border-b border-zinc-200 text-xs text-gray-500 font-medium">
                  <th className="p-3.5 pl-5">商户号</th>
                  <th className="p-3.5">商户注册全称</th>
                  <th className="p-3.5 text-right">拟结算原值流水</th>
                  <th className="p-3.5 text-center">适用阶梯扣率</th>
                  <th className="p-3.5 text-right">平台技术抽成</th>
                  <th className="p-3.5 text-right pr-5">商户净得打款</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-zinc-100">
                {merchants.map(merchant => {
                  const calculated = calculateTieredCommission(merchant);
                  return (
                    <tr 
                      key={merchant.id} 
                      onClick={() => setSelectedMerchant(merchant)}
                      className={`hover:bg-zinc-50/40 cursor-pointer ${
                        selectedMerchant?.id === merchant.id ? 'bg-zinc-50/60 font-semibold' : ''
                      }`}
                    >
                      <td className="p-3.5 pl-5 font-mono text-zinc-500">{merchant.id}</td>
                      <td className="p-3.5 text-gray-900 flex items-center gap-2">
                        <Store className="w-4 h-4 text-zinc-400" />
                        {merchant.merchantName}
                      </td>
                      <td className="p-3.5 text-right font-mono text-gray-700">¥{merchant.rawRevenue.toLocaleString()}</td>
                      <td className="p-3.5 text-center">
                        <span className="bg-indigo-50 text-indigo-700 font-mono text-[10px] px-2 py-0.5 rounded font-bold">
                          {calculated.ratePercent}%
                        </span>
                      </td>
                      <td className="p-3.5 text-right font-mono text-rose-600">-¥{calculated.platformFee.toLocaleString()}</td>
                      <td className="p-3.5 text-right pr-5 font-mono text-emerald-600">¥{calculated.payoutAmount.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="p-3.5 border-t border-zinc-100 text-[10px] text-zinc-500 pl-5 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-zinc-400" />
            结算档位规则：10万以下按5.0%，10万到50万按4.2%，50万以上大客流量商户尊享 3.5% 优惠扣率。
          </div>
        </div>

        {/* 右侧：商户结算测试调节沙盒 */}
        {selectedMerchant && (
          <div className="lg:col-span-1 bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
            <div className="pb-3 border-b border-zinc-100">
              <span className="text-[10px] text-gray-500 block uppercase">商户调价沙盒</span>
              <h3 className="text-sm font-bold text-gray-900">{selectedMerchant.merchantName}</h3>
            </div>

            <div>
              <label className="text-xs text-gray-600 block mb-1">调整测试月销售营业额 (¥)</label>
              <input 
                type="number" 
                value={selectedMerchant.rawRevenue}
                onChange={e => handleUpdateSales(selectedMerchant.id, Math.max(0, Number(e.target.value)))}
                className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none font-mono focus:ring-1 focus:ring-zinc-900"
              />
            </div>

            {/* 试算对比卡片 */}
            {(() => {
              const comp = calculateTieredCommission(selectedMerchant);
              return (
                <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 space-y-3">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold">当期结算预拨单据</span>
                  <div className="space-y-1.5 text-xs text-zinc-700 font-mono">
                    <div className="flex justify-between">
                      <span>账面营业原值:</span>
                      <span>¥{selectedMerchant.rawRevenue.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-indigo-600 font-bold">
                      <span>适用技术抽成率:</span>
                      <span>{comp.ratePercent}%</span>
                    </div>
                    <div className="flex justify-between text-rose-600">
                      <span>预留抽成佣金:</span>
                      <span>-¥{comp.platformFee.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-emerald-600 font-bold border-t border-dashed border-zinc-200 pt-2 text-sm">
                      <span>拟清算放行净额:</span>
                      <span>¥{comp.payoutAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
