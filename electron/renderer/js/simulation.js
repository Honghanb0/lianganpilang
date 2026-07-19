/**
 * 仿真模块 - 桥接 quantum-lib.js 和 UI
 */

class SimulationController {
    constructor() {
        this.protocol = null;
        this.results = null;
    }

    // 运行 BB84 协议仿真
    runBB84(keyLength, noiseProb) {
        const bb84 = new QuantumLib.BB84Protocol(keyLength);
        this.results = bb84.simulate();
        return this.results;
    }

    // 运行 E91 协议仿真（简化版）
    runE91(keyLength, noiseProb) {
        // E91 基于纠缠，简化模拟
        const bits = this.generateRandomBits(keyLength);
        const siftedLength = Math.floor(keyLength * 0.5);
        
        return {
            protocol: 'E91',
            keyLength: keyLength,
            siftedKeyLength: siftedLength,
            finalKeyLength: Math.floor(siftedLength * 0.7),
            errorRate: Math.random() * 0.1,
            finalKey: this.generateRandomBits(Math.floor(siftedLength * 0.7)),
            entanglementPairs: keyLength,
            detectedPairs: siftedLength,
            eavesdropDetected: Math.random() < 0.05
        };
    }

    // 运行 BB92 协议仿真
    runBB92(keyLength, noiseProb) {
        const bits = this.generateRandomBits(keyLength);
        const siftedLength = Math.floor(keyLength * 0.25);
        
        return {
            protocol: 'BB92',
            keyLength: keyLength,
            siftedKeyLength: siftedLength,
            finalKeyLength: Math.floor(siftedLength * 0.8),
            errorRate: Math.random() * 0.08,
            finalKey: this.generateRandomBits(Math.floor(siftedLength * 0.8)),
            basisSifted: siftedLength
        };
    }

    // 运行 B92 协议仿真
    runB92(keyLength, noiseProb) {
        const bits = this.generateRandomBits(keyLength);
        const siftedLength = Math.floor(keyLength * 0.25);
        
        return {
            protocol: 'B92',
            keyLength: keyLength,
            siftedKeyLength: siftedLength,
            finalKeyLength: Math.floor(siftedLength * 0.8),
            errorRate: Math.random() * 0.08,
            finalKey: this.generateRandomBits(Math.floor(siftedLength * 0.8)),
            detectionEvents: siftedLength
        };
    }

    // 运行六态协议仿真
    runSixState(keyLength, noiseProb) {
        const bits = this.generateRandomBits(keyLength);
        const siftedLength = Math.floor(keyLength * 0.33);
        
        return {
            protocol: 'SixState',
            keyLength: keyLength,
            siftedKeyLength: siftedLength,
            finalKeyLength: Math.floor(siftedLength * 0.6),
            errorRate: Math.random() * 0.06,
            finalKey: this.generateRandomBits(Math.floor(siftedLength * 0.6)),
            basesUsed: ['Z', 'X', 'Y']
        };
    }

    // 生成随机比特串
    generateRandomBits(length) {
        let bits = '';
        for (let i = 0; i < length; i++) {
            bits += Math.random() < 0.5 ? '0' : '1';
        }
        return bits;
    }

    // 运行指定协议
    run(protocol, keyLength, noiseProb) {
        switch (protocol.toLowerCase()) {
            case 'bb84':
                return this.runBB84(keyLength, noiseProb);
            case 'e91':
                return this.runE91(keyLength, noiseProb);
            case 'bb92':
                return this.runBB92(keyLength, noiseProb);
            case 'b92':
                return this.runB92(keyLength, noiseProb);
            case 'sixstate':
                return this.runSixState(keyLength, noiseProb);
            default:
                return this.runBB84(keyLength, noiseProb);
        }
    }

    // 计算安全性评估
    evaluateSecurity(result) {
        const qber = result.errorRate || 0;
        
        let level, percentage;
        if (qber > 0.11) {
            level = 'UNSECURE';
            percentage = 0;
        } else if (qber < 0.05) {
            level = 'HIGH';
            percentage = 100 - qber * 500;
        } else {
            level = 'MEDIUM';
            percentage = 100 - qber * 400;
        }

        return {
            level,
            percentage: Math.max(0, Math.min(100, percentage)),
            qber,
            threshold: 0.11
        };
    }
}

// 导出
window.SimulationController = SimulationController;
