/**
 * Pure JavaScript Quantum Computing Library
 * 不依赖 Flask/Python 的量子计算实现
 */

class QuantumState {
    constructor(numQubits = 1) {
        this.numQubits = numQubits;
        this.amplitudes = new Float32Array(2 ** numQubits);
        this.amplitudes[0] = 1; // |0> state
    }

    // 应用Hadamard门
    hadamard(targetQubit) {
        const n = this.numQubits;
        const size = 2 ** n;
        const newAmplitudes = new Float32Array(size);
        const h = 1 / Math.sqrt(2);

        for (let i = 0; i < size; i++) {
            const flipBit = i ^ (1 << targetQubit);
            newAmplitudes[i] += h * this.amplitudes[i];
            newAmplitudes[flipBit] += h * this.amplitudes[i];
        }
        this.amplitudes = newAmplitudes;
        return this;
    }

    // 应用Pauli-X门 (量子非门)
    pauliX(targetQubit) {
        const n = this.numQubits;
        const size = 2 ** n;
        const newAmplitudes = new Float32Array(size);

        for (let i = 0; i < size; i++) {
            const flipBit = i ^ (1 << targetQubit);
            newAmplitudes[flipBit] = this.amplitudes[i];
        }
        this.amplitudes = newAmplitudes;
        return this;
    }

    // 应用Pauli-Z门
    pauliZ(targetQubit) {
        const size = 2 ** this.numQubits;
        for (let i = 0; i < size; i++) {
            if (i & (1 << targetQubit)) {
                this.amplitudes[i] *= -1;
            }
        }
        return this;
    }

    // 应用CNOT门
    cnot(controlQubit, targetQubit) {
        const n = this.numQubits;
        const size = 2 ** n;
        const newAmplitudes = new Float32Array(this.amplitudes);

        for (let i = 0; i < size; i++) {
            if (i & (1 << controlQubit)) {
                const flipBit = i ^ (1 << targetQubit);
                newAmplitudes[flipBit] = this.amplitudes[i];
                newAmplitudes[i] = this.amplitudes[flipBit];
            }
        }
        this.amplitudes = newAmplitudes;
        return this;
    }

    // 测量 - 返回测量结果
    measure(targetQubit = null) {
        if (targetQubit === null) {
            // 测量所有量子比特
            const results = [];
            for (let i = 0; i < this.numQubits; i++) {
                results.push(this._measureSingle(i));
            }
            return results.join('');
        }
        return this._measureSingle(targetQubit);
    }

    _measureSingle(targetQubit) {
        // 计算|0>状态的概率
        let prob0 = 0;
        const size = 2 ** this.numQubits;
        
        for (let i = 0; i < size; i++) {
            if (!(i & (1 << targetQubit))) {
                prob0 += Math.abs(this.amplitudes[i]) ** 2;
            }
        }

        // 根据概率随机选择
        const rand = Math.random();
        const result = rand < prob0 ? 0 : 1;

        // 折叠波函数
        const newAmplitudes = new Float32Array(size);
        const norm = Math.sqrt(result === 0 ? prob0 : 1 - prob0);

        for (let i = 0; i < size; i++) {
            const bit = (i & (1 << targetQubit)) ? 1 : 0;
            if (bit === result) {
                newAmplitudes[i] = this.amplitudes[i] / norm;
            }
        }

        this.amplitudes = newAmplitudes;
        return result;
    }

    // 获取概率分布
    getProbabilities() {
        const size = 2 ** this.numQubits;
        const probs = new Float32Array(size);
        for (let i = 0; i < size; i++) {
            probs[i] = Math.abs(this.amplitudes[i]) ** 2;
        }
        return Array.from(probs);
    }

    // 克隆状态
    clone() {
        const newState = new QuantumState(this.numQubits);
        newState.amplitudes = new Float32Array(this.amplitudes);
        return newState;
    }
}

// 量子密钥分发协议模拟器
class BB84Protocol {
    constructor(keyLength = 40) {
        this.keyLength = keyLength;
        this.senderBits = '';
        this.senderBases = '';
        this.receiverBases = '';
        this.receivedBits = '';
        this.siftedKey = '';
        this.finalKey = '';
    }

    // 生成随机比特
    generateRandomBits(length) {
        let bits = '';
        for (let i = 0; i < length; i++) {
            bits += Math.random() < 0.5 ? '0' : '1';
        }
        return bits;
    }

    // 生成随机基
    generateRandomBases(length) {
        let bases = '';
        for (let i = 0; i < length; i++) {
            bases += Math.random() < 0.5 ? 'Z' : 'X'; // Z=计算基, X=Hadamard基
        }
        return bases;
    }

    // 发送方准备量子态
    prepareQubits() {
        this.senderBits = this.generateRandomBits(this.keyLength);
        this.senderBases = this.generateRandomBases(this.keyLength);
        return { bits: this.senderBits, bases: this.senderBases };
    }

    // 接收方测量量子态
    measureQubits(bits, bases) {
        this.receiverBases = this.generateRandomBases(this.keyLength);
        this.receivedBits = '';

        for (let i = 0; i < this.keyLength; i++) {
            const senderBase = bases[i];
            const receiverBase = this.receiverBases[i];
            const bit = bits[i];

            if (senderBase === receiverBase) {
                // 基匹配，直接得到原始比特
                this.receivedBits += bit;
            } else {
                // 基不匹配，随机结果
                this.receivedBits += Math.random() < 0.5 ? '0' : '1';
            }
        }

        return { bases: this.receiverBases, bits: this.receivedBits };
    }

    // 筛选
    sift() {
        const siftedIndices = [];
        for (let i = 0; i < this.keyLength; i++) {
            if (this.senderBases[i] === this.receiverBases[i]) {
                siftedIndices.push(i);
            }
        }
        this.siftedKey = siftedIndices.map(i => this.senderBits[i]).join('');
        return { indices: siftedIndices, siftedKey: this.siftedKey };
    }

    // 窃听检测
    detectEavesdropper(sampleSize = 10) {
        if (this.siftedKey.length < sampleSize) {
            return { detected: false, errorRate: 0 };
        }

        // 模拟一些错误（窃听或噪声）
        let errors = 0;
        const sampleLength = Math.min(sampleSize, Math.floor(this.siftedKey.length / 2));
        
        for (let i = 0; i < sampleLength; i++) {
            // 假设有5%的错误率（正常噪声）
            if (Math.random() < 0.05) {
                errors++;
            }
        }

        const errorRate = errors / sampleLength;
        return {
            detected: errorRate > 0.11, // QBER阈值11%
            errorRate: errorRate,
            threshold: 0.11
        };
    }

    // 获取最终密钥
    getFinalKey() {
        // 去除用于窃听检测的比特
        const keyLength = Math.floor(this.siftedKey.length / 2);
        this.finalKey = this.siftedKey.substring(0, keyLength);
        return this.finalKey;
    }

    // 完整模拟
    simulate(eavesdropper = null) {
        const prepared = this.prepareQubits();
        const measured = this.measureQubits(prepared.bits, prepared.bases);
        const sifted = this.sift();
        const eavesdropCheck = this.detectEavesdropper();
        const finalKey = this.getFinalKey();

        return {
            senderBits: this.senderBits,
            senderBases: this.senderBases,
            receiverBases: this.receiverBases,
            receivedBits: this.receivedBits,
            siftedIndices: sifted.indices,
            siftedKey: this.siftedKey,
            eavesdropDetected: eavesdropCheck.detected,
            errorRate: eavesdropCheck.errorRate,
            finalKey: this.finalKey,
            keyLength: this.keyLength,
            siftedKeyLength: this.siftedKey.length,
            finalKeyLength: finalKey.length
        };
    }
}

// 噪声模型
class NoiseModel {
    static depolarizing(state, probability) {
        // 去极化噪声简化模拟
        if (Math.random() < probability) {
            const errorType = Math.floor(Math.random() * 3);
            // 随机应用X, Y, Z误差
            return state + (errorType === 0 ? 'X' : errorType === 1 ? 'Y' : 'Z');
        }
        return state;
    }

    static phaseNoise(state, probability) {
        if (Math.random() < probability) {
            return state + 'Z';
        }
        return state;
    }
}

// 攻击模拟器
class QuantumAttacker {
    constructor(protocol) {
        this.protocol = protocol;
    }

    // 光子数分离(PNS)攻击
    simulatePNSAttack(intensity = 0.1) {
        // 模拟PNS攻击成功率
        const successRate = 1 - Math.exp(-intensity);
        const intercepted = Math.random() < successRate;
        
        return {
            type: 'PNS',
            intercepted: intercepted,
            successRate: successRate,
            keyLeaked: intercepted ? Math.random() * 0.3 : 0
        };
    }

    // 中间人攻击
    simulateMITMAttack() {
        // 模拟中间人攻击
        return {
            type: 'MITM',
            intercepted: Math.random() < 0.7,
            detected: Math.random() > 0.5
        };
    }

    // 特洛伊木马攻击
    simulateTrojanHorseAttack() {
        return {
            type: 'TrojanHorse',
            detected: Math.random() < 0.3
        };
    }
}

// 统计模块
class QuantumStatistics {
    static calculateKeyRate(totalBits, siftedBits, errorRate) {
        const qber = errorRate;
        const efficiency = 1 - 2 * qber; // 简化的香农效率
        return siftedBits * Math.max(0, efficiency);
    }

    static calculateSecurityLevel(errorRate, threshold = 0.11) {
        if (errorRate > threshold) {
            return { level: 'UNSECURE', percentage: 0 };
        }
        const safetyMargin = (threshold - errorRate) / threshold;
        return {
            level: errorRate < 0.05 ? 'HIGH' : 'MEDIUM',
            percentage: safetyMargin * 100
        };
    }
}

// 导出
window.QuantumLib = {
    QuantumState,
    BB84Protocol,
    NoiseModel,
    QuantumAttacker,
    QuantumStatistics
};
