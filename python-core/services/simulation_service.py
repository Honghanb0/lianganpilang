"""
量安辟浪 - 仿真服务
=========================================
提供拓扑仿真、攻击模拟等功能
"""

import random
import math
from typing import Dict, Any, List
from utils.logger import logger
from quantum_types import (
    TopologyData, TopologySimulationResult, 
    AttackResult, AttackType
)


class SimulationService:
    """仿真服务"""
    
    def __init__(self):
        self.random = random.Random()
        self.random.seed()
    
    def simulate_topology(self, topology: TopologyData) -> TopologySimulationResult:
        """
        仿真量子通信网络拓扑
        
        Args:
            topology: 拓扑数据
            
        Returns:
            仿真结果
        """
        try:
            logger.info(f"开始拓扑仿真: {len(topology.nodes)} 个节点, {len(topology.links)} 条链路")
            
            if not topology.nodes or len(topology.nodes) < 2:
                return TopologySimulationResult(
                    success=False,
                    total_nodes=0,
                    active_links=0,
                    avg_qber=0,
                    avg_key_rate=0,
                    security_assessment="拓扑节点不足",
                    error_message="需要至少2个节点"
                )
            
            # 计算活跃链路数
            active_links = len(topology.links)
            
            # 计算平均QBER（模拟）
            base_qber = self._calculate_base_qber(topology)
            
            # 计算平均密钥速率
            avg_key_rate = self._calculate_avg_key_rate(topology)
            
            # 安全评估
            security_assessment = self._assess_network_security(
                len(topology.nodes),
                active_links,
                base_qber
            )
            
            # 节点统计
            node_stats = self._calculate_node_stats(topology)
            
            # 链路统计
            link_stats = self._calculate_link_stats(topology)
            
            result = TopologySimulationResult(
                success=True,
                total_nodes=len(topology.nodes),
                active_links=active_links,
                avg_qber=base_qber,
                avg_key_rate=avg_key_rate,
                security_assessment=security_assessment,
                node_stats=node_stats,
                link_stats=link_stats
            )
            
            logger.info(f"拓扑仿真完成: QBER={base_qber:.4f}, 密钥速率={avg_key_rate:.2f} kb/s")
            
            return result
            
        except Exception as e:
            logger.error(f"拓扑仿真失败: {e}")
            return TopologySimulationResult(
                success=False,
                total_nodes=0,
                active_links=0,
                avg_qber=0,
                avg_key_rate=0,
                security_assessment="仿真失败",
                error_message=str(e)
            )
    
    def _calculate_base_qber(self, topology: TopologyData) -> float:
        """计算基础QBER"""
        if not topology.links:
            return 0.0
        
        # 根据链路长度和类型计算QBER
        total_qber = 0.0
        
        for link in topology.links:
            # 基础QBER
            link_qber = 0.01
            
            # 根据链路类型调整
            if link.link_type == 'satellite':
                link_qber = 0.05  # 卫星链路损耗更大
            elif link.link_type == 'fiber':
                # 光纤长度影响
                length = link.params.get('length', 10)
                link_qber = min(0.15, 0.01 + length * 0.001)
            elif link.link_type == 'quantum':
                link_qber = 0.02
            
            # 根据参数微调
            if 'noise' in link.params:
                link_qber += link.params['noise']
            
            total_qber += link_qber
        
        return total_qber / len(topology.links) if topology.links else 0.0
    
    def _calculate_avg_key_rate(self, topology: TopologyData) -> float:
        """计算平均密钥生成速率"""
        if not topology.nodes:
            return 0.0
        
        # 基础速率
        base_rate = 1.0  # kbps
        
        # 根据节点数量调整
        node_factor = min(1.0, 10 / len(topology.nodes))
        
        # 根据链路数量调整
        link_factor = 0.8 + 0.1 * len(topology.links)
        link_factor = min(link_factor, 1.5)
        
        # 计算最终速率
        avg_rate = base_rate * node_factor * link_factor
        
        return round(avg_rate, 2)
    
    def _assess_network_security(
        self, 
        node_count: int, 
        link_count: int, 
        qber: float
    ) -> str:
        """评估网络安全"""
        if qber > 0.15:
            return "高风险 - QBER过高"
        elif qber > 0.11:
            return "中风险 - 检测到窃听"
        elif qber > 0.05:
            return "低风险 - 运行正常"
        elif qber > 0.02:
            return "安全 - 密钥生成正常"
        else:
            return "高度安全 - 最优状态"
    
    def _calculate_node_stats(self, topology: TopologyData) -> Dict[str, Any]:
        """计算节点统计"""
        stats = {
            "total": len(topology.nodes),
            "by_type": {},
            "active": 0,
            "idle": 0
        }
        
        for node in topology.nodes:
            # 按类型统计
            node_type = node.type
            if node_type not in stats["by_type"]:
                stats["by_type"][node_type] = 0
            stats["by_type"][node_type] += 1
            
            # 按状态统计
            if node.status == "active":
                stats["active"] += 1
            else:
                stats["idle"] += 1
        
        return stats
    
    def _calculate_link_stats(self, topology: TopologyData) -> Dict[str, Any]:
        """计算链路统计"""
        stats = {
            "total": len(topology.links),
            "by_type": {},
            "quantum_links": 0,
            "classical_links": 0
        }
        
        for link in topology.links:
            # 按类型统计
            link_type = link.link_type
            if link_type not in stats["by_type"]:
                stats["by_type"][link_type] = 0
            stats["by_type"][link_type] += 1
            
            # 量子链路统计
            if link_type in ['quantum', 'fiber', 'satellite']:
                stats["quantum_links"] += 1
            else:
                stats["classical_links"] += 1
        
        return stats
    
    def simulate_attack(self, attack_type: AttackType, params: Dict[str, Any]) -> AttackResult:
        """
        模拟攻击
        
        Args:
            attack_type: 攻击类型
            params: 攻击参数
            
        Returns:
            攻击结果
        """
        logger.info(f"执行攻击仿真: {attack_type.value}")
        
        try:
            if attack_type == AttackType.SHOR:
                return self._simulate_shor_attack(params)
            elif attack_type == AttackType.GROVER:
                return self._simulate_grover_attack(params)
            elif attack_type == AttackType.PNS:
                return self._simulate_pns_attack(params)
            elif attack_type == AttackType.MITM:
                return self._simulate_mitm_attack(params)
            else:
                return AttackResult(
                    attack_type=attack_type.value,
                    success=False,
                    description="未知攻击类型"
                )
        except Exception as e:
            logger.error(f"攻击仿真失败: {e}")
            return AttackResult(
                attack_type=attack_type.value,
                success=False,
                description="攻击仿真出错",
                details={"error": str(e)}
            )
    
    def _simulate_shor_attack(self, params: Dict[str, Any]) -> AttackResult:
        """Shor算法攻击模拟
        
        Shor算法可以在多项式时间内分解大整数，对RSA构成威胁。
        需要约4*n个量子比特来分解n位整数。
        当前量子计算机约有100-1000个物理量子比特。
        """
        key_size = params.get('key_size', 2048)  # RSA密钥位数
        
        # Shor算法复杂度 O((log N)^3 * log log N)
        # 分解N位数需要的量子比特数约为4*log2(N)
        # 例如：分解2048位RSA需要约8192个逻辑量子比特
        required_qubits = 4 * key_size  # 粗略估计
        
        # 分解复杂度
        n_value = params.get('n_value', 15)  # 要分解的数
        operations = int(math.pow(math.log(n_value), 3) * 1000)
        
        # 实际Shor算法需要的门操作数近似于多项式复杂度
        # 门深度约为O(n^3)，其中n是分解数的位数
        gate_complexity = key_size ** 3
        
        # 可行性判断：基于当前量子计算发展水平
        # 约需要10000个容错量子比特才能分解RSA-2048
        # 当前(2026年)约1000个物理量子比特，经过纠错约100个逻辑比特
        feasible_threshold = 10000
        is_feasible = required_qubits < feasible_threshold
        
        # 成功概率（理想情况下接近1，但实际有噪声和错误）
        success_prob = 0.99 if is_feasible else 0.01
        
        # 成功判定
        success = self.random.random() < success_prob
        
        return AttackResult(
            attack_type="shor",
            success=success,
            success_probability=success_prob,
            computation_cost=gate_complexity,
            description=f"Shor算法攻击RSA-{key_size}密钥",
            details={
                "target": "RSA加密",
                "gate_complexity": gate_complexity,
                "key_size": key_size,
                "required_qubits": required_qubits,
                "n_value": n_value,
                "feasible": is_feasible,
                "current_capability_note": "当前量子计算机约100-1000个物理量子比特"
            }
        )
    
    def _simulate_grover_attack(self, params: Dict[str, Any]) -> AttackResult:
        """Grover算法攻击模拟"""
        key_length = params.get('key_length', 128)  # AES密钥长度
        
        # Grover算法复杂度 O(sqrt(N))
        # 对于128位密钥，需要约2^64次运算
        operations = int(math.pow(2, key_length / 2))
        
        # 经典搜索需要2^128次
        classical_ops = int(math.pow(2, key_length))
        speedup = classical_ops / operations
        
        success_prob = 0.95
        
        return AttackResult(
            attack_type="grover",
            success=self.random.random() < success_prob,
            success_probability=success_prob,
            computation_cost=operations,
            description=f"Grover算法加速密钥搜索",
            details={
                "target": "对称密钥",
                "key_length": key_length,
                "classical_ops": classical_ops,
                "quantum_ops": operations,
                "speedup": f"{speedup:.2e}x"
            }
        )
    
    def _simulate_pns_attack(self, params: Dict[str, Any]) -> AttackResult:
        """PNS攻击模拟"""
        source_type = params.get('source_type', 'weak_coherent')
        intensity = params.get('intensity', 0.1)  # 平均光子数
        distance = params.get('distance', 50)  # km
        
        # PNS攻击成功率与多光子比例相关
        multi_photon_prob = 1 - (1 + intensity) * math.exp(-intensity)
        
        # 诱饵态可以检测PNS
        decoy_used = params.get('decoy_state', False)
        
        if decoy_used:
            success_prob = 0.1  # 使用诱饵态时攻击成功率很低
            description = "PNS攻击被诱饵态检测"
        else:
            success_prob = multi_photon_prob * 0.8
            description = "PNS攻击可能成功"
        
        return AttackResult(
            attack_type="pns",
            success=self.random.random() < success_prob,
            success_probability=success_prob,
            computation_cost=0,
            description=description,
            details={
                "source_type": source_type,
                "avg_photon_number": intensity,
                "distance_km": distance,
                "multi_photon_prob": multi_photon_prob,
                "decoy_state_used": decoy_used
            }
        )
    
    def _simulate_mitm_attack(self, params: Dict[str, Any]) -> AttackResult:
        """中间人攻击模拟"""
        protocol = params.get('protocol', 'BB84')
        auth_used = params.get('authentication', True)
        
        # 认证可以防止MITM
        if auth_used:
            success_prob = 0.01
            description = "MITM攻击被认证阻止"
        else:
            success_prob = 0.7
            description = "MITM攻击可能成功"
        
        return AttackResult(
            attack_type="mitm",
            success=self.random.random() < success_prob,
            success_probability=success_prob,
            computation_cost=0,
            description=description,
            details={
                "protocol": protocol,
                "authentication_used": auth_used,
                "key_leaked": not auth_used
            }
        )
    
    def optimize_parameters(self, topology: TopologyData) -> Dict[str, Any]:
        """
        优化拓扑参数
        
        Args:
            topology: 拓扑数据
            
        Returns:
            优化后的参数建议
        """
        recommendations = {
            "suggestions": [],
            "estimated_improvement": 0.0
        }
        
        # 检查节点数量
        if len(topology.nodes) < 3:
            recommendations["suggestions"].append({
                "type": "add_relay",
                "priority": "high",
                "message": "建议增加中继节点以提高网络可靠性"
            })
        
        # 检查链路类型
        has_satellite = any(l.link_type == 'satellite' for l in topology.links)
        has_fiber = any(l.link_type == 'fiber' for l in topology.links)
        
        if has_satellite and has_fiber:
            recommendations["suggestions"].append({
                "type": "hybrid_network",
                "priority": "medium",
                "message": "混合网络架构可提供更好的覆盖"
            })
        
        # QBER优化建议
        qber = self._calculate_base_qber(topology)
        if qber > 0.05:
            recommendations["suggestions"].append({
                "type": "reduce_noise",
                "priority": "high",
                "message": "建议使用诱饵态协议降低QBER"
            })
        
        # 估计改进
        if len(recommendations["suggestions"]) > 0:
            recommendations["estimated_improvement"] = 0.15
        
        return recommendations
    
    def calculate_path_loss(self, distance: float, link_type: str) -> float:
        """
        计算路径损耗
        
        Args:
            distance: 距离(km)
            link_type: 链路类型
            
        Returns:
            损耗值(dB)
        """
        if link_type == 'fiber':
            # 光纤损耗 0.2 dB/km
            return distance * 0.2
        elif link_type == 'satellite':
            # 自由空间损耗（简化模型）
            return 20 * math.log10(distance * 1000) + 20 * math.log10(1550) - 148
        elif link_type == 'free_space':
            # 大气损耗
            return 0.5 * distance  # 简化
        else:
            return 0.0
    
    def estimate_key_rate(
        self,
        distance: float,
        link_type: str,
        detector_efficiency: float = 0.15,
        qber: float = 0.02
    ) -> float:
        """
        估算密钥生成速率

        R = pulse_freq * (1/2) * eta_D * mu * e^(-mu) * 10^(-alpha*L/10) * [1 - f * H2(QBER)]

        Args:
            distance: 距离(km)
            link_type: 链路类型
            detector_efficiency: 探测器效率 (默认0.15，与论文一致)
            qber: 量子误码率 (默认0.02)

        Returns:
            密钥速率(bits/s)
        """
        # 论文中的参数
        pulse_freq = 10e6   # 10 MHz 脉冲频率
        mu = 0.1           # 平均光子数
        alpha = 0.2        # 光纤损耗 0.2 dB/km
        f = 1.2            # 纠错效率
        eta_d = detector_efficiency

        # 路径损耗
        loss = self.calculate_path_loss(distance, link_type)
        transmission = math.pow(10, -loss / 10)

        # 二进制熵函数 H2(QBER)
        def h2(p: float) -> float:
            if p <= 0 or p >= 1:
                return 0.0
            return -p * math.log2(p) - (1 - p) * math.log2(1 - p)

        entropy = h2(qber)

        # 密钥速率公式（包含脉冲频率）
        # R = pulse_freq * (1/2) * eta_D * mu * e^(-mu) * T * [1 - f * H2(QBER)]
        rate = (pulse_freq * 0.5 * eta_d * mu * math.exp(-mu) * transmission *
                max(0, 1 - f * entropy))

        return rate
