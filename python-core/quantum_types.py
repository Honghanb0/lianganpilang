"""
量安辟浪 - Python 后端数据类型定义
=========================================
定义量子仿真中使用的数据类型和结构
"""

from dataclasses import dataclass, field
from typing import List, Optional, Dict, Any
from enum import Enum


class ProtocolType(Enum):
    """协议类型枚举"""
    BB84 = "bb84"
    E91 = "e91"
    BB92 = "bb92"
    B92 = "b92"
    SIX_STATE = "sixstate"


class AttackType(Enum):
    """攻击类型枚举"""
    NONE = "none"
    PNS = "pns"           # Photon Number Splitting
    MITM = "mitm"        # Man-In-The-Middle
    TROJAN = "trojan"    # Trojan Horse
    SHOR = "shor"        # Shor's Algorithm
    GROVER = "grover"    # Grover's Algorithm


class NodeType(Enum):
    """节点类型枚举"""
    ALICE = "alice"
    BOB = "bob"
    EVE = "eve"
    SATELLITE = "satellite"
    RELAY = "relay"
    TRUSTED = "trusted"
    ROUTER = "router"


class LinkType(Enum):
    """链路类型枚举"""
    FIBER = "fiber"
    SATELLITE = "satellite"
    QUANTUM = "quantum"
    CLASSICAL = "classical"


@dataclass
class QuantumState:
    """量子态"""
    bits: List[int] = field(default_factory=list)
    bases: List[str] = field(default_factory=list)
    raw: str = ""
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "bits": self.bits,
            "bases": self.bases,
            "raw": self.raw
        }


@dataclass
class SimulationParams:
    """仿真参数"""
    protocol: ProtocolType = ProtocolType.BB84
    key_length: int = 256
    noise_probability: float = 0.05
    attack_scenario: AttackType = AttackType.NONE
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'SimulationParams':
        protocol = ProtocolType(data.get('protocol', 'bb84'))
        attack = AttackType(data.get('attack_scenario', 'none'))
        return cls(
            protocol=protocol,
            key_length=int(data.get('key_length', 256)),
            noise_probability=float(data.get('noise_probability', 0.05)),
            attack_scenario=attack
        )


@dataclass
class SimulationResult:
    """仿真结果"""
    success: bool
    protocol: str
    key_length: int
    sifted_length: int
    final_length: int
    error_rate: float
    security_level: str
    final_key: str
    qber: float = 0.0
    error_message: Optional[str] = None
    metadata: Dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "success": self.success,
            "protocol": self.protocol,
            "key_length": self.key_length,
            "sifted_length": self.sifted_length,
            "final_length": self.final_length,
            "error_rate": self.error_rate,
            "security_level": self.security_level,
            "final_key": self.final_key,
            "qber": self.qber,
            "error_message": self.error_message,
            "metadata": self.metadata
        }


@dataclass
class AttackResult:
    """攻击结果"""
    attack_type: str
    success: bool
    key_recovered: Optional[str] = None
    success_probability: float = 0.0
    computation_cost: float = 0.0
    description: str = ""
    details: Dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "attack_type": self.attack_type,
            "success": self.success,
            "key_recovered": self.key_recovered,
            "success_probability": self.success_probability,
            "computation_cost": self.computation_cost,
            "description": self.description,
            "details": self.details
        }


@dataclass
class TopologyNode:
    """拓扑节点"""
    id: str
    type: str
    label: str
    position: List[float] = field(default_factory=list)
    params: Dict[str, Any] = field(default_factory=dict)
    status: str = "idle"
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "type": self.type,
            "label": self.label,
            "position": self.position,
            "params": self.params,
            "status": self.status
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'TopologyNode':
        return cls(
            id=data.get('id', ''),
            type=data.get('type', ''),
            label=data.get('label', ''),
            position=data.get('position', []),
            params=data.get('params', {}),
            status=data.get('status', 'idle')
        )


@dataclass
class TopologyLink:
    """拓扑链路"""
    id: str
    from_node: str
    to_node: str
    link_type: str = "fiber"
    params: Dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "from": self.from_node,
            "to": self.to_node,
            "type": self.link_type,
            "params": self.params
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'TopologyLink':
        return cls(
            id=data.get('id', ''),
            from_node=data.get('from', ''),
            to_node=data.get('to', ''),
            link_type=data.get('type', 'fiber'),
            params=data.get('params', {})
        )


@dataclass
class TopologyData:
    """拓扑数据"""
    nodes: List[TopologyNode] = field(default_factory=list)
    links: List[TopologyLink] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "nodes": [n.to_dict() for n in self.nodes],
            "links": [l.to_dict() for l in self.links],
            "metadata": self.metadata
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'TopologyData':
        nodes = [TopologyNode.from_dict(n) for n in data.get('nodes', [])]
        links = [TopologyLink.from_dict(l) for l in data.get('links', [])]
        return cls(
            nodes=nodes,
            links=links,
            metadata=data.get('metadata', {})
        )


@dataclass
class TopologySimulationResult:
    """拓扑仿真结果"""
    success: bool
    total_nodes: int
    active_links: int
    avg_qber: float
    avg_key_rate: float
    security_assessment: str
    node_stats: Dict[str, Any] = field(default_factory=dict)
    link_stats: Dict[str, Any] = field(default_factory=dict)
    error_message: Optional[str] = None
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "success": self.success,
            "total_nodes": self.total_nodes,
            "active_links": self.active_links,
            "avg_qber": self.avg_qber,
            "avg_key_rate": self.avg_key_rate,
            "security_assessment": self.security_assessment,
            "node_stats": self.node_stats,
            "link_stats": self.link_stats,
            "error_message": self.error_message
        }


@dataclass 
class HealthCheck:
    """健康检查响应"""
    status: str
    version: str
    timestamp: str
    services: Dict[str, bool] = field(default_factory=dict)
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "status": self.status,
            "version": self.version,
            "timestamp": self.timestamp,
            "services": self.services
        }
