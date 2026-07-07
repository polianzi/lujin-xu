/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User } from '../types';
import { Calendar, ShieldAlert, Cpu } from 'lucide-react';

interface HeaderProps {
  user: User;
}

export default function Header({ user }: HeaderProps) {
  // 获取格式化时间，匹配 2026 年
  const currentFormattedDate = "2026年07月06日 星期一";

  return (
    <header className="h-16 border-b border-zinc-200/80 bg-white px-8 flex items-center justify-between shrink-0" id="header_container">
      {/* 业务分支标识 */}
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
        <span className="text-xs font-semibold text-gray-700">全国线上自营业务单元</span>
        <span className="text-zinc-300">/</span>
        <span className="text-xs text-gray-500">主干履约供应链链路组</span>
      </div>

      {/* 用户会话与日期 */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 font-mono">
          <Calendar className="w-4 h-4 text-zinc-400" />
          <span>{currentFormattedDate}</span>
        </div>

        {/* 权限及会话标签 */}
        <div className="flex items-center gap-3 border-l border-zinc-200 pl-6">
          <div className="text-right">
            <span className="text-xs font-semibold text-zinc-900 block">{user.username}</span>
            <span className="text-[10px] text-zinc-400 font-mono">Token: {user.token}</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-xs font-bold text-zinc-700">
            {user.username.substring(0, 1)}
          </div>
        </div>
      </div>
    </header>
  );
}
