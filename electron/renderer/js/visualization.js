/**
 * 量子态可视化模块 - 增强版布洛赫球
 */

class QuantumVisualization {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // 3D 旋转角度
        this.rotationX = 0.3;  // 绕X轴旋转（俯仰）
        this.rotationY = 0;     // 绕Y轴旋转（偏航）
        this.rotationZ = 0;     // 绕Z轴旋转（翻滚）
        
        // 交互状态
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;
        this.autoRotate = false;
        this.animationId = null;
        
        // 当前可视化类型
        this.currentVisualization = 'bloch';
        this.stateData = null;
        
        // 状态向量参数 (球坐标)
        this.theta = Math.PI / 2;  // 极角 (0 到 π)
        this.phi = 0;              // 方位角 (0 到 2π)
        
        // 颜色配置
        this.colors = {
            sphere: '#667eea',
            sphereFill: 'rgba(102, 126, 234, 0.1)',
            grid: 'rgba(102, 126, 234, 0.3)',
            axisX: '#ef4444',
            axisY: '#22c55e',
            axisZ: '#3b82f6',
            vector: '#f59e0b',
            vectorGlow: 'rgba(245, 158, 11, 0.5)',
            text: '#ffffff',
            textDim: 'rgba(255, 255, 255, 0.7)'
        };
        
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
        
        // 鼠标事件
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.onMouseUp());
        this.canvas.addEventListener('mouseleave', () => this.onMouseUp());
        this.canvas.addEventListener('wheel', (e) => this.onWheel(e));
        
        // 触摸事件
        this.canvas.addEventListener('touchstart', (e) => this.onTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => this.onTouchMove(e));
        this.canvas.addEventListener('touchend', () => this.onMouseUp());
        
        // 控制按钮
        document.getElementById('rotate-view')?.addEventListener('click', () => this.toggleRotation());
        document.getElementById('reset-view')?.addEventListener('click', () => this.reset());
        
        // 启动自动旋转
        this.startAutoRotate();
    }

    resize() {
        if (!this.canvas) return;
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.draw();
    }

    // 3D 点投影到 2D
    project3D(x, y, z) {
        // 应用3D旋转矩阵
        // 先绕X轴旋转
        let y1 = y * Math.cos(this.rotationX) - z * Math.sin(this.rotationX);
        let z1 = y * Math.sin(this.rotationX) + z * Math.cos(this.rotationX);
        let x1 = x;
        
        // 再绕Y轴旋转
        let x2 = x1 * Math.cos(this.rotationY) + z1 * Math.sin(this.rotationY);
        let z2 = -x1 * Math.sin(this.rotationY) + z1 * Math.cos(this.rotationY);
        let y2 = y1;
        
        // 最后绕Z轴旋转
        let x3 = x2 * Math.cos(this.rotationZ) - y2 * Math.sin(this.rotationZ);
        let y3 = x2 * Math.sin(this.rotationZ) + y2 * Math.cos(this.rotationZ);
        let z3 = z2;
        
        // 简单透视投影
        const perspective = 800;
        const scale = perspective / (perspective + z3);
        
        return {
            x: x3 * scale,
            y: y3 * scale,
            z: z3,
            scale: scale
        };
    }

    draw() {
        switch (this.currentVisualization) {
            case 'bloch':
                this.drawBlochSphere();
                break;
            case 'probability':
                this.drawProbabilityDistribution();
                break;
            case 'circuit':
                this.drawQuantumCircuit();
                break;
            case 'qsphere':
                this.drawQSphere();
                break;
        }
    }

    drawBlochSphere() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.38;
        
        // 清除画布
        ctx.fillStyle = '#0f0f23';
        ctx.fillRect(0, 0, width, height);
        
        // 绘制背景渐变
        const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius * 2);
        bgGradient.addColorStop(0, 'rgba(102, 126, 234, 0.05)');
        bgGradient.addColorStop(1, 'rgba(15, 15, 35, 1)');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, width, height);
        
        // 计算需要绘制的元素及其深度
        const elements = [];
        
        // 球面上的网格点（用于确定绘制顺序）
        const gridLines = [];
        
        // 经线（纬度圈）
        for (let lat = -75; lat <= 75; lat += 30) {
            const latRad = lat * Math.PI / 180;
            const r = radius * Math.cos(latRad);
            const z = radius * Math.sin(latRad);
            
            for (let lon = 0; lon < 360; lon += 10) {
                const lonRad = lon * Math.PI / 180;
                const x = r * Math.cos(lonRad);
                const y = r * Math.sin(lonRad);
                gridLines.push({ x, y, z, lat, lon });
            }
        }
        
        // 纬线
        for (let lon = 0; lon < 360; lon += 30) {
            const lonRad = lon * Math.PI / 180;
            const rxy = radius;
            
            for (let lat = -90; lat <= 90; lat += 10) {
                const latRad = lat * Math.PI / 180;
                const y = rxy * Math.cos(latRad);
                const z = rxy * Math.sin(latRad);
                const x = rxy * Math.cos(lonRad);
                gridLines.push({ x, y, z, lat, lon });
            }
        }
        
        // 排序网格线点（按深度）
        const sortedGridPoints = gridLines
            .map(p => ({ ...p, proj: this.project3D(p.x, p.y, p.z) }))
            .sort((a, b) => a.proj.z - b.proj.z);
        
        // 绘制球体轮廓（背面）
        this.drawEllipse(ctx, centerX, centerY, radius, radius * 0.3, 0, this.colors.sphereFill, this.colors.grid, 1);
        
        // 绘制纬线（背面部分）
        for (let latAngle = 30; latAngle <= 90; latAngle += 30) {
            const r = radius * Math.cos(latAngle * Math.PI / 180);
            const z = radius * Math.sin(latAngle * Math.PI / 180);
            const proj = this.project3D(0, r, z);
            const projFront = this.project3D(0, -r, z);
            
            // 上半球
            this.drawEllipse(ctx, centerX + proj.x, centerY + proj.y, 
                radius * proj.scale, r * 0.3 * proj.scale, 0, 
                'transparent', this.colors.grid, 1);
        }
        
        // 绘制状态向量
        this.drawStateVector(ctx, centerX, centerY, radius);
        
        // 绘制坐标轴
        this.drawAxes(ctx, centerX, centerY, radius);
        
        // 绘制球体轮廓（正面）
        this.drawEllipse(ctx, centerX, centerY, radius, radius * 0.3, 0, 
            'transparent', this.colors.sphere, 2);
        
        // 绘制坐标轴标签
        this.drawAxisLabels(ctx, centerX, centerY, radius);
        
        // 绘制状态信息
        this.drawStateInfo(ctx, centerX, centerY, radius);
    }

    drawEllipse(ctx, cx, cy, rx, ry, rotation, fillColor, strokeColor, lineWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), rotation, 0, Math.PI * 2);
        if (fillColor && fillColor !== 'transparent') {
            ctx.fillStyle = fillColor;
            ctx.fill();
        }
        if (strokeColor) {
            ctx.strokeStyle = strokeColor;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        }
        ctx.restore();
    }

    drawAxes(ctx, centerX, centerY, radius) {
        const axisLength = radius + 30;
        
        // Z轴（红色）
        const zPos = this.project3D(0, 0, axisLength);
        const zNeg = this.project3D(0, 0, -axisLength);
        this.drawAxis(ctx, centerX + zNeg.x, centerY + zNeg.y, centerX + zPos.x, centerY + zPos.y, this.colors.axisZ);
        
        // X轴（绿色）
        const xPos = this.project3D(axisLength, 0, 0);
        const xNeg = this.project3D(-axisLength, 0, 0);
        this.drawAxis(ctx, centerX + xNeg.x, centerY + xNeg.y, centerX + xPos.x, centerY + xPos.y, this.colors.axisX);
        
        // Y轴（蓝色）
        const yPos = this.project3D(0, axisLength, 0);
        const yNeg = this.project3D(0, -axisLength, 0);
        this.drawAxis(ctx, centerX + yNeg.x, centerY + yNeg.y, centerX + yPos.x, centerY + yPos.y, this.colors.axisY);
    }

    drawAxis(context, x1, y1, x2, y2, color) {
        // 绘制轴线
        context.beginPath();
        context.moveTo(x1, y1);
        context.lineTo(x2, y2);
        context.strokeStyle = color;
        context.lineWidth = 2;
        context.stroke();
        
        // 绘制箭头
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const arrowSize = 8;
        
        context.beginPath();
        context.moveTo(x2, y2);
        context.lineTo(
            x2 - arrowSize * Math.cos(angle - Math.PI / 6),
            y2 - arrowSize * Math.sin(angle - Math.PI / 6)
        );
        context.lineTo(
            x2 - arrowSize * Math.cos(angle + Math.PI / 6),
            y2 - arrowSize * Math.sin(angle + Math.PI / 6)
        );
        context.closePath();
        context.fillStyle = color;
        context.fill();
    }

    drawAxisLabels(ctx, centerX, centerY, radius) {
        const labelOffset = radius + 45;
        
        // Z轴标签
        const zTop = this.project3D(0, 0, labelOffset);
        const zBottom = this.project3D(0, 0, -labelOffset);
        ctx.fillStyle = this.colors.axisZ;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('|0⟩', centerX + zTop.x, centerY + zTop.y - 5);
        ctx.fillText('|1⟩', centerX + zBottom.x, centerY + zBottom.y + 5);
        
        // X轴标签
        const xPos = this.project3D(labelOffset, 0, 0);
        const xNeg = this.project3D(-labelOffset, 0, 0);
        ctx.fillStyle = this.colors.axisX;
        ctx.fillText('|+⟩', centerX + xPos.x + 5, centerY + xPos.y);
        ctx.fillText('|-⟩', centerX + xNeg.x - 5, centerY + xNeg.y);
        
        // Y轴标签
        const yPos = this.project3D(0, labelOffset, 0);
        const yNeg = this.project3D(0, -labelOffset, 0);
        ctx.fillStyle = this.colors.axisY;
        ctx.fillText('|+ᵧ⟩', centerX + yPos.x, centerY + yPos.y - 5);
        ctx.fillText('|-ᵧ⟩', centerX + yNeg.x, centerY + yNeg.y + 5);
    }

    drawStateVector(ctx, centerX, centerY, radius) {
        // 计算状态向量在球面上的位置
        const r = radius * 0.95;
        const x = r * Math.sin(this.theta) * Math.cos(this.phi);
        const y = r * Math.sin(this.theta) * Math.sin(this.phi);
        const z = r * Math.cos(this.theta);
        
        const endPoint = this.project3D(x, y, z);
        
        // 起点（球心）
        const startProj = { x: 0, y: 0 };
        
        // 绘制向量线（带发光效果）
        // 外发光
        ctx.shadowColor = this.colors.vectorGlow;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.moveTo(centerX + startProj.x, centerY + startProj.y);
        ctx.lineTo(centerX + endPoint.x, centerY + endPoint.y);
        ctx.strokeStyle = this.colors.vector;
        ctx.lineWidth = 4;
        ctx.stroke();
        
        // 内部线条
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.moveTo(centerX + startProj.x, centerY + startProj.y);
        ctx.lineTo(centerX + endPoint.x, centerY + endPoint.y);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 绘制端点（带发光）
        ctx.shadowColor = this.colors.vector;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(centerX + endPoint.x, centerY + endPoint.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = this.colors.vector;
        ctx.fill();
        
        // 端点中心
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(centerX + endPoint.x, centerY + endPoint.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        
        // 绘制状态标签
        const labelX = centerX + endPoint.x + 20;
        const labelY = centerY + endPoint.y - 15;
        
        ctx.fillStyle = this.colors.vector;
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('|ψ⟩', labelX, labelY);
        
        // 绘制从球面到状态点的虚线
        const spherePoint = this.project3D(x * 0.7, y * 0.7, z * 0.7);
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(centerX + spherePoint.x, centerY + spherePoint.y);
        ctx.lineTo(centerX + endPoint.x, centerY + endPoint.y);
        ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
    }

    drawStateInfo(ctx, centerX, centerY, radius) {
        // 计算角度（用于显示）
        const thetaDeg = Math.round(this.theta * 180 / Math.PI);
        const phiDeg = Math.round(this.phi * 180 / Math.PI);
        
        // 计算 Bloch 坐标
        const bx = Math.round(Math.sin(this.theta) * Math.cos(this.phi) * 1000) / 1000;
        const by = Math.round(Math.sin(this.theta) * Math.sin(this.phi) * 1000) / 1000;
        const bz = Math.round(Math.cos(this.theta) * 1000) / 1000;
        
        // 绘制信息面板
        const infoX = 20;
        const infoY = this.canvas.height - 100;
        const infoWidth = 200;
        const infoHeight = 80;
        
        ctx.fillStyle = 'rgba(15, 15, 35, 0.8)';
        ctx.strokeStyle = 'rgba(102, 126, 234, 0.3)';
        ctx.lineWidth = 1;
        
        // 圆角矩形
        this.roundRect(ctx, infoX, infoY, infoWidth, infoHeight, 8);
        ctx.fill();
        ctx.stroke();
        
        // 信息文本
        ctx.fillStyle = this.colors.text;
        ctx.font = '12px Consolas';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        const info = [
            `角度: θ=${thetaDeg}° φ=${phiDeg}°`,
            `Bloch: (${bx}, ${by}, ${bz})`,
            `拖拽旋转 | 滚轮缩放`
        ];
        
        info.forEach((text, i) => {
            ctx.fillText(text, infoX + 12, infoY + 12 + i * 20);
        });
        
        // 旋转控制提示
        if (this.autoRotate) {
            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'right';
            ctx.fillText('● 自动旋转中', this.canvas.width - 20, 20);
        }
    }

    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    drawProbabilityDistribution() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        // 清除画布
        ctx.fillStyle = '#0f0f23';
        ctx.fillRect(0, 0, width, height);
        
        const padding = 60;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        // 获取概率数据
        let probs;
        if (this.stateData && this.stateData.probabilities) {
            probs = this.stateData.probabilities;
        } else {
            // 基于当前 Bloch 球状态计算概率
            probs = [
                Math.cos(this.theta / 2) ** 2,
                Math.sin(this.theta / 2) ** 2
            ];
        }
        
        const barWidth = chartWidth / probs.length - 30;
        const maxBarHeight = chartHeight * 0.8;
        
        // 绘制标题
        ctx.fillStyle = this.colors.text;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('量子态概率分布', width / 2, 35);
        
        // 绘制条形
        probs.forEach((prob, i) => {
            const x = padding + i * (barWidth + 30);
            const barHeight = prob * maxBarHeight;
            const y = height - padding - barHeight;
            
            // 条形渐变
            const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(0.5, '#764ba2');
            gradient.addColorStop(1, '#f093fb');
            
            // 圆角条形
            ctx.fillStyle = gradient;
            this.roundRect(ctx, x, y, barWidth, barHeight, 8);
            ctx.fill();
            
            // 条形顶部高亮
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.roundRect(ctx, x, y, barWidth, 6, 4);
            ctx.fill();
            
            // 基态标签
            ctx.fillStyle = this.colors.text;
            ctx.font = 'bold 14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`|${i}⟩`, x + barWidth / 2, height - padding + 25);
            
            // 概率值
            ctx.fillStyle = '#667eea';
            ctx.font = 'bold 16px Arial';
            ctx.fillText((prob * 100).toFixed(1) + '%', x + barWidth / 2, y - 15);
        });
        
        // Y轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.stroke();
        
        // Y轴标签
        ctx.fillStyle = this.colors.textDim;
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('概率', padding - 35, height / 2);
        
        // 刻度
        for (let i = 0; i <= 4; i++) {
            const y = height - padding - (i / 4) * maxBarHeight;
            ctx.fillText((i / 4).toFixed(2), padding - 10, y + 4);
            
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(padding + chartWidth, y);
            ctx.stroke();
        }
    }

    drawQuantumCircuit() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        ctx.fillStyle = '#0f0f23';
        ctx.fillRect(0, 0, width, height);
        
        const padding = 80;
        const qubitSpacing = 60;
        const startX = padding;
        const endX = width - padding;
        
        const qubits = 3;
        
        // 标题
        ctx.fillStyle = this.colors.text;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('量子电路', width / 2, 35);
        
        // 绘制量子比特线和门
        const gates = [
            { gate: 'H', qubit: 0, x: 180 },
            { gate: 'X', qubit: 0, x: 300 },
            { gate: 'CNOT', qubit: 1, x: 420, control: 0 },
            { gate: 'H', qubit: 1, x: 540 },
            { gate: 'CNOT', qubit: 2, x: 660, control: 1 }
        ];
        
        const gateColors = {
            'H': '#667eea',
            'X': '#ef4444',
            'Y': '#22c55e',
            'Z': '#3b82f6',
            'CNOT': '#f59e0b',
            'T': '#ec4899',
            'S': '#8b5cf6'
        };
        
        for (let i = 0; i < qubits; i++) {
            const y = padding + i * qubitSpacing;
            
            // 量子比特线
            ctx.strokeStyle = 'rgba(102, 126, 234, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
            ctx.stroke();
            
            // q[i] 标签
            ctx.fillStyle = this.colors.textDim;
            ctx.font = '12px Consolas';
            ctx.textAlign = 'right';
            ctx.fillText(`q[${i}]`, startX - 15, y + 4);
        }
        
        // 绘制门
        gates.forEach(({ gate, qubit, x, control }) => {
            const y = padding + qubit * qubitSpacing;
            const color = gateColors[gate] || '#666';
            
            if (gate === 'CNOT') {
                // 控制位
                const ctrlY = padding + (control || 0) * qubitSpacing;
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(x, ctrlY, 8, 0, Math.PI * 2);
                ctx.fill();
                
                // 目标位圆圈
                ctx.strokeStyle = color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(x, y, 22, 0, Math.PI * 2);
                ctx.stroke();
                
                // ⊕ 符号
                ctx.fillStyle = color;
                ctx.font = 'bold 20px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('⊕', x, y);
                
                // 连接线
                ctx.strokeStyle = color;
                ctx.lineWidth = 2;
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(x, ctrlY + 8);
                ctx.lineTo(x, y - 22);
                ctx.stroke();
                ctx.setLineDash([]);
            } else {
                // 单比特门
                ctx.fillStyle = color;
                ctx.beginPath();
                ctx.arc(x, y, 22, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.fillStyle = '#fff';
                ctx.font = 'bold 18px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(gate, x, y);
            }
        });
        
        // 测量符号
        const measureX = endX - 40;
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 2;
        
        for (let i = 0; i < qubits; i++) {
            const y = padding + i * qubitSpacing;
            
            // 半圆
            ctx.beginPath();
            ctx.arc(measureX, y, 16, Math.PI, 0);
            ctx.stroke();
            
            // 横线
            ctx.beginPath();
            ctx.moveTo(measureX - 16, y);
            ctx.lineTo(measureX + 16, y);
            ctx.stroke();
            
            // M 标签
            ctx.fillStyle = '#22c55e';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('M', measureX, y + 28);
        }
    }

    drawQSphere() {
        const ctx = this.ctx;
        const width = this.canvas.width;
        const height = this.canvas.height;
        
        ctx.fillStyle = '#0f0f23';
        ctx.fillRect(0, 0, width, height);
        
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) * 0.35;
        
        // 标题
        ctx.fillStyle = this.colors.text;
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Q球可视化 (量子态振幅)', width / 2, 35);
        
        // 绘制球面上的概率点
        const numPoints = 15;
        
        for (let i = 0; i <= numPoints; i++) {
            for (let j = 0; j <= numPoints * 2; j++) {
                const theta = (i / numPoints) * Math.PI;
                const phi = (j / (numPoints * 2)) * 2 * Math.PI;
                
                // 计算当前状态在球面上的概率
                const stateProb = Math.cos(theta / 2) ** 2;
                const sinTheta = Math.sin(theta);
                const ampPhase = {
                    real: sinTheta * Math.cos(phi),
                    imag: sinTheta * Math.sin(phi)
                };
                
                // 映射到 Q 球表示
                const x = radius * Math.sin(theta) * Math.cos(phi);
                const y = radius * Math.cos(theta);
                const z = radius * Math.sin(theta) * Math.sin(phi);
                
                const proj = this.project3D(x, y, z);
                
                // 颜色基于幅度
                const amplitude = Math.sqrt(ampPhase.real * ampPhase.real + ampPhase.imag * ampPhase.imag);
                const hue = (Math.atan2(ampPhase.imag, ampPhase.real) + Math.PI) / (2 * Math.PI) * 360;
                
                ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${amplitude * 0.8})`;
                ctx.beginPath();
                ctx.arc(centerX + proj.x, centerY + proj.y, 
                    (3 + amplitude * 8) * proj.scale, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // 球体轮廓
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(102, 126, 234, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // 当前状态点
        const stateX = radius * Math.sin(this.theta) * Math.cos(this.phi);
        const stateY = radius * Math.cos(this.theta);
        const stateZ = radius * Math.sin(this.theta) * Math.sin(this.phi);
        const stateProj = this.project3D(stateX, stateY, stateZ);
        
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(centerX + stateProj.x, centerY + stateProj.y, 12 * stateProj.scale, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // 鼠标事件处理
    onMouseDown(e) {
        this.isDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        this.canvas.style.cursor = 'grabbing';
    }

    onMouseMove(e) {
        if (!this.isDragging) return;
        
        const deltaX = e.clientX - this.lastMouseX;
        const deltaY = e.clientY - this.lastMouseY;
        
        // 更新旋转角度
        this.rotationY += deltaX * 0.01;
        this.rotationX += deltaY * 0.01;
        
        // 限制X轴旋转范围
        this.rotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotationX));
        
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
        
        this.draw();
    }

    onMouseUp() {
        this.isDragging = false;
        this.canvas.style.cursor = 'grab';
    }

    onWheel(e) {
        e.preventDefault();
        
        // 根据当前 theta 调整状态向量
        const delta = e.deltaY > 0 ? 0.05 : -0.05;
        this.theta = Math.max(0.01, Math.min(Math.PI - 0.01, this.theta + delta));
        
        this.draw();
    }

    // 触摸事件
    onTouchStart(e) {
        if (e.touches.length === 1) {
            this.isDragging = true;
            this.lastMouseX = e.touches[0].clientX;
            this.lastMouseY = e.touches[0].clientY;
        }
    }

    onTouchMove(e) {
        if (!this.isDragging || e.touches.length !== 1) return;
        
        const deltaX = e.touches[0].clientX - this.lastMouseX;
        const deltaY = e.touches[0].clientY - this.lastMouseY;
        
        this.rotationY += deltaX * 0.01;
        this.rotationX += deltaY * 0.01;
        this.rotationX = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.rotationX));
        
        this.lastMouseX = e.touches[0].clientX;
        this.lastMouseY = e.touches[0].clientY;
        
        this.draw();
    }

    toggleRotation() {
        this.autoRotate = !this.autoRotate;
        
        if (this.autoRotate) {
            this.startAutoRotate();
            document.getElementById('rotate-view').innerHTML = '<span>⏸</span> 停止';
        } else {
            this.stopAutoRotate();
            document.getElementById('rotate-view').innerHTML = '<span>▶</span> 旋转';
        }
    }

    startAutoRotate() {
        this.autoRotate = true;
        this.autoRotateAnimation();
    }

    autoRotateAnimation() {
        if (!this.autoRotate) return;
        
        this.rotationY += 0.005;
        this.draw();
        
        this.animationId = requestAnimationFrame(() => this.autoRotateAnimation());
    }

    stopAutoRotate() {
        this.autoRotate = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    reset() {
        this.rotationX = 0.3;
        this.rotationY = 0;
        this.rotationZ = 0;
        this.theta = Math.PI / 2;
        this.phi = 0;
        this.stateData = null;
        this.draw();
    }

    setVisualization(type) {
        this.currentVisualization = type;
        this.draw();
    }

    setStateData(data) {
        this.stateData = data;
        if (data && data.theta !== undefined) {
            this.theta = data.theta;
            this.phi = data.phi;
        } else if (data && data.bloch) {
            // 从 Bloch 坐标计算球坐标
            const { x, y, z } = data.bloch;
            this.theta = Math.acos(Math.max(-1, Math.min(1, z)));
            this.phi = Math.atan2(y, x);
        }
        this.draw();
    }

    // 设置量子比特状态（用于外部调用）
    setQubitState(theta, phi) {
        this.theta = theta;
        this.phi = phi;
        this.draw();
    }
}

// 初始化可视化
let quantumViz;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('viz-canvas')) {
        quantumViz = new QuantumVisualization('viz-canvas');
    }
});
