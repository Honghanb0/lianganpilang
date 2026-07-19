"""
量安辟浪 - Python 后端服务主入口
=========================================
Flask REST API 服务器
提供协议仿真、拓扑仿真、攻击模拟等接口
"""

import os
import sys
import json
import argparse
from datetime import datetime

# 确保当前目录在路径中
_current_dir = os.path.dirname(os.path.abspath(__file__))
if _current_dir not in sys.path:
    sys.path.insert(0, _current_dir)

# 使用 importlib 动态加载模块，避免与系统 types 模块冲突
import importlib

# 加载 utils.logger
spec = importlib.util.spec_from_file_location("utils_logger", os.path.join(_current_dir, "utils", "logger.py"))
utils_logger = importlib.util.module_from_spec(spec)
sys.modules["utils.logger"] = utils_logger
spec.loader.exec_module(utils_logger)
logger = utils_logger.logger

# 加载 types.py（命名为 quantum_types）
spec = importlib.util.spec_from_file_location("quantum_types", os.path.join(_current_dir, "quantum_types.py"))
types_module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(types_module)

# 从 types 模块获取类
SimulationParams = types_module.SimulationParams
SimulationResult = types_module.SimulationResult
AttackResult = types_module.AttackResult
TopologyData = types_module.TopologyData
AttackType = types_module.AttackType
HealthCheck = types_module.HealthCheck

# 加载 services
# protocol_service
spec = importlib.util.spec_from_file_location("protocol_service", os.path.join(_current_dir, "services", "protocol_service.py"))
protocol_service_module = importlib.util.module_from_spec(spec)
sys.modules["services.protocol_service"] = protocol_service_module
spec.loader.exec_module(protocol_service_module)
ProtocolService = protocol_service_module.ProtocolService

# simulation_service  
spec = importlib.util.spec_from_file_location("simulation_service", os.path.join(_current_dir, "services", "simulation_service.py"))
simulation_service_module = importlib.util.module_from_spec(spec)
sys.modules["services.simulation_service"] = simulation_service_module
spec.loader.exec_module(simulation_service_module)
SimulationService = simulation_service_module.SimulationService

# 初始化服务
protocol_service = ProtocolService()
simulation_service = SimulationService()

# 导入Flask
from flask import Flask, request, jsonify

# 创建Flask应用
app = Flask(__name__)
app.config['JSON_SORT_KEYS'] = False


def get_port():
    """获取端口号"""
    return int(os.environ.get('PORT', 5000))


# ==================== 健康检查 ====================

@app.route('/api/v1/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    check = HealthCheck(
        status="healthy",
        version="2.3.0",
        timestamp=datetime.now().isoformat(),
        services={
            "protocol_service": True,
            "simulation_service": True
        }
    )
    return jsonify(check.to_dict())


# ==================== 协议仿真 ====================

@app.route('/api/v1/simulate', methods=['POST'])
def simulate_protocol():
    """
    协议仿真接口
    
    请求体:
    {
        "protocol": "bb84",
        "key_length": 256,
        "noise_probability": 0.05,
        "attack_scenario": "none"
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "请求体不能为空"
            }), 400
        
        # 解析参数
        params = SimulationParams.from_dict(data)
        
        # 运行仿真
        result = protocol_service.run_simulation(params)
        
        return jsonify(result.to_dict())
        
    except Exception as e:
        logger.error(f"协议仿真失败: {e}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/v1/protocols', methods=['GET'])
def get_protocols():
    """获取支持的协议列表"""
    protocols = [
        {"id": "bb84", "name": "BB84", "description": "基础量子密钥分发协议", "security": "无条件安全"},
        {"id": "e91", "name": "E91", "description": "基于纠缠的QKD协议", "security": "无条件安全"},
        {"id": "bb92", "name": "BB92", "description": "改进的QKD协议", "security": "条件安全"},
        {"id": "b92", "name": "B92", "description": "单光子QKD协议", "security": "条件安全"},
        {"id": "sixstate", "name": "六态协议", "description": "三基矢QKD协议", "security": "无条件安全"}
    ]
    return jsonify({"protocols": protocols})


# ==================== 拓扑仿真 ====================

@app.route('/api/v1/topology/simulate', methods=['POST'])
def simulate_topology():
    """
    拓扑仿真接口
    
    请求体:
    {
        "nodes": [
            {"id": "alice", "type": "alice", "label": "Alice", "position": [0, 0, 0]},
            ...
        ],
        "links": [
            {"id": "link1", "from": "alice", "to": "bob", "type": "fiber"},
            ...
        ]
    }
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                "success": False,
                "error": "请求体不能为空"
            }), 400
        
        # 解析拓扑数据
        topology = TopologyData.from_dict(data)
        
        # 运行拓扑仿真
        result = simulation_service.simulate_topology(topology)
        
        return jsonify(result.to_dict())
        
    except Exception as e:
        logger.error(f"拓扑仿真失败: {e}")
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500


@app.route('/api/v1/topology/optimize', methods=['POST'])
def optimize_topology():
    """拓扑参数优化接口"""
    try:
        data = request.get_json()
        topology = TopologyData.from_dict(data)
        
        recommendations = simulation_service.optimize_parameters(topology)
        
        return jsonify(recommendations)
        
    except Exception as e:
        logger.error(f"拓扑优化失败: {e}")
        return jsonify({
            "error": str(e)
        }), 500


# ==================== 攻击模拟 ====================

@app.route('/api/v1/attack/shor', methods=['POST'])
def attack_shor():
    """Shor算法攻击"""
    try:
        params = request.get_json() or {}
        result = simulation_service.simulate_attack(AttackType.SHOR, params)
        return jsonify(result.to_dict())
    except Exception as e:
        logger.error(f"Shor攻击失败: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/v1/attack/grover', methods=['POST'])
def attack_grover():
    """Grover算法攻击"""
    try:
        params = request.get_json() or {}
        result = simulation_service.simulate_attack(AttackType.GROVER, params)
        return jsonify(result.to_dict())
    except Exception as e:
        logger.error(f"Grover攻击失败: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/v1/attack/pns', methods=['POST'])
def attack_pns():
    """PNS攻击"""
    try:
        params = request.get_json() or {}
        result = simulation_service.simulate_attack(AttackType.PNS, params)
        return jsonify(result.to_dict())
    except Exception as e:
        logger.error(f"PNS攻击失败: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/v1/attack/mitm', methods=['POST'])
def attack_mitm():
    """中间人攻击"""
    try:
        params = request.get_json() or {}
        result = simulation_service.simulate_attack(AttackType.MITM, params)
        return jsonify(result.to_dict())
    except Exception as e:
        logger.error(f"MITM攻击失败: {e}")
        return jsonify({"error": str(e)}), 500


@app.route('/api/v1/attacks', methods=['GET'])
def get_attacks():
    """获取支持的攻击类型"""
    attacks = [
        {"id": "shor", "name": "Shor算法攻击", "target": "RSA加密", "severity": "高"},
        {"id": "grover", "name": "Grover算法攻击", "target": "对称密钥", "severity": "中"},
        {"id": "pns", "name": "PNS攻击", "target": "弱激光源", "severity": "高"},
        {"id": "mitm", "name": "中间人攻击", "target": "协议层", "severity": "中"}
    ]
    return jsonify({"attacks": attacks})


# ==================== 辅助接口 ====================

@app.route('/api/v1/calculate/path_loss', methods=['GET'])
def calculate_path_loss():
    """计算路径损耗"""
    distance = request.args.get('distance', type=float, default=10)
    link_type = request.args.get('type', type=str, default='fiber')
    
    loss = simulation_service.calculate_path_loss(distance, link_type)
    
    return jsonify({
        "distance_km": distance,
        "link_type": link_type,
        "path_loss_db": round(loss, 2)
    })


@app.route('/api/v1/estimate/key_rate', methods=['GET'])
def estimate_key_rate():
    """估算密钥速率"""
    distance = request.args.get('distance', type=float, default=10)
    link_type = request.args.get('type', type=str, default='fiber')
    efficiency = request.args.get('efficiency', type=float, default=0.8)
    
    rate = simulation_service.estimate_key_rate(distance, link_type, efficiency)
    
    return jsonify({
        "distance_km": distance,
        "link_type": link_type,
        "key_rate_kbps": round(rate, 4)
    })


# ==================== 错误处理 ====================

@app.errorhandler(404)
def not_found(e):
    return jsonify({"error": "接口不存在"}), 404


@app.errorhandler(500)
def internal_error(e):
    logger.error(f"服务器内部错误: {e}")
    return jsonify({"error": "服务器内部错误"}), 500


# ==================== 主程序 ====================

def run_server(port=None, debug=False):
    """运行服务器"""
    port = port or get_port()
    
    logger.info(f"=" * 50)
    logger.info("量安辟浪 Python 后端服务 v2.3.0")
    logger.info(f"=" * 50)
    logger.info(f"端口: {port}")
    logger.info(f"调试模式: {debug}")
    logger.info(f"=" * 50)
    
    app.run(
        host='0.0.0.0',
        port=port,
        debug=debug,
        threaded=True
    )


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='量安辟浪 Python 后端服务')
    parser.add_argument('--port', '-p', type=int, default=None, help='服务端口')
    parser.add_argument('--debug', '-d', action='store_true', help='调试模式')
    args = parser.parse_args()
    
    run_server(args.port, args.debug)
