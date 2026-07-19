import json
import os
import uuid
from datetime import datetime

TOPOLOGIES_DIR = "e:\\coding\\lianganpilang_restructure2\\topologies"

COMPONENT_DEFS = {
    'single-photon-source': {
        'name': '单光子源',
        'category': 'prep',
        'params': {
            'wavelength': {'default': 1550, 'min': 600, 'max': 2000, 'unit': 'nm'},
            'repetitionRate': {'default': 1, 'min': 0.1, 'max': 10, 'unit': 'GHz'},
            'darkCount': {'default': 100, 'min': 0, 'max': 10000, 'unit': 'cps'}
        }
    },
    'entangled-source': {
        'name': '纠缠态源',
        'category': 'prep',
        'params': {
            'entangledType': {'default': 'Bell|Phi+', 'options': ['Bell|Phi+', 'Bell|Psi+', 'Bell|Psi-']},
            'fidelity': {'default': 0.95, 'min': 0, 'max': 1, 'step': 0.01}
        }
    },
    'laser-source': {
        'name': '激光源',
        'category': 'prep',
        'params': {
            'power': {'default': 1, 'min': 0.1, 'max': 100, 'unit': 'mW'},
            'wavelength': {'default': 1550, 'min': 600, 'max': 2000, 'unit': 'nm'}
        }
    },
    'decoy-source': {
        'name': '诱饵态源',
        'category': 'prep',
        'params': {
            'decoyIntensity': {'default': 0.5, 'min': 0, 'max': 1, 'step': 0.1},
            'decoyProbability': {'default': 0.5, 'min': 0, 'max': 1, 'step': 0.1}
        }
    },
    'polarization-controller': {
        'name': '偏振控制器',
        'category': 'control',
        'params': {
            'rotationAngle': {'default': 0, 'min': 0, 'max': 360, 'unit': '°'},
            'polarization': {'default': 'H', 'options': ['H', 'V', 'D', 'A', 'R', 'L']}
        }
    },
    'phase-modulator': {
        'name': '相位调制器',
        'category': 'control',
        'params': {
            'phaseShift': {'default': 0, 'min': 0, 'max': 360, 'unit': '°'},
            'modulationSpeed': {'default': 10, 'min': 1, 'max': 100, 'unit': 'Gbps'}
        }
    },
    'attenuator': {
        'name': '衰减器',
        'category': 'control',
        'params': {
            'attenuation': {'default': 30, 'min': 0, 'max': 100, 'unit': 'dB'},
            'insertionLoss': {'default': 3, 'min': 0, 'max': 10, 'unit': 'dB'}
        }
    },
    'wdm': {
        'name': '波分复用器',
        'category': 'control',
        'params': {
            'channels': {'default': 4, 'min': 2, 'max': 16},
            'channelSpacing': {'default': 100, 'min': 25, 'max': 200, 'unit': 'GHz'}
        }
    },
    'beam-splitter': {
        'name': '分束器',
        'category': 'control',
        'params': {
            'splitRatio': {'default': 50, 'min': 0, 'max': 100, 'unit': '%'},
            'type': {'default': '50:50', 'options': ['50:50', '70:30', '90:10']}
        }
    },
    'single-photon-detector': {
        'name': '单光子探测器',
        'category': 'measure',
        'params': {
            'efficiency': {'default': 80, 'min': 0, 'max': 100, 'unit': '%'},
            'darkCountRate': {'default': 100, 'min': 0, 'max': 10000, 'unit': 'cps'},
            'deadTime': {'default': 50, 'min': 10, 'max': 1000, 'unit': 'ns'}
        }
    },
    'polarization-analyzer': {
        'name': '偏振分析器',
        'category': 'measure',
        'params': {
            'basis': {'default': 'Rectilinear|Z/H', 'options': ['Rectilinear|Z/H', 'Diagonal|D/A', 'Circular|R/L']},
            'efficiency': {'default': 90, 'min': 0, 'max': 100, 'unit': '%'}
        }
    },
    'bell-measurement': {
        'name': 'Bell态测量',
        'category': 'measure',
        'params': {
            'measurementType': {'default': 'Complete|Bell', 'options': ['Complete|Bell', 'Partial']},
            'efficiency': {'default': 85, 'min': 0, 'max': 100, 'unit': '%'}
        }
    },
    'homodyne-detector': {
        'name': '平衡零差探测器',
        'category': 'measure',
        'params': {
            'efficiency': {'default': 95, 'min': 0, 'max': 100, 'unit': '%'},
            'electronicNoise': {'default': 0.1, 'min': 0, 'max': 10, 'unit': 'dB'}
        }
    },
    'fiber-channel': {
        'name': '光纤信道',
        'category': 'trans',
        'params': {
            'length': {'default': 10, 'min': 0.1, 'max': 1000, 'unit': 'km'},
            'attenuation': {'default': 0.2, 'min': 0.1, 'max': 1, 'unit': 'dB/km'},
            'noise': {'default': 0.01, 'min': 0, 'max': 1, 'step': 0.001}
        }
    },
    'free-space-channel': {
        'name': '自由空间信道',
        'category': 'trans',
        'params': {
            'distance': {'default': 1, 'min': 0.1, 'max': 10000, 'unit': 'km'},
            'atmosphericLoss': {'default': 3, 'min': 0, 'max': 50, 'unit': 'dB'},
            'turbulence': {'default': 0.1, 'min': 0, 'max': 1, 'step': 0.01}
        }
    },
    'quantum-memory': {
        'name': '量子存储器',
        'category': 'trans',
        'params': {
            'storageTime': {'default': 1, 'min': 0.001, 'max': 1000, 'unit': 'ms'},
            'fidelity': {'default': 0.9, 'min': 0, 'max': 1, 'step': 0.01},
            'efficiency': {'default': 80, 'min': 0, 'max': 100, 'unit': '%'}
        }
    },
    'quantum-repeater': {
        'name': '量子中继器',
        'category': 'trans',
        'params': {
            'entanglementSwapping': {'default': True},
            'purification': {'default': True},
            'purificationRounds': {'default': 3, 'min': 1, 'max': 10}
        }
    },
    'trusted-relay': {
        'name': '可信中继',
        'category': 'trans',
        'params': {
            'securityLevel': {'default': 'High', 'options': ['High', 'Medium', 'Low']},
            'bufferSize': {'default': 1000, 'min': 10, 'max': 100000}
        }
    },
    'alice': {
        'name': 'Alice (发送方)',
        'category': 'classic',
        'params': {
            'keyLength': {'default': 256, 'min': 64, 'max': 4096},
            'basisChoice': {'default': 'Random', 'options': ['Random', 'Fixed']}
        }
    },
    'bob': {
        'name': 'Bob (接收方)',
        'category': 'classic',
        'params': {
            'measurementBasis': {'default': 'Random', 'options': ['Random', 'Fixed-Z', 'Fixed-X']},
            'errorCorrection': {'default': True}
        }
    },
    'eve': {
        'name': 'Eve (窃听者)',
        'category': 'classic',
        'params': {
            'attackType': {'default': 'None', 'options': ['None', 'Intercept-Resend', 'Beam-Split', 'PNS']},
            'attackPower': {'default': 0.5, 'min': 0, 'max': 1, 'step': 0.1}
        }
    },
    'data-processor': {
        'name': '数据处理中心',
        'category': 'classic',
        'params': {
            'processingMode': {'default': 'Real-time', 'options': ['Real-time', 'Batch']},
            'bufferSize': {'default': 10000, 'min': 100, 'max': 1000000}
        }
    }
}

def create_node(node_id, comp_type, x, y, custom_params=None):
    comp_def = COMPONENT_DEFS.get(comp_type, {})
    params = {}
    if comp_def.get('params'):
        for key, pdef in comp_def['params'].items():
            params[key] = custom_params.get(key, pdef['default']) if custom_params else pdef['default']
    return {
        'id': node_id,
        'type': comp_type,
        'label': comp_def.get('name', comp_type),
        'x': x,
        'y': y,
        'params': params
    }

def create_topology(name, description, nodes, links, simulation=None):
    return {
        'version': '2.1.0',
        'name': name,
        'description': description,
        'created': datetime.now().isoformat(),
        'nodes': nodes,
        'links': links,
        'simulation': simulation or {
            'protocol': 'BB84',
            'keyLength': 256,
            'noiseModel': 'depolarizing',
            'runCount': 100
        }
    }

def topology_bb84_basic():
    nodes = [
        create_node('node-1', 'alice', 100, 200, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 200, {'wavelength': 1550, 'repetitionRate': 1, 'darkCount': 100}),
        create_node('node-3', 'polarization-controller', 300, 200, {'rotationAngle': 0, 'polarization': 'H'}),
        create_node('node-4', 'fiber-channel', 450, 200, {'length': 50, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-5', 'polarization-analyzer', 600, 200, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-6', 'single-photon-detector', 700, 200, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-7', 'bob', 800, 200, {'measurementBasis': 'Random', 'errorCorrection': True})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-2', 'to': 'node-3', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-5', 'params': {}},
        {'from': 'node-5', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-7', 'params': {}}
    ]
    return create_topology(
        'BB84基础量子密钥分发系统',
        '标准BB84协议的基础实现，包含Alice发送方、单光子源、偏振控制器、光纤信道、偏振分析器、单光子探测器和Bob接收方',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_entanglement_based():
    nodes = [
        create_node('node-1', 'entangled-source', 400, 100, {'entangledType': 'Bell|Phi+', 'fidelity': 0.95}),
        create_node('node-2', 'fiber-channel', 250, 200, {'length': 30, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-3', 'fiber-channel', 550, 200, {'length': 30, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-4', 'polarization-controller', 150, 300, {'rotationAngle': 0, 'polarization': 'H'}),
        create_node('node-5', 'polarization-controller', 650, 300, {'rotationAngle': 45, 'polarization': 'D'}),
        create_node('node-6', 'alice', 100, 400, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-7', 'bob', 700, 400, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-8', 'bell-measurement', 400, 300, {'measurementType': 'Complete|Bell', 'efficiency': 85})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {'port': 'photon-a'}},
        {'from': 'node-1', 'to': 'node-3', 'params': {'port': 'photon-b'}},
        {'from': 'node-2', 'to': 'node-4', 'params': {}},
        {'from': 'node-3', 'to': 'node-5', 'params': {}},
        {'from': 'node-4', 'to': 'node-6', 'params': {}},
        {'from': 'node-5', 'to': 'node-7', 'params': {}},
        {'from': 'node-2', 'to': 'node-8', 'params': {'port': 'photon-a'}},
        {'from': 'node-3', 'to': 'node-8', 'params': {'port': 'photon-b'}}
    ]
    return create_topology(
        '纠缠态量子通信系统',
        '基于Bell纠缠态的量子通信系统，包含纠缠态源、双路光纤信道、偏振控制器和Bell态测量装置',
        nodes, links,
        {'protocol': 'E91', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_quantum_repeater():
    nodes = [
        create_node('node-1', 'alice', 100, 200, {'keyLength': 512, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 200, {'wavelength': 1550, 'repetitionRate': 2, 'darkCount': 50}),
        create_node('node-3', 'fiber-channel', 350, 200, {'length': 100, 'attenuation': 0.2, 'noise': 0.02}),
        create_node('node-4', 'quantum-repeater', 500, 200, {'entanglementSwapping': True, 'purification': True, 'purificationRounds': 3}),
        create_node('node-5', 'quantum-memory', 500, 350, {'storageTime': 10, 'fidelity': 0.95, 'efficiency': 90}),
        create_node('node-6', 'fiber-channel', 650, 200, {'length': 100, 'attenuation': 0.2, 'noise': 0.02}),
        create_node('node-7', 'polarization-analyzer', 800, 200, {'basis': 'Rectilinear|Z/H', 'efficiency': 95}),
        create_node('node-8', 'single-photon-detector', 900, 200, {'efficiency': 85, 'darkCountRate': 50, 'deadTime': 30}),
        create_node('node-9', 'bob', 1000, 200, {'measurementBasis': 'Random', 'errorCorrection': True})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-2', 'to': 'node-3', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-5', 'params': {}},
        {'from': 'node-4', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-7', 'params': {}},
        {'from': 'node-7', 'to': 'node-8', 'params': {}},
        {'from': 'node-8', 'to': 'node-9', 'params': {}}
    ]
    return create_topology(
        '量子中继器网络',
        '长距离量子通信网络，包含量子中继器和量子存储器，支持纠缠交换和纠缠纯化',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 512, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_satellite_quantum():
    nodes = [
        create_node('node-1', 'alice', 100, 400, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 400, {'wavelength': 1550, 'repetitionRate': 5, 'darkCount': 100}),
        create_node('node-3', 'laser-source', 200, 350, {'power': 10, 'wavelength': 780}),
        create_node('node-4', 'free-space-channel', 400, 250, {'distance': 500, 'atmosphericLoss': 5, 'turbulence': 0.2}),
        create_node('node-5', 'quantum-memory', 500, 100, {'storageTime': 100, 'fidelity': 0.92, 'efficiency': 85}),
        create_node('node-6', 'free-space-channel', 600, 250, {'distance': 500, 'atmosphericLoss': 5, 'turbulence': 0.2}),
        create_node('node-7', 'polarization-analyzer', 800, 400, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-8', 'single-photon-detector', 900, 400, {'efficiency': 80, 'darkCountRate': 200, 'deadTime': 100}),
        create_node('node-9', 'bob', 1000, 400, {'measurementBasis': 'Random', 'errorCorrection': True})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-1', 'to': 'node-3', 'params': {}},
        {'from': 'node-2', 'to': 'node-4', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-5', 'params': {}},
        {'from': 'node-5', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-7', 'params': {}},
        {'from': 'node-7', 'to': 'node-8', 'params': {}},
        {'from': 'node-8', 'to': 'node-9', 'params': {}}
    ]
    return create_topology(
        '卫星量子通信系统',
        '基于自由空间信道的卫星量子通信网络，包含地面站和卫星节点，模拟星地量子通信',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 256, 'noiseModel': 'atmospheric', 'runCount': 100}
    )

def topology_multi_user():
    nodes = [
        create_node('node-1', 'alice', 100, 100, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 100, {'wavelength': 1550, 'repetitionRate': 1, 'darkCount': 100}),
        create_node('node-3', 'wdm', 350, 200, {'channels': 4, 'channelSpacing': 100}),
        create_node('node-4', 'fiber-channel', 500, 100, {'length': 20, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-5', 'fiber-channel', 500, 200, {'length': 30, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-6', 'fiber-channel', 500, 300, {'length': 40, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-7', 'fiber-channel', 500, 400, {'length': 50, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-8', 'bob', 700, 100, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-9', 'polarization-analyzer', 650, 100, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-10', 'single-photon-detector', 680, 100, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-11', 'data-processor', 700, 200, {'processingMode': 'Real-time', 'bufferSize': 10000}),
        create_node('node-12', 'polarization-analyzer', 650, 300, {'basis': 'Diagonal|D/A', 'efficiency': 90}),
        create_node('node-13', 'single-photon-detector', 680, 300, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-14', 'bob', 700, 300, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-15', 'polarization-analyzer', 650, 400, {'basis': 'Circular|R/L', 'efficiency': 90}),
        create_node('node-16', 'single-photon-detector', 680, 400, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-17', 'bob', 700, 400, {'measurementBasis': 'Random', 'errorCorrection': True})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-2', 'to': 'node-3', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {'channel': 1}},
        {'from': 'node-3', 'to': 'node-5', 'params': {'channel': 2}},
        {'from': 'node-3', 'to': 'node-6', 'params': {'channel': 3}},
        {'from': 'node-3', 'to': 'node-7', 'params': {'channel': 4}},
        {'from': 'node-4', 'to': 'node-9', 'params': {}},
        {'from': 'node-9', 'to': 'node-10', 'params': {}},
        {'from': 'node-10', 'to': 'node-8', 'params': {}},
        {'from': 'node-5', 'to': 'node-11', 'params': {}},
        {'from': 'node-6', 'to': 'node-12', 'params': {}},
        {'from': 'node-12', 'to': 'node-13', 'params': {}},
        {'from': 'node-13', 'to': 'node-14', 'params': {}},
        {'from': 'node-7', 'to': 'node-15', 'params': {}},
        {'from': 'node-15', 'to': 'node-16', 'params': {}},
        {'from': 'node-16', 'to': 'node-17', 'params': {}}
    ]
    return create_topology(
        '多用户量子通信网络',
        '支持多用户同时通信的量子网络，使用波分复用技术实现信道共享',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_with_eve():
    nodes = [
        create_node('node-1', 'alice', 100, 200, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 200, {'wavelength': 1550, 'repetitionRate': 1, 'darkCount': 100}),
        create_node('node-3', 'polarization-controller', 300, 200, {'rotationAngle': 0, 'polarization': 'H'}),
        create_node('node-4', 'fiber-channel', 400, 200, {'length': 25, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-5', 'eve', 500, 200, {'attackType': 'Intercept-Resend', 'attackPower': 0.5}),
        create_node('node-6', 'fiber-channel', 600, 200, {'length': 25, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-7', 'polarization-analyzer', 700, 200, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-8', 'single-photon-detector', 800, 200, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-9', 'bob', 900, 200, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-10', 'beam-splitter', 500, 350, {'splitRatio': 50, 'type': '50:50'}),
        create_node('node-11', 'single-photon-detector', 400, 450, {'efficiency': 70, 'darkCountRate': 500, 'deadTime': 100})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-2', 'to': 'node-3', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-5', 'params': {}},
        {'from': 'node-5', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-7', 'params': {}},
        {'from': 'node-7', 'to': 'node-8', 'params': {}},
        {'from': 'node-8', 'to': 'node-9', 'params': {}},
        {'from': 'node-4', 'to': 'node-10', 'params': {}},
        {'from': 'node-10', 'to': 'node-11', 'params': {'port': 'out-1'}},
        {'from': 'node-10', 'to': 'node-5', 'params': {'port': 'out-2'}}
    ]
    return create_topology(
        '带窃听攻击的量子通信系统',
        '包含Eve窃听者的量子通信系统，支持拦截重发攻击、分束攻击和光子数分离攻击',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_decoy_state():
    nodes = [
        create_node('node-1', 'alice', 100, 200, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'decoy-source', 200, 200, {'decoyIntensity': 0.5, 'decoyProbability': 0.5}),
        create_node('node-3', 'phase-modulator', 300, 200, {'phaseShift': 0, 'modulationSpeed': 10}),
        create_node('node-4', 'fiber-channel', 450, 200, {'length': 100, 'attenuation': 0.2, 'noise': 0.02}),
        create_node('node-5', 'polarization-analyzer', 600, 200, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-6', 'single-photon-detector', 700, 200, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-7', 'bob', 800, 200, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-8', 'eve', 500, 300, {'attackType': 'PNS', 'attackPower': 0.8})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-2', 'to': 'node-3', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-5', 'params': {}},
        {'from': 'node-5', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-7', 'params': {}},
        {'from': 'node-4', 'to': 'node-8', 'params': {'monitor': True}}
    ]
    return create_topology(
        '诱饵态量子密钥分发系统',
        '基于诱饵态协议的量子密钥分发系统，抵抗光子数分离攻击',
        nodes, links,
        {'protocol': 'Decoy-BB84', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_hybrid_network():
    nodes = [
        create_node('node-1', 'alice', 100, 300, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 300, {'wavelength': 1550, 'repetitionRate': 1, 'darkCount': 100}),
        create_node('node-3', 'polarization-controller', 300, 300, {'rotationAngle': 0, 'polarization': 'H'}),
        create_node('node-4', 'trusted-relay', 450, 300, {'securityLevel': 'High', 'bufferSize': 1000}),
        create_node('node-5', 'quantum-repeater', 600, 300, {'entanglementSwapping': True, 'purification': True, 'purificationRounds': 3}),
        create_node('node-6', 'fiber-channel', 375, 300, {'length': 50, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-7', 'fiber-channel', 525, 300, {'length': 50, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-8', 'fiber-channel', 675, 300, {'length': 50, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-9', 'polarization-analyzer', 750, 300, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-10', 'single-photon-detector', 850, 300, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-11', 'bob', 950, 300, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-12', 'data-processor', 450, 450, {'processingMode': 'Real-time', 'bufferSize': 10000}),
        create_node('node-13', 'data-processor', 600, 450, {'processingMode': 'Batch', 'bufferSize': 100000})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-2', 'to': 'node-3', 'params': {}},
        {'from': 'node-3', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-7', 'params': {}},
        {'from': 'node-7', 'to': 'node-5', 'params': {}},
        {'from': 'node-5', 'to': 'node-8', 'params': {}},
        {'from': 'node-8', 'to': 'node-9', 'params': {}},
        {'from': 'node-9', 'to': 'node-10', 'params': {}},
        {'from': 'node-10', 'to': 'node-11', 'params': {}},
        {'from': 'node-4', 'to': 'node-12', 'params': {}},
        {'from': 'node-5', 'to': 'node-13', 'params': {}}
    ]
    return create_topology(
        '混合量子经典网络',
        '结合可信中继和量子中继器的混合网络架构，支持经典数据处理和量子态传输',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_test_bed():
    nodes = [
        create_node('node-1', 'alice', 100, 200, {'keyLength': 256, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 200, {'wavelength': 1550, 'repetitionRate': 1, 'darkCount': 100}),
        create_node('node-3', 'entangled-source', 200, 350, {'entangledType': 'Bell|Phi+', 'fidelity': 0.95}),
        create_node('node-4', 'polarization-controller', 300, 200, {'rotationAngle': 0, 'polarization': 'H'}),
        create_node('node-5', 'phase-modulator', 300, 350, {'phaseShift': 0, 'modulationSpeed': 10}),
        create_node('node-6', 'beam-splitter', 420, 275, {'splitRatio': 50, 'type': '50:50'}),
        create_node('node-7', 'fiber-channel', 550, 200, {'length': 10, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-8', 'fiber-channel', 550, 350, {'length': 10, 'attenuation': 0.2, 'noise': 0.01}),
        create_node('node-9', 'attenuator', 650, 200, {'attenuation': 30, 'insertionLoss': 3}),
        create_node('node-10', 'polarization-analyzer', 750, 200, {'basis': 'Rectilinear|Z/H', 'efficiency': 90}),
        create_node('node-11', 'polarization-analyzer', 750, 350, {'basis': 'Diagonal|D/A', 'efficiency': 90}),
        create_node('node-12', 'single-photon-detector', 850, 200, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-13', 'single-photon-detector', 850, 350, {'efficiency': 80, 'darkCountRate': 100, 'deadTime': 50}),
        create_node('node-14', 'bell-measurement', 650, 350, {'measurementType': 'Complete|Bell', 'efficiency': 85}),
        create_node('node-15', 'bob', 950, 200, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-16', 'eve', 500, 450, {'attackType': 'Beam-Split', 'attackPower': 0.3}),
        create_node('node-17', 'data-processor', 600, 450, {'processingMode': 'Real-time', 'bufferSize': 10000})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-1', 'to': 'node-3', 'params': {}},
        {'from': 'node-2', 'to': 'node-4', 'params': {}},
        {'from': 'node-3', 'to': 'node-5', 'params': {}},
        {'from': 'node-4', 'to': 'node-6', 'params': {'port': 'in-1'}},
        {'from': 'node-5', 'to': 'node-6', 'params': {'port': 'in-2'}},
        {'from': 'node-6', 'to': 'node-7', 'params': {'port': 'out-1'}},
        {'from': 'node-6', 'to': 'node-8', 'params': {'port': 'out-2'}},
        {'from': 'node-7', 'to': 'node-9', 'params': {}},
        {'from': 'node-9', 'to': 'node-10', 'params': {}},
        {'from': 'node-10', 'to': 'node-12', 'params': {}},
        {'from': 'node-12', 'to': 'node-15', 'params': {}},
        {'from': 'node-8', 'to': 'node-11', 'params': {}},
        {'from': 'node-11', 'to': 'node-13', 'params': {}},
        {'from': 'node-8', 'to': 'node-14', 'params': {'port': 'photon-a'}},
        {'from': 'node-5', 'to': 'node-14', 'params': {'port': 'photon-b'}},
        {'from': 'node-7', 'to': 'node-16', 'params': {'monitor': True}},
        {'from': 'node-14', 'to': 'node-17', 'params': {}}
    ]
    return create_topology(
        '量子网络安全测试平台',
        '综合性量子网络测试平台，包含多种量子设备和攻击场景，用于安全性能评估',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 256, 'noiseModel': 'depolarizing', 'runCount': 100}
    )

def topology_advanced_satellite():
    nodes = [
        create_node('node-1', 'alice', 100, 400, {'keyLength': 512, 'basisChoice': 'Random'}),
        create_node('node-2', 'single-photon-source', 200, 400, {'wavelength': 1550, 'repetitionRate': 10, 'darkCount': 50}),
        create_node('node-3', 'laser-source', 200, 350, {'power': 50, 'wavelength': 532}),
        create_node('node-4', 'free-space-channel', 350, 250, {'distance': 1200, 'atmosphericLoss': 8, 'turbulence': 0.3}),
        create_node('node-5', 'quantum-memory', 500, 100, {'storageTime': 500, 'fidelity': 0.95, 'efficiency': 90}),
        create_node('node-6', 'quantum-repeater', 500, 200, {'entanglementSwapping': True, 'purification': True, 'purificationRounds': 5}),
        create_node('node-7', 'free-space-channel', 650, 250, {'distance': 1200, 'atmosphericLoss': 8, 'turbulence': 0.3}),
        create_node('node-8', 'polarization-controller', 800, 350, {'rotationAngle': 0, 'polarization': 'H'}),
        create_node('node-9', 'polarization-analyzer', 900, 400, {'basis': 'Rectilinear|Z/H', 'efficiency': 95}),
        create_node('node-10', 'single-photon-detector', 1000, 400, {'efficiency': 85, 'darkCountRate': 50, 'deadTime': 30}),
        create_node('node-11', 'bob', 1100, 400, {'measurementBasis': 'Random', 'errorCorrection': True}),
        create_node('node-12', 'eve', 500, 350, {'attackType': 'Intercept-Resend', 'attackPower': 0.4}),
        create_node('node-13', 'data-processor', 500, 450, {'processingMode': 'Real-time', 'bufferSize': 100000})
    ]
    links = [
        {'from': 'node-1', 'to': 'node-2', 'params': {}},
        {'from': 'node-1', 'to': 'node-3', 'params': {}},
        {'from': 'node-2', 'to': 'node-4', 'params': {}},
        {'from': 'node-3', 'to': 'node-4', 'params': {}},
        {'from': 'node-4', 'to': 'node-5', 'params': {}},
        {'from': 'node-4', 'to': 'node-6', 'params': {}},
        {'from': 'node-5', 'to': 'node-6', 'params': {}},
        {'from': 'node-6', 'to': 'node-7', 'params': {}},
        {'from': 'node-7', 'to': 'node-8', 'params': {}},
        {'from': 'node-8', 'to': 'node-9', 'params': {}},
        {'from': 'node-9', 'to': 'node-10', 'params': {}},
        {'from': 'node-10', 'to': 'node-11', 'params': {}},
        {'from': 'node-4', 'to': 'node-12', 'params': {'monitor': True}},
        {'from': 'node-6', 'to': 'node-13', 'params': {}}
    ]
    return create_topology(
        '高级卫星量子通信系统',
        '复杂的卫星量子通信网络，包含卫星中继、量子存储器和地面站，支持高密钥率传输',
        nodes, links,
        {'protocol': 'BB84', 'keyLength': 512, 'noiseModel': 'atmospheric', 'runCount': 100}
    )

def generate_topologies():
    if not os.path.exists(TOPOLOGIES_DIR):
        os.makedirs(TOPOLOGIES_DIR)
    
    topology_generators = [
        ('bb84_basic', topology_bb84_basic),
        ('entanglement_based', topology_entanglement_based),
        ('quantum_repeater', topology_quantum_repeater),
        ('satellite_quantum', topology_satellite_quantum),
        ('multi_user', topology_multi_user),
        ('with_eve', topology_with_eve),
        ('decoy_state', topology_decoy_state),
        ('hybrid_network', topology_hybrid_network),
        ('test_bed', topology_test_bed),
        ('advanced_satellite', topology_advanced_satellite)
    ]
    
    manifest = {
        'version': '1.0',
        'generatedAt': datetime.now().isoformat(),
        'topologies': []
    }
    
    for name, generator in topology_generators:
        topology = generator()
        filename = f"{name}.qt-topology"
        filepath = os.path.join(TOPOLOGIES_DIR, filename)
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(topology, f, ensure_ascii=False, indent=2)
        
        manifest['topologies'].append({
            'filename': filename,
            'name': topology['name'],
            'description': topology.get('description', ''),
            'nodeCount': len(topology['nodes']),
            'linkCount': len(topology['links']),
            'protocol': topology['simulation']['protocol'],
            'keyLength': topology['simulation']['keyLength'],
            'noiseModel': topology['simulation']['noiseModel'],
            'runCount': topology['simulation']['runCount'],
            'generatedAt': topology['created'],
            'componentTypes': sorted(set(node['type'] for node in topology['nodes']))
        })
        
        print(f"Generated: {filename}")
    
    manifest_path = os.path.join(TOPOLOGIES_DIR, 'manifest.json')
    with open(manifest_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    
    print(f"\nGenerated {len(topology_generators)} topology files")
    print(f"Manifest saved to: {manifest_path}")
    
    return manifest

if __name__ == '__main__':
    generate_topologies()