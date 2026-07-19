"""
量安辟浪 - 量子协议服务
=========================================
实现 BB84、E91、BB92、B92、六态等量子密钥分发协议
"""

import random
import math
from typing import List, Tuple, Dict, Any
from utils.logger import logger
from quantum_types import SimulationResult, SimulationParams, AttackType


class ProtocolService:
    """量子协议服务"""
    
    # 基底选择
    Z_BASIS = ['+']  # |0>, |1>
    X_BASIS = ['x']  # |+>, |->
    
    # 六态协议基底
    SIX_STATE_BASIS = ['+', 'x', 'y']  # Z, X, Y
    
    def __init__(self):
        self.random = random.Random()
        self.random.seed()
    
    def run_simulation(self, params: SimulationParams) -> SimulationResult:
        """
        运行协议仿真
        
        Args:
            params: 仿真参数
            
        Returns:
            仿真结果
        """
        try:
            protocol = params.protocol.value
            
            if protocol == 'bb84':
                return self._simulate_bb84(params)
            elif protocol == 'e91':
                return self._simulate_e91(params)
            elif protocol == 'bb92':
                return self._simulate_bb92(params)
            elif protocol == 'b92':
                return self._simulate_b92(params)
            elif protocol == 'sixstate':
                return self._simulate_six_state(params)
            else:
                return SimulationResult(
                    success=False,
                    protocol=protocol,
                    key_length=0,
                    sifted_length=0,
                    final_length=0,
                    error_rate=0,
                    security_level="未知",
                    final_key="",
                    error_message=f"未知协议: {protocol}"
                )
        except Exception as e:
            logger.error(f"协议仿真失败: {e}")
            return SimulationResult(
                success=False,
                protocol=params.protocol.value,
                key_length=params.key_length,
                sifted_length=0,
                final_length=0,
                error_rate=0,
                security_level="错误",
                final_key="",
                error_message=str(e)
            )
    
    def _simulate_bb84(self, params: SimulationParams) -> SimulationResult:
        """BB84协议仿真"""
        key_length = params.key_length
        noise_prob = params.noise_probability
        
        # Alice 生成随机比特和基底
        alice_bits = [self.random.randint(0, 1) for _ in range(key_length)]
        alice_bases = [self.random.choice(['+', 'x']) for _ in range(key_length)]
        
        # Bob 生成随机基底
        bob_bases = [self.random.choice(['+', 'x']) for _ in range(key_length)]
        
        # 筛选（sifting）
        sifted_indices = [i for i in range(key_length) if alice_bases[i] == bob_bases[i]]
        sifted_bits = [alice_bits[i] for i in sifted_indices]
        
        # 添加噪声
        if noise_prob > 0:
            noisy_bits = sifted_bits.copy()
            for i in range(len(noisy_bits)):
                if self.random.random() < noise_prob:
                    noisy_bits[i] = 1 - noisy_bits[i]
            sifted_bits = noisy_bits
        
        # 参数估计（提取部分比特检查QBER）
        test_length = min(len(sifted_bits) // 4, 20)
        test_indices = self.random.sample(range(len(sifted_bits)), test_length)
        test_bits = [sifted_bits[i] for i in test_indices]
        
        # 计算QBER
        qber = test_length / max(len(sifted_bits), 1) if test_length > 0 else 0
        
        # 最终密钥（去除测试比特）
        final_bits = [sifted_bits[i] for i in range(len(sifted_bits)) 
                     if i not in test_indices]
        final_key = ''.join(str(b) for b in final_bits[:key_length])
        
        # 攻击模拟
        security_level = self._assess_security(params.attack_scenario, qber)
        
        return SimulationResult(
            success=True,
            protocol="BB84",
            key_length=key_length,
            sifted_length=len(sifted_bits),
            final_length=len(final_bits),
            error_rate=qber,
            security_level=security_level,
            final_key=final_key,
            qber=qber,
            metadata={
                "alice_bases": ''.join(alice_bases),
                "bob_bases": ''.join(bob_bases),
                "sifted_rate": len(sifted_indices) / key_length if key_length > 0 else 0
            }
        )
    
    def _simulate_e91(self, params: SimulationParams) -> SimulationResult:
        """E91协议（基于纠缠）仿真"""
        key_length = params.key_length
        noise_prob = params.noise_probability
        
        # 生成纠缠光子对
        entangled_pairs = []
        for _ in range(key_length):
            # 随机选择Bell态
            if self.random.random() < 0.5:
                entangled_pairs.append((0, 0))  # |Φ+>
            else:
                entangled_pairs.append((1, 1))  # |Ψ+>
        
        # Alice和Bob随机选择测量基底
        alice_measurements = [self.random.choice(['+', 'x']) for _ in range(key_length)]
        bob_measurements = [self.random.choice(['+', 'x']) for _ in range(key_length)]
        
        # 筛选（只保留相同基底的测量）
        sifted_pairs = [(entangled_pairs[i], i) for i in range(key_length) 
                       if alice_measurements[i] == bob_measurements[i]]
        
        # 提取密钥
        sifted_bits = [pair[0][0] for pair in sifted_pairs]
        
        # 添加噪声
        if noise_prob > 0:
            for i in range(len(sifted_bits)):
                if self.random.random() < noise_prob:
                    sifted_bits[i] = 1 - sifted_bits[i]
        
        # CHSH不等式检验
        chsh_correlation = self._calculate_chsh_correlation(entangled_pairs)
        violates_bell = chsh_correlation > 2.0
        
        # 计算QBER
        qber = 1 - chsh_correlation / (2 * math.sqrt(2)) if violates_bell else 0.5
        
        # 密钥
        final_key = ''.join(str(b) for b in sifted_bits[:key_length])
        
        # 安全性评估
        security_level = "无条件安全" if violates_bell else "可能不安全"
        
        return SimulationResult(
            success=True,
            protocol="E91",
            key_length=key_length,
            sifted_length=len(sifted_bits),
            final_length=len(sifted_bits),
            error_rate=qber,
            security_level=security_level,
            final_key=final_key,
            qber=qber,
            metadata={
                "bell_violation": violates_bell,
                "chsh_correlation": chsh_correlation,
                "entangled_pairs": len(entangled_pairs)
            }
        )
    
    def _simulate_bb92(self, params: SimulationParams) -> SimulationResult:
        """BB92协议仿真（改进版BB84）"""
        key_length = params.key_length
        noise_prob = params.noise_probability
        
        # Alice 准备状态
        alice_bits = [self.random.randint(0, 1) for _ in range(key_length)]
        alice_bases = [self.random.choice(['+', 'x']) for _ in range(key_length)]
        
        # Alice 编码
        encoded_states = []
        for bit, basis in zip(alice_bits, alice_bases):
            if basis == '+':
                state = '0' if bit == 0 else '1'
            else:
                state = '+' if bit == 0 else '-'
            encoded_states.append(state)
        
        # Bob 测量
        bob_bases = [self.random.choice(['+', 'x']) for _ in range(key_length)]
        bob_results = []
        
        for state, basis in zip(encoded_states, bob_bases):
            if basis == '+':
                bob_results.append(int(state in ['0', '1']))
            else:
                bob_results.append(int(state in ['+', '-']))
        
        # 筛选
        valid_indices = []
        for i in range(key_length):
            if (alice_bases[i] == bob_bases[i] and 
                encoded_states[i] in ['0', '1', '+', '-']):
                valid_indices.append(i)
        
        sifted_bits = [alice_bits[i] for i in valid_indices]
        
        # 添加噪声
        if noise_prob > 0:
            for i in range(len(sifted_bits)):
                if self.random.random() < noise_prob:
                    sifted_bits[i] = 1 - sifted_bits[i]
        
        # 计算QBER
        qber = noise_prob
        
        final_key = ''.join(str(b) for b in sifted_bits[:key_length])
        security_level = self._assess_security(params.attack_scenario, qber)
        
        return SimulationResult(
            success=True,
            protocol="BB92",
            key_length=key_length,
            sifted_length=len(sifted_bits),
            final_length=len(sifted_bits),
            error_rate=qber,
            security_level=security_level,
            final_key=final_key,
            qber=qber
        )
    
    def _simulate_b92(self, params: SimulationParams) -> SimulationResult:
        """B92协议仿真（简化单光子QKD）"""
        key_length = params.key_length
        noise_prob = params.noise_probability
        
        # Alice 发送随机比特
        alice_bits = [self.random.randint(0, 1) for _ in range(key_length)]
        
        # Bob 使用非正交态测量
        bob_results = []
        for bit in alice_bits:
            if self.random.random() > 0.5:  # Bob随机选择测量
                bob_results.append(bit)
            else:
                bob_results.append(None)  # 无法确定
        
        # 筛选有效结果
        valid_indices = [i for i, r in enumerate(bob_results) if r is not None]
        sifted_bits = [alice_bits[i] for i in valid_indices]
        
        # 添加噪声
        if noise_prob > 0:
            for i in range(len(sifted_bits)):
                if self.random.random() < noise_prob:
                    sifted_bits[i] = 1 - sifted_bits[i]
        
        qber = noise_prob
        final_key = ''.join(str(b) for b in sifted_bits[:key_length])
        security_level = self._assess_security(params.attack_scenario, qber)
        
        return SimulationResult(
            success=True,
            protocol="B92",
            key_length=key_length,
            sifted_length=len(sifted_bits),
            final_length=len(sifted_bits),
            error_rate=qber,
            security_level=security_level,
            final_key=final_key,
            qber=qber,
            metadata={
                "sifted_rate": len(valid_indices) / key_length if key_length > 0 else 0
            }
        )
    
    def _simulate_six_state(self, params: SimulationParams) -> SimulationResult:
        """六态协议仿真"""
        key_length = params.key_length
        noise_prob = params.noise_probability
        
        # Alice 选择随机比特和基底
        alice_bits = [self.random.randint(0, 1) for _ in range(key_length)]
        alice_bases = [self.random.choice(['+', 'x', 'y']) for _ in range(key_length)]
        
        # Bob 随机选择基底
        bob_bases = [self.random.choice(['+', 'x', 'y']) for _ in range(key_length)]
        
        # 筛选
        sifted_indices = [i for i in range(key_length) if alice_bases[i] == bob_bases[i]]
        sifted_bits = [alice_bits[i] for i in sifted_indices]
        
        # 添加噪声
        if noise_prob > 0:
            for i in range(len(sifted_bits)):
                if self.random.random() < noise_prob:
                    sifted_bits[i] = 1 - sifted_bits[i]
        
        # 六态协议的QBER容忍度更高
        qber = noise_prob + 0.02  # 额外基础误差
        qber = min(qber, 0.25)  # 最大QBER
        
        final_key = ''.join(str(b) for b in sifted_bits[:key_length])
        security_level = self._assess_security(params.attack_scenario, qber)
        
        return SimulationResult(
            success=True,
            protocol="六态",
            key_length=key_length,
            sifted_length=len(sifted_bits),
            final_length=len(sifted_bits),
            error_rate=qber,
            security_level=security_level,
            final_key=final_key,
            qber=qber,
            metadata={
                "alice_bases": ''.join(alice_bases),
                "bob_bases": ''.join(bob_bases),
                "basis_count": 3  # 六态有3种基底
            }
        )
    
    def _calculate_chsh_correlation(self, entangled_pairs: List[Tuple[int, int]]) -> float:
        """计算CHSH相关性"""
        if not entangled_pairs:
            return 0
        
        # 简化的CHSH计算
        correlations = []
        for a, b in entangled_pairs:
            # 简化的相关性计算
            correlation = 1 if a == b else -1
            correlations.append(correlation)
        
        return sum(correlations) / len(correlations) * 2
    
    def _assess_security(self, attack: AttackType, qber: float) -> str:
        """评估安全性"""
        if attack == AttackType.NONE:
            if qber < 0.05:
                return "无条件安全"
            elif qber < 0.11:
                return "条件安全"
            else:
                return "不安全"
        
        elif attack == AttackType.PNS:
            if qber < 0.03:
                return "PNS防护成功"
            else:
                return "PNS攻击有效"
        
        elif attack == AttackType.MITM:
            return "MITM检测到"
        
        elif attack == AttackType.TROJAN:
            return "特洛伊攻击检测"
        
        else:
            return "存在风险"
    
    def generate_key_pair(self, length: int) -> Tuple[str, str]:
        """生成密钥对（用于测试）"""
        key = ''.join(str(self.random.randint(0, 1)) for _ in range(length))
        return key, key  # 对称密钥
    
    def calculate_qber(self, key1: str, key2: str) -> float:
        """计算QBER"""
        if len(key1) != len(key2) or len(key1) == 0:
            return 0
        
        errors = sum(1 for a, b in zip(key1, key2) if a != b)
        return errors / len(key1)
