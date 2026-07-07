/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Warehouse } from '../types';
import { MapPin, Navigation, Compass, AlertCircle, RefreshCw } from 'lucide-react';

const INITIAL_WAREHOUSES: Warehouse[] = [
  { id: 'WH-01', name: '华东一号智慧干线仓 (上海)', location: { x: 30, y: 121 }, capacity: 10000, availableStock: 4500 },
  { id: 'WH-02', name: '华北核心联运枢纽仓 (廊坊)', location: { x: 39, y: 116 }, capacity: 8000, availableStock: 2100 },
  { id: 'WH-03', name: '华南沿海敏捷分拨仓 (东莞)', location: { x: 22, y: 113 }, capacity: 6000, availableStock: 800 },
  { id: 'WH-04', name: '西部陆海新通道战略仓 (成都)', location: { x: 30, y: 104 }, capacity: 7000, availableStock: 120 }, // 库存紧张
];

export default function SupplyChain() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(INITIAL_WAREHOUSES);
  // 用户输入坐标
  const [custX, setCustX] = useState<number>(31);
  const [custY, setCustY] = useState<number>(118); // 默认南京附近
  const [reqQty, setReqQty] = useState<number>(250);

  // 核心调度算法：多仓地理直线距离和物理库容联合寻优路由
  const runLogisticsDispatchRouting = (x: number, y: number, qty: number) => {
    return warehouses.map(wh => {
      // 1. 直线欧氏距离计算
      const dx = wh.location.x - x;
      const dy = wh.location.y - y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // 2. 库存履约评估。如果所需数量大于可用库存，则不具备独立发货资格
      const canFulfill = wh.availableStock >= qty;

      // 3. 计算履约优先级分值 (距离越近，可用库存越充沛，分值越高)
      // 分值 = (1 / 距离) * 1000 + (可用库存比例) * 100
      const stockRatio = wh.availableStock / wh.capacity;
      const score = canFulfill ? Math.round((10 / (distance + 1)) * 100 + stockRatio * 50) : 0;

      return {
        ...wh,
        distance: Number(distance.toFixed(2)),
        canFulfill,
        suitabilityScore: score
      };
    }).sort((a, b) => b.suitabilityScore - a.suitabilityScore); // 按适宜度降序排序
  };

  const dispatchResults = runLogisticsDispatchRouting(custX, custY, reqQty);
  const recommendedWh = dispatchResults[0];

  const handleExecuteDispatch = (whId: string) => {
    setWarehouses(warehouses.map(wh => {
      if (wh.id === whId) {
        return {
          ...wh,
          availableStock: Math.max(0, wh.availableStock - reqQty)
        };
      }
      return wh;
    }));
  };

  return (
    <div className="space-y-6" id="supply_chain_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">供应链多仓智能调度系统</h2>
        <p className="text-xs text-gray-500 mt-1">分析买家地理位置经纬坐标，使用最近邻路由调度算法，结合仓库可用实物物理库存指标，实施最优派单分拨。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：仓库物理参数以及物理水位 */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-zinc-600" />
              全球仓储物理中心节点
            </h3>
            <div className="divide-y divide-zinc-100">
              {warehouses.map(wh => {
                const stockRatio = (wh.availableStock / wh.capacity) * 100;
                return (
                  <div key={wh.id} className="py-3.5 flex justify-between items-center">
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold text-gray-900">{wh.name}</h4>
                      <div className="flex gap-3 text-[10px] text-gray-400 font-mono">
                        <span>仓库标识: {wh.id}</span>
                        <span>地理中心座标: ({wh.location.x}, {wh.location.y})</span>
                      </div>
                    </div>
                    <div className="text-right min-w-[120px]">
                      <span className="text-[10px] text-gray-500 block">可用库存 / 额定容量</span>
                      <span className="text-xs font-bold font-mono text-zinc-800">
                        {wh.availableStock} / {wh.capacity}
                      </span>
                      <div className="w-full bg-zinc-100 h-1 rounded-full mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full ${stockRatio < 10 ? 'bg-rose-500' : stockRatio < 30 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${stockRatio}%` }} 
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右侧：调度路由编译器 */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-zinc-600" />
              最优派单寻路计算器
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-gray-500 block mb-1">收货经度座标 (X)</label>
                <input 
                  type="number" 
                  value={custX} 
                  onChange={e => setCustX(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-500 block mb-1">收货纬度座标 (Y)</label>
                <input 
                  type="number" 
                  value={custY} 
                  onChange={e => setCustY(Number(e.target.value))}
                  className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-gray-500 block mb-1">拟派发货单需求量 (件)</label>
              <input 
                type="number" 
                value={reqQty} 
                onChange={e => setReqQty(Number(e.target.value))}
                className="w-full text-xs px-2.5 py-1.5 border border-zinc-200 rounded-lg outline-none font-mono"
              />
            </div>

            {/* 计算调度推荐 */}
            <div className="pt-2 border-t border-zinc-100 space-y-2">
              <span className="text-[10px] text-gray-400 uppercase font-semibold">最优供给仓推荐</span>
              {recommendedWh && recommendedWh.suitabilityScore > 0 ? (
                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-bold text-emerald-950 truncate max-w-[150px]">{recommendedWh.name}</h4>
                    <span className="text-[10px] bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded font-mono">
                      适宜度: {recommendedWh.suitabilityScore}
                    </span>
                  </div>
                  <div className="text-[10px] text-emerald-800 mt-1.5 space-y-0.5">
                    <p>直线几何位移跨度: {recommendedWh.distance}</p>
                    <p>仓位实物库存保障: 可履约</p>
                  </div>
                  <button
                    onClick={() => handleExecuteDispatch(recommendedWh.id)}
                    className="w-full bg-emerald-700 text-white py-1.5 rounded-lg text-[10px] font-semibold mt-3 hover:bg-emerald-800 transition shadow-sm cursor-pointer flex justify-center items-center gap-1"
                  >
                    <Navigation className="w-3 h-3" />
                    确定向该中心调拨发货
                  </button>
                </div>
              ) : (
                <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-100 flex gap-2 items-start text-rose-800">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <p className="text-[10px]">没有仓储节点能够足额支付本次实物出库。请申请备货补足短缺。</p>
                </div>
              )}
            </div>

            {/* 完整仓库路由链评分 */}
            <div>
              <span className="text-[10px] text-gray-400 block mb-2 font-semibold">多路径履约路由评分链</span>
              <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                {dispatchResults.map((res, i) => (
                  <div key={res.id} className="flex justify-between items-center text-[10px] p-2 bg-zinc-50 border border-zinc-100 rounded-lg">
                    <span className="text-gray-700 max-w-[150px] truncate">{res.name}</span>
                    <span className="text-zinc-500 font-mono">
                      {res.canFulfill ? `位移 ${res.distance} / 分值 ${res.suitabilityScore}` : '库存不足，无法分配'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
