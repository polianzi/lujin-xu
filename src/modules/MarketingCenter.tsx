/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Coupon } from '../types';
import { Tag, Sparkles, Check, Play, AlertCircle, Plus } from 'lucide-react';

const INITIAL_COUPONS: Coupon[] = [
  { id: 'CPN-01', code: 'HAPPY618', type: 'flat', value: 100, minPurchase: 500, priority: 10 },
  { id: 'CPN-02', code: 'SUPERDISCOUNT', type: 'percentage', value: 15, minPurchase: 1000, priority: 20 },
  { id: 'CPN-03', code: 'WELCOMEBACK', type: 'flat', value: 20, minPurchase: 100, priority: 5 },
  { id: 'CPN-04', code: 'PLATINUMVVIP', type: 'percentage', value: 8, minPurchase: 200, priority: 15 },
];

export default function MarketingCenter() {
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [simulationPrice, setSimulationPrice] = useState<number>(1200);
  const [couponCodeInput, setCouponCodeInput] = useState<string>('');
  
  // 模拟当前挂载的折扣码
  const [activeCouponCodes, setActiveCouponCodes] = useState<string[]>(['HAPPY618', 'SUPERDISCOUNT']);

  const [newCode, setNewCode] = useState('');
  const [newType, setNewType] = useState<'flat' | 'percentage'>('flat');
  const [newValue, setNewValue] = useState(50);
  const [newMin, setNewMin] = useState(300);
  const [newPriority, setNewPriority] = useState(1);

  // 核心编译算法：营销引擎折扣堆叠编译器
  const compileDiscountStack = (price: number, activeCodes: string[]) => {
    // 找出目前生效的优惠券详情
    const matchingCoupons = coupons.filter(c => activeCodes && activeCodes.includes(c.code));
    
    // 按照规则引擎优先级由高到低排序，如果优先级相同，则按力度从大到小
    const sortedCoupons = [...matchingCoupons].sort((a, b) => b.priority - a.priority);
    
    let currentPrice = price;
    const processLogs: { message: string; subPrice: number }[] = [];

    sortedCoupons.forEach(coupon => {
      if (currentPrice >= coupon.minPurchase) {
        let discountVal = 0;
        if (coupon.type === 'flat') {
          discountVal = coupon.value;
          currentPrice = Math.max(0, currentPrice - discountVal);
          processLogs.push({
            message: `应用「${coupon.code}」(固定立减 ¥${coupon.value})，优先级为 [${coupon.priority}]`,
            subPrice: discountVal
          });
        } else {
          discountVal = Math.round(currentPrice * (coupon.value / 100));
          currentPrice = Math.max(0, currentPrice - discountVal);
          processLogs.push({
            message: `应用「${coupon.code}」(百分比折扣 ${coupon.value}%)，优先级为 [${coupon.priority}]`,
            subPrice: discountVal
          });
        }
      } else {
        processLogs.push({
          message: `跳过「${coupon.code}」：当前计费水位 ¥${currentPrice.toFixed(2)} 未达使用门槛 ¥${coupon.minPurchase}`,
          subPrice: 0
        });
      }
    });

    return {
      finalPrice: Math.round(currentPrice),
      totalDiscount: Math.round(price - currentPrice),
      processLogs
    };
  };

  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode) return;
    const item: Coupon = {
      id: `CPN-0${coupons.length + 1}`,
      code: newCode.toUpperCase().trim(),
      type: newType,
      value: Number(newValue),
      minPurchase: Number(newMin),
      priority: Number(newPriority)
    };
    setCoupons([...coupons, item]);
    setNewCode('');
  };

  const toggleCouponInStack = (code: string) => {
    if (activeCouponCodes && activeCouponCodes.includes(code)) {
      setActiveCouponCodes(activeCouponCodes.filter(c => c !== code));
    } else {
      setActiveCouponCodes([...(activeCouponCodes || []), code]);
    }
  };

  const evaluationResult = compileDiscountStack(simulationPrice, activeCouponCodes);

  return (
    <div className="space-y-6" id="marketing_center_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">营销折扣规则编译器</h2>
        <p className="text-xs text-gray-500 mt-1">设置多阶梯营销优惠，基于可编程优先级算法对订单总额执行链式折扣退栈运算。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：优惠券池定义 */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-zinc-600" />
              优惠活动管理池
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {coupons.map(coupon => {
                const isActive = activeCouponCodes && activeCouponCodes.includes(coupon.code);
                return (
                  <div 
                    key={coupon.id} 
                    onClick={() => toggleCouponInStack(coupon.code)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isActive 
                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900' 
                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono bg-zinc-100 text-zinc-700 px-2 py-0.5 rounded">
                        {coupon.code}
                      </span>
                      <span className="text-[10px] text-zinc-500">
                        优先级权重: <strong className="text-zinc-900">{coupon.priority}</strong>
                      </span>
                    </div>
                    <div className="mt-3 flex justify-between items-end">
                      <div>
                        <span className="text-xs text-gray-500 block">门槛：满 ¥{coupon.minPurchase} 可用</span>
                        <span className="text-sm font-semibold text-gray-800">
                          {coupon.type === 'flat' ? `立减 ¥${coupon.value}` : `打折 ${coupon.value}%`}
                        </span>
                      </div>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center ${isActive ? 'bg-zinc-900 text-white' : 'border border-zinc-300'}`}>
                        {isActive && <Check className="w-2.5 h-2.5" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 新增优惠券输入表单 */}
            <form onSubmit={handleAddCoupon} className="pt-4 border-t border-zinc-100 grid grid-cols-1 md:grid-cols-5 gap-2 items-end">
              <div>
                <label className="text-[10px] text-gray-500 block mb-1">折扣代码</label>
                <input 
                  type="text" 
                  required
                  placeholder="如 SUPERNEW"
                  value={newCode} 
                  onChange={e => setNewCode(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 block mb-1">抵扣类型</label>
                <select 
                  value={newType} 
                  onChange={e => setNewType(e.target.value as 'flat' | 'percentage')}
                  className="w-full text-xs px-2 py-1.5 border border-zinc-200 rounded-lg outline-none"
                >
                  <option value="flat">固定立减</option>
                  <option value="percentage">比率折扣</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] text-gray-500 block mb-1">数值</label>
                <input 
                  type="number" 
                  required
                  value={newValue} 
                  onChange={e => setNewValue(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 block mb-1">起用门槛 (¥)</label>
                <input 
                  type="number" 
                  value={newMin} 
                  onChange={e => setNewMin(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none"
                />
              </div>
              <div className="flex gap-1.5">
                <div className="flex-1">
                  <label className="text-[10px] text-gray-500 block mb-1">运算优先级</label>
                  <input 
                    type="number" 
                    value={newPriority} 
                    onChange={e => setNewPriority(Number(e.target.value))}
                    className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none"
                  />
                </div>
                <button 
                  type="submit" 
                  className="bg-zinc-900 text-white p-2 rounded-lg hover:bg-zinc-800 transition cursor-pointer flex justify-center items-center h-[30px]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* 右侧：计算优先级引擎沙盒 */}
        <div className="lg:col-span-1">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-zinc-600" />
              折扣计算沙盒
            </h3>

            <div>
              <label className="text-xs text-gray-600 block mb-1.5">设定测试原价 (¥)</label>
              <input 
                type="number" 
                value={simulationPrice}
                onChange={e => setSimulationPrice(Math.max(0, Number(e.target.value)))}
                className="w-full text-xs px-3 py-2 border border-zinc-200 rounded-lg outline-none focus:ring-1 focus:ring-zinc-900 font-mono"
              />
            </div>

            <div className="border-t border-b border-zinc-100 py-3 space-y-2">
              <div className="flex justify-between text-xs text-gray-500">
                <span>初始商品总额:</span>
                <span className="font-mono">¥{simulationPrice}</span>
              </div>
              <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                <span>智能引擎减免:</span>
                <span className="font-mono">-¥{evaluationResult.totalDiscount}</span>
              </div>
              <div className="flex justify-between text-sm text-zinc-900 font-bold border-t border-dashed border-zinc-100 pt-2">
                <span>实付结算金额:</span>
                <span className="font-mono">¥{evaluationResult.finalPrice}</span>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-gray-700 mb-2">优惠计算堆栈追踪日志</h4>
              <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                {evaluationResult.processLogs.length === 0 ? (
                  <p className="text-[10px] text-gray-400 italic">暂无生效的堆栈因子。请在左侧点击启用优惠券。</p>
                ) : (
                  evaluationResult.processLogs.map((log, index) => (
                    <div key={index} className="bg-zinc-50 p-2.5 rounded-lg border border-zinc-100 text-[10px]">
                      <div className="text-zinc-600 font-medium">{log.message}</div>
                      {log.subPrice > 0 && (
                        <div className="text-right text-emerald-600 font-mono mt-0.5 font-semibold">
                          该步骤扣减: -¥{log.subPrice}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
