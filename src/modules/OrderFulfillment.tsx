/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Order, OrderState } from '../types';
import { Play, ArrowRight, XCircle, RotateCcw, Truck, ClipboardList } from 'lucide-react';

const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-1001',
    customerName: '李静安',
    skuId: 'SKU-001',
    quantity: 1,
    totalPrice: 1299,
    currentState: 'allocated',
    stateHistory: [
      { state: 'pending_payment', timestamp: '2026-07-06 08:00:00', operator: '系统自动下单' },
      { state: 'allocated', timestamp: '2026-07-06 08:05:00', operator: '财务系统确认' }
    ],
    shippingAddress: '上海市浦东新区张江高科技园区',
    weightGrams: 320,
  },
  {
    id: 'ORD-1002',
    customerName: '张朝阳',
    skuId: 'SKU-003',
    quantity: 2,
    totalPrice: 7198,
    currentState: 'pending_payment',
    stateHistory: [
      { state: 'pending_payment', timestamp: '2026-07-06 08:12:00', operator: '系统自动下单' }
    ],
    shippingAddress: '北京市海淀区中关村南大街',
    weightGrams: 8400,
  },
  {
    id: 'ORD-1003',
    customerName: '王佳怡',
    skuId: 'SKU-002',
    quantity: 1,
    totalPrice: 499,
    currentState: 'shipped',
    stateHistory: [
      { state: 'pending_payment', timestamp: '2026-07-05 14:00:00', operator: '李明 (操作员)' },
      { state: 'allocated', timestamp: '2026-07-05 14:30:00', operator: '系统仓配路由' },
      { state: 'shipped', timestamp: '2026-07-05 17:00:00', operator: '顺丰自动称重入库' }
    ],
    shippingAddress: '广东省深圳市南山区腾讯大厦',
    weightGrams: 850,
  }
];

export default function OrderFulfillment() {
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(INITIAL_ORDERS[0]);

  // FSM 状态流转转移矩阵：定义合法的状态跳转
  const FSM_TRANSITIONS: Record<OrderState, OrderState[]> = {
    pending_payment: ['allocated', 'cancelled'],
    allocated: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: ['completed'],
    completed: [],
    cancelled: []
  };

  // 状态中文映射
  const STATE_LABELS: Record<OrderState, string> = {
    pending_payment: '待买家付款',
    allocated: '仓储已配货',
    shipped: '包裹已发出',
    delivered: '物流已妥投',
    completed: '交易已完成',
    cancelled: '订单已作废'
  };

  // 状态颜色
  const STATE_COLORS: Record<OrderState, string> = {
    pending_payment: 'bg-amber-100 text-amber-800 border-amber-200',
    allocated: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    shipped: 'bg-blue-100 text-blue-800 border-blue-200',
    delivered: 'bg-purple-100 text-purple-800 border-purple-200',
    completed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    cancelled: 'bg-rose-100 text-rose-800 border-rose-200'
  };

  // 核心规则引擎：物流运费及包裹保费计算
  const calculateLogisticsMetrics = (order: Order) => {
    const basePrice = 12; // 基础首重运费
    const baseWeightLimit = 1000; // 首重限制克数
    const excessRate = 5; // 每超出 500g 增加的金额
    
    let computedShippingFee = basePrice;
    if (order.weightGrams > baseWeightLimit) {
      const overWeight = order.weightGrams - baseWeightLimit;
      const units = Math.ceil(overWeight / 500);
      computedShippingFee += units * excessRate;
    }
    
    // 超高价值保价费用逻辑 (超过 2000 元自动投保，费率为 0.2%)
    const premiumFee = order.totalPrice > 2000 ? Math.round(order.totalPrice * 0.002) : 0;
    
    return {
      shippingFee: computedShippingFee,
      insuranceFee: premiumFee,
      totalLogisticsCost: computedShippingFee + premiumFee
    };
  };

  // 推动 FSM 状态更新逻辑
  const transitionTo = (orderId: string, nextState: OrderState, operatorName: string) => {
    const updated = orders.map(o => {
      if (o.id !== orderId) return o;
      
      // 安全阻断非法的状态跳转行为
      if (!FSM_TRANSITIONS[o.currentState] || !FSM_TRANSITIONS[o.currentState].includes(nextState)) {
        return o;
      }

      const historyLog = {
        state: nextState,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        operator: operatorName
      };

      return {
        ...o,
        currentState: nextState,
        stateHistory: [...o.stateHistory, historyLog]
      };
    });

    setOrders(updated);
    const curr = updated.find(o => o.id === orderId);
    if (curr) setSelectedOrder(curr);
  };

  return (
    <div className="space-y-6" id="order_fulfillment_module">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 tracking-tight">智能订单履约流转</h2>
        <p className="text-xs text-gray-500 mt-1">使用严格有限状态机控制订单履约过程，并在此基础上动态核算发货成本与保价指标。</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧订单队列 */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-zinc-100 bg-zinc-50/50 flex justify-between items-center">
            <span className="text-xs font-semibold text-gray-900 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-zinc-600" />
              履约中心订单列表
            </span>
            <span className="text-[10px] bg-zinc-200 px-2 py-0.5 rounded text-zinc-700 font-mono">
              Q: {orders.length}
            </span>
          </div>
          <div className="divide-y divide-zinc-100 max-h-[500px] overflow-y-auto">
            {orders.map(order => (
              <div
                key={order.id}
                onClick={() => setSelectedOrder(order)}
                className={`p-4 cursor-pointer hover:bg-zinc-50/80 transition-colors ${
                  selectedOrder?.id === order.id ? 'bg-zinc-50/50 border-r-2 border-zinc-900' : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-xs font-mono font-medium text-zinc-500">{order.id}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${STATE_COLORS[order.currentState]}`}>
                    {STATE_LABELS[order.currentState]}
                  </span>
                </div>
                <h4 className="text-xs font-medium text-gray-900 mt-2">
                  买家: {order.customerName}
                </h4>
                <div className="flex justify-between items-center mt-2 text-[10px] text-gray-500">
                  <span>共计 ¥{order.totalPrice}</span>
                  <span>包裹重: {order.weightGrams}g</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧流转大屏 */}
        {selectedOrder ? (
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-zinc-100">
                <div>
                  <span className="text-[10px] text-zinc-500 font-mono">当前处理订单</span>
                  <h3 className="text-base font-semibold text-zinc-900">{selectedOrder.id} ({selectedOrder.customerName})</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-zinc-500 block">当前状态机节点</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATE_COLORS[selectedOrder.currentState]}`}>
                    {STATE_LABELS[selectedOrder.currentState]}
                  </span>
                </div>
              </div>

              {/* 核心算法：物流测算 */}
              {(() => {
                const metrics = calculateLogisticsMetrics(selectedOrder);
                return (
                  <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-100 grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[10px] text-gray-500 block">基础运费成本</span>
                      <span className="text-xs font-semibold text-gray-900">¥{metrics.shippingFee}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 block">保额估值费用</span>
                      <span className="text-xs font-semibold text-gray-900">¥{metrics.insuranceFee}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-500 block">运费综合溢价</span>
                      <span className="text-xs font-semibold text-indigo-600">¥{metrics.totalLogisticsCost}</span>
                    </div>
                  </div>
                );
              })()}

              {/* 订单流转机执行器 */}
              <div>
                <h4 className="text-xs font-semibold text-gray-700 mb-2.5">可用的状态流转操作 (有限状态机安全保护)</h4>
                <div className="flex flex-wrap gap-2">
                  {FSM_TRANSITIONS[selectedOrder.currentState].length === 0 ? (
                    <p className="text-[11px] text-gray-500 bg-zinc-100 px-3 py-1.5 rounded-lg">该状态处于终态阶段，状态流转控制结束。</p>
                  ) : (
                    FSM_TRANSITIONS[selectedOrder.currentState].map(next => (
                      <button
                        key={next}
                        onClick={() => transitionTo(selectedOrder.id, next, '高级运营官')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer flex items-center gap-1.5 transition-all ${
                          next === 'cancelled'
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                            : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-sm'
                        }`}
                      >
                        {next === 'cancelled' ? <XCircle className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        流转至「{STATE_LABELS[next]}」
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* 轨迹记录 */}
              <div className="pt-2">
                <h4 className="text-xs font-semibold text-gray-700 mb-2">审计追踪 - 履约轨迹记录表</h4>
                <div className="relative border-l border-zinc-200 pl-4 space-y-4">
                  {selectedOrder.stateHistory.map((history, i) => (
                    <div key={i} className="relative">
                      <div className="absolute -left-[21px] mt-1 w-2.5 h-2.5 rounded-full bg-zinc-900 ring-4 ring-white" />
                      <div className="text-[11px]">
                        <span className="font-semibold text-gray-900 mr-2">[{STATE_LABELS[history.state]}]</span>
                        <span className="text-gray-500">{history.timestamp}</span>
                        <span className="text-zinc-400 mx-2">|</span>
                        <span className="text-zinc-600">经办人: {history.operator}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 flex flex-col items-center justify-center bg-white p-12 rounded-2xl border border-zinc-100">
            <Truck className="w-12 h-12 text-zinc-300" />
            <p className="text-xs text-gray-400 mt-2">请从左侧选择一个订单开始调度履约流程</p>
          </div>
        )}
      </div>
    </div>
  );
}
