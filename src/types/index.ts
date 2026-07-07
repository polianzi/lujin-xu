/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// 用户角色与认证定义
export interface User {
  username: string;
  role: 'admin' | 'operator' | 'finance' | 'logistic';
  token: string;
}

// 模块 1：商品管理与 SKU 规则引擎
export interface SKU {
  id: string;
  name: string;
  price: number;
  costPrice: number;
  stock: number;
  reservedStock: number;
  safetyStock: number;
  category: string;
  weight: number; // 单位：克
}

// 模块 2：订单履约与有限状态机
export type OrderState = 'pending_payment' | 'allocated' | 'shipped' | 'delivered' | 'completed' | 'cancelled';
export interface Order {
  id: string;
  customerName: string;
  skuId: string;
  quantity: number;
  totalPrice: number;
  currentState: OrderState;
  stateHistory: { state: OrderState; timestamp: string; operator: string }[];
  shippingAddress: string;
  weightGrams: number;
}

// 模块 3：营销中心与多级折扣编译器
export interface Coupon {
  id: string;
  code: string;
  type: 'flat' | 'percentage';
  value: number;
  minPurchase: number;
  priority: number; // 优先级，数字越大越优先应用
}

// 模块 4：客户画像与 RFM 模型
export interface CustomerSegment {
  id: string;
  name: string;
  recencyDays: number; // 上次消费距今
  frequency: number; // 消费频次
  monetary: number; // 消费总额
  scoreR: number; // Recency 得分 1-5
  scoreF: number; // Frequency 得分 1-5
  scoreM: number; // Monetary 得分 1-5
  clusterTag: string; // 高价值客户 / 挽留客户 / 潜力客户 等
}

// 模块 5：售后退款与欺诈风险评分引擎
export interface RefundClaim {
  id: string;
  orderId: string;
  amount: number;
  reason: string;
  status: 'pending' | 'auto_approved' | 'manual_review' | 'rejected';
  riskScore: number; // 0-100 评分，根据退货率和金额动态计算
  historicalReturnRate: number; // 历史退货比例
}

// 模块 7：供应链调度与多仓库派单优化器
export interface Warehouse {
  id: string;
  name: string;
  location: { x: number; y: number }; // 二维坐标计算直线距离
  capacity: number;
  availableStock: number;
}

// 模块 8：财务结算与复式记账一致性核算
export interface LedgerEntry {
  id: string;
  timestamp: string;
  debitAccount: string; // 借方账户
  creditAccount: string; // 贷方账户
  amount: number;
  orderId?: string;
  isBalanced: boolean;
}

// 模块 9：商户结算与多级阶梯佣金
export interface MerchantBill {
  id: string;
  merchantName: string;
  salesVolume: number;
  rawRevenue: number;
  commissionRate: number; // 阶梯佣金率
  platformFee: number;
  payoutAmount: number;
}

// 模块 10：智能质检与订单模式异常分析
export interface AnomalyLog {
  id: string;
  targetId: string;
  type: 'high_frequency' | 'price_leakage' | 'address_mismatch';
  severity: 'low' | 'medium' | 'high';
  description: string;
  timestamp: string;
}
