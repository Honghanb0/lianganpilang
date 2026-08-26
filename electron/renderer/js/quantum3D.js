/**
 * 量安辟浪 - Three.js 3D量子网络可视化
 * =========================================
 * 使用 Three.js 实现量子网络的3D可视化展示
 * 基于 WebGL 的原生 3D 可视化
 */

/**
 * 量子3D可视化类
 */
class Quantum3DVisualization {
    constructor(container) {
        this.container = container || document.getElementById('viz-3d-viewport');
        this.width = this.container?.clientWidth || 800;
        this.height = this.container?.clientHeight || 600;
        this.useExistingCanvas = true;
        this.canvasId = 'viz-3d-canvas';
        
        // Three.js 对象
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        
        // 节点和链路
        this.nodes = new Map();
        this.links = new Map();
        this.particles = [];
        
        // 状态
        this.isRunning = false;
        this.viewMode = 'top';
        this.animSpeed = 1.0;
        this.particleDensity = 50;
        this.showNodes = true;
        this.showLinks = true;
        this.showParticles = true;
        this.showLabels = true;  // 默认显示设备名称标签
        
        // 仿真叙述浮窗
        this.simulationNarrativeEl = null;
        
        // 攻击状态
        this.attackAnimations = [];
        
        // 动画
        this.animationId = null;
        this.clock = new THREE.Clock();
        
        // 射线检测（用于点击交互）
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredNode = null;
        this.selectedNode = null;
        
        // 事件回调
        this.onNodeClick = null; // 节点点击回调
        this.onNodeHover = null; // 节点悬停回调
        
        // 光源
        this.ambientLight = null;
        this.directionalLight = null;
        this.pointLights = [];
        
        // 材质
        this.materials = this.createMaterials();
        
        // 几何体缓存
        this.geometries = this.createGeometries();
        
        // 初始化
        this.init();
    }
    
    /**
     * 初始化 Three.js 场景
     */
    init() {
        // 获取容器尺寸
        if (this.container) {
            this.width = this.container.clientWidth || 800;
            this.height = this.container.clientHeight || 600;
        }
        
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a1a);
        this.scene.fog = new THREE.Fog(0x0a0a1a, 50, 200);
        
        // 创建相机
        this.camera = new THREE.PerspectiveCamera(60, this.width / this.height, 0.1, 1000);
        
        // 检查是否使用现有canvas
        let targetCanvas = null;
        if (this.useExistingCanvas && this.canvasId) {
            targetCanvas = document.getElementById(this.canvasId);
            if (targetCanvas) {
                // 设置现有canvas的尺寸
                targetCanvas.width = this.width;
                targetCanvas.height = this.height;
            }
        }
        
        // 创建渲染器
        if (targetCanvas) {
            this.renderer = new THREE.WebGLRenderer({ 
                antialias: true,
                alpha: true,
                canvas: targetCanvas
            });
        } else {
            this.renderer = new THREE.WebGLRenderer({ 
                antialias: true,
                alpha: true
            });
            // 添加到容器
            if (this.container) {
                this.container.appendChild(this.renderer.domElement);
            }
        }
        
        this.renderer.setSize(this.width, this.height);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // 添加光源
        this.setupLights();
        
        // 添加辅助网格
        this.addHelperGrid();
        
        // 添加坐标轴
        this.addAxes();
        
        // 鼠标控制
        this.setupControls();
        
        // 设置鼠标点击事件
        this.setupClickEvents();
        
        // 设置视角
        this.setViewMode(this.viewMode || 'top');
        
        // 窗口大小变化监听
        window.addEventListener('resize', () => this.onResize());
        
        console.log('[Quantum3D] 初始化完成, canvas:', this.canvasId, '尺寸:', this.width, 'x', this.height);
    }
    
    /**
     * 设置光源
     */
    setupLights() {
        // 环境光
        this.ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(this.ambientLight);
        
        // 主方向光
        this.directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        this.directionalLight.position.set(50, 100, 50);
        this.directionalLight.castShadow = true;
        this.directionalLight.shadow.mapSize.width = 2048;
        this.directionalLight.shadow.mapSize.height = 2048;
        this.scene.add(this.directionalLight);
        
        // 点光源
        const pointLight1 = new THREE.PointLight(0x667eea, 0.5, 100);
        pointLight1.position.set(-30, 30, -30);
        this.scene.add(pointLight1);
        this.pointLights.push(pointLight1);
        
        const pointLight2 = new THREE.PointLight(0x764ba2, 0.5, 100);
        pointLight2.position.set(30, 30, 30);
        this.scene.add(pointLight2);
        this.pointLights.push(pointLight2);
    }
    
    /**
     * 添加辅助网格
     */
    addHelperGrid() {
        const gridHelper = new THREE.GridHelper(100, 50, 0x2a2a4a, 0x1a1a3a);
        gridHelper.position.y = -0.1;
        this.scene.add(gridHelper);
        this.gridHelper = gridHelper;
    }
    
    /**
     * 添加坐标轴
     */
    addAxes() {
        // X轴 (红色)
        const xMaterial = new THREE.LineBasicMaterial({ color: 0xff4444 });
        const xGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-50, 0, 0),
            new THREE.Vector3(50, 0, 0)
        ]);
        const xLine = new THREE.Line(xGeometry, xMaterial);
        this.scene.add(xLine);
        
        // Y轴 (绿色)
        const yMaterial = new THREE.LineBasicMaterial({ color: 0x44ff44 });
        const yGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, -50, 0),
            new THREE.Vector3(0, 50, 0)
        ]);
        const yLine = new THREE.Line(yGeometry, yMaterial);
        this.scene.add(yLine);
        
        // Z轴 (蓝色)
        const zMaterial = new THREE.LineBasicMaterial({ color: 0x4444ff });
        const zGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, -50),
            new THREE.Vector3(0, 0, 50)
        ]);
        const zLine = new THREE.Line(zGeometry, zMaterial);
        this.scene.add(zLine);
    }
    
    /**
     * 创建仿真叙述浮窗面板
     */
    createSimulationNarrativePanel() {
        const container = this.container || document.getElementById('viz-3d-viewport');
        if (!container) return;
        
        // 如果已存在，先移除
        const existing = document.getElementById('simulation-narrative');
        if (existing) existing.remove();
        
        // 创建浮窗
        const panel = document.createElement('div');
        panel.id = 'simulation-narrative';
        panel.style.cssText = `
            position: absolute;
            bottom: 20px;
            left: 20px;
            right: 20px;
            background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(30, 41, 59, 0.9));
            border: 1px solid rgba(96, 165, 250, 0.3);
            border-radius: 12px;
            padding: 16px 20px;
            color: #e2e8f0;
            font-family: 'Segoe UI', system-ui, sans-serif;
            font-size: 13px;
            line-height: 1.6;
            max-height: 180px;
            overflow-y: auto;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(10px);
            z-index: 100;
            display: none;
        `;
        
        // 标题
        const title = document.createElement('div');
        title.id = 'narrative-title';
        title.style.cssText = `
            font-weight: 600;
            font-size: 14px;
            color: #60a5fa;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
        `;
        title.innerHTML = '<span style="font-size:16px;">📊</span> 仿真过程叙述';
        panel.appendChild(title);
        
        // 内容
        const content = document.createElement('div');
        content.id = 'narrative-content';
        content.style.cssText = 'color: #cbd5e1;';
        panel.appendChild(content);
        
        container.appendChild(panel);
        this.simulationNarrativeEl = panel;
        
        console.log('[Quantum3D] 仿真叙述面板已创建');
    }
    
    /**
     * 根据当前语言获取翻译文本
     */
    getNarrativeText(key, fallback) {
        if (window.i18n && window.i18n.t) {
            const translated = window.i18n.t(key);
            if (translated !== key) return translated;
        }
        return fallback;
    }
    
    /**
     * 显示仿真叙述
     * @param {Object} simulationData - 仿真数据
     */
    showSimulationNarrative(simulationData) {
        const panel = this.simulationNarrativeEl || document.getElementById('simulation-narrative');
        if (!panel) return;
        
        const lang = window.i18n?.getLang() || 'zh';
        const content = document.getElementById('narrative-content');
        const title = document.getElementById('narrative-title');
        
        if (!content) return;
        
        // 更新标题语言
        if (title) {
            title.innerHTML = `<span style="font-size:16px;">📊</span> ${
                lang === 'zh' ? '仿真过程叙述' :
                lang === 'ja' ? 'シミュレーション過程' :
                'Simulation Narrative'
            }`;
        }
        
        const { protocol, keyLength, noiseProb, qber, siftedKeyLength, finalKeyLength, attackScenario } = simulationData;
        
        // 根据语言生成叙述
        let narrative = '';
        
        if (lang === 'zh') {
            narrative = this.generateChineseNarrative(simulationData);
        } else if (lang === 'ja') {
            narrative = this.generateJapaneseNarrative(simulationData);
        } else {
            narrative = this.generateEnglishNarrative(simulationData);
        }
        
        content.innerHTML = narrative;
        panel.style.display = 'block';
        
        console.log('[Quantum3D] 仿真叙述已显示:', simulationData);
    }
    
    /**
     * 生成中文仿真叙述
     */
    generateChineseNarrative(data) {
        const { protocol, keyLength, noiseProb, qber, siftedKeyLength, finalKeyLength, attackScenario } = data;
        
        const protocolNames = {
            'BB84': 'BB84量子密钥分发协议',
            'E91': 'E91纠缠量子密钥分发协议',
            'BB92': 'BB92量子密钥分发协议',
            'B92': 'B92单光子量子密钥分发协议',
            'SIX_STATE': '六态量子密钥分发协议'
        };
        
        const attackNames = {
            'NONE': '无攻击',
            'PNS': '光子数分离(PNS)攻击',
            'MITM': '中间人(MITM)攻击',
            'TROJAN': '特洛伊木马攻击'
        };
        
        const protocolName = protocolNames[protocol] || protocol;
        const attackName = attackNames[attackScenario] || attackScenario || '无攻击';
        const qberPercent = ((qber || 0) * 100).toFixed(2);
        
        let narrative = `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 协议:</span> ${protocolName}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 攻击场景:</span> ${attackName}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 参数设置:</span> 密钥长度=${keyLength}bits, 噪声概率=${noiseProb || 0}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 仿真结果:</span>
        </div>`;
        narrative += `<div style="margin-left:16px;margin-bottom:8px;">
            • 原始密钥: ${keyLength} bits<br>
            • 筛选后密钥: ${siftedKeyLength} bits (保留率: ${((siftedKeyLength/keyLength)*100).toFixed(1)}%)<br>
            • 最终密钥: ${finalKeyLength} bits<br>
            • 量子误码率(QBER): ${qberPercent}%
        </div>`;
        
        // 安全性评估
        const security = qber < 0.05 ? '✓ <span style="color:#22c55e;">安全</span>' : 
                         qber < 0.11 ? '⚠ <span style="color:#f59e0b;">可接受</span>' : 
                         '✗ <span style="color:#ef4444;">不安全</span>';
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 安全性:</span> ${security}
        </div>`;
        
        // 攻击影响
        if (attackScenario && attackScenario !== 'NONE') {
            if (qber > 0.15) {
                narrative += `<div style="color:#ef4444;">
                    ⚠ 检测到潜在窃听！QBER超过安全阈值，建议检查链路安全。
                </div>`;
            }
        }
        
        return narrative;
    }
    
    /**
     * 生成英文仿真叙述
     */
    generateEnglishNarrative(data) {
        const { protocol, keyLength, noiseProb, qber, siftedKeyLength, finalKeyLength, attackScenario } = data;
        
        const attackNames = {
            'NONE': 'No Attack',
            'PNS': 'Photon Number Splitting (PNS) Attack',
            'MITM': 'Man-in-the-Middle (MITM) Attack',
            'TROJAN': 'Trojan Horse Attack'
        };
        
        const qberPercent = ((qber || 0) * 100).toFixed(2);
        
        let narrative = `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ Protocol:</span> ${protocol}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ Attack Scenario:</span> ${attackNames[attackScenario] || 'None'}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ Parameters:</span> Key Length=${keyLength}bits, Noise=${noiseProb || 0}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ Results:</span>
        </div>`;
        narrative += `<div style="margin-left:16px;margin-bottom:8px;">
            • Raw Key: ${keyLength} bits<br>
            • Sifted Key: ${siftedKeyLength} bits (${((siftedKeyLength/keyLength)*100).toFixed(1)}% retained)<br>
            • Final Key: ${finalKeyLength} bits<br>
            • QBER: ${qberPercent}%
        </div>`;
        
        const security = qber < 0.05 ? '✓ <span style="color:#22c55e;">Secure</span>' : 
                         qber < 0.11 ? '⚠ <span style="color:#f59e0b;">Acceptable</span>' : 
                         '✗ <span style="color:#ef4444;">Insecure</span>';
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ Security:</span> ${security}
        </div>`;
        
        return narrative;
    }
    
    /**
     * 生成日文仿真叙述
     */
    generateJapaneseNarrative(data) {
        const { protocol, keyLength, noiseProb, qber, siftedKeyLength, finalKeyLength, attackScenario } = data;
        
        const attackNames = {
            'NONE': '攻撃なし',
            'PNS': '光子数分離(PNS)攻撃',
            'MITM': '中間者(MITM)攻撃',
            'TROJAN': 'トロイの木馬攻撃'
        };
        
        const qberPercent = ((qber || 0) * 100).toFixed(2);
        
        let narrative = `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ プロトコル:</span> ${protocol}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 攻撃シナリオ:</span> ${attackNames[attackScenario] || 'なし'}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ パラメータ:</span> 鍵長=${keyLength}bits, ノイズ=${noiseProb || 0}
        </div>`;
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ 結果:</span>
        </div>`;
        narrative += `<div style="margin-left:16px;margin-bottom:8px;">
            • 生鍵: ${keyLength} bits<br>
            • 篩い分け後: ${siftedKeyLength} bits (${((siftedKeyLength/keyLength)*100).toFixed(1)}%)<br>
            • 最終鍵: ${finalKeyLength} bits<br>
            • QBER: ${qberPercent}%
        </div>`;
        
        const security = qber < 0.05 ? '✓ <span style="color:#22c55e;">安全</span>' : 
                         qber < 0.11 ? '⚠ <span style="color:#f59e0b;">許容可能</span>' : 
                         '✗ <span style="color:#ef4444;">不安全</span>';
        
        narrative += `<div style="margin-bottom:8px;">
            <span style="color:#60a5fa;">▶ セキュリティ:</span> ${security}
        </div>`;
        
        return narrative;
    }
    
    /**
     * 隐藏仿真叙述
     */
    hideSimulationNarrative() {
        const panel = this.simulationNarrativeEl || document.getElementById('simulation-narrative');
        if (panel) {
            panel.style.display = 'none';
        }
    }
    
    /**
     * 设置鼠标控制
     */
    setupControls() {
        // 简单的鼠标控制实现
        this.mouseControls = {
            isDragging: false,
            previousMousePosition: { x: 0, y: 0 },
            rotationSpeed: 0.005,
            targetRotation: { x: 0, y: 0 },
            currentRotation: { x: 0, y: 0 },
            zoomSpeed: 0.001,
            distance: 60
        };
        
        const canvas = this.renderer.domElement;
        
        canvas.addEventListener('mousedown', (e) => {
            this.mouseControls.isDragging = true;
            this.mouseControls.previousMousePosition = { x: e.clientX, y: e.clientY };
        });
        
        canvas.addEventListener('mousemove', (e) => {
            if (!this.mouseControls.isDragging) return;
            
            const deltaX = e.clientX - this.mouseControls.previousMousePosition.x;
            const deltaY = e.clientY - this.mouseControls.previousMousePosition.y;
            
            this.mouseControls.targetRotation.y += deltaX * this.mouseControls.rotationSpeed;
            this.mouseControls.targetRotation.x += deltaY * this.mouseControls.rotationSpeed;
            
            // 限制X轴旋转
            this.mouseControls.targetRotation.x = Math.max(-Math.PI / 2, 
                Math.min(Math.PI / 2, this.mouseControls.targetRotation.x));
            
            this.mouseControls.previousMousePosition = { x: e.clientX, y: e.clientY };
        });
        
        canvas.addEventListener('mouseup', () => {
            this.mouseControls.isDragging = false;
        });
        
        canvas.addEventListener('mouseleave', () => {
            this.mouseControls.isDragging = false;
        });
        
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.mouseControls.distance += e.deltaY * this.mouseControls.zoomSpeed * 10;
            this.mouseControls.distance = Math.max(20, Math.min(200, this.mouseControls.distance));
        });
    }
    
    /**
     * 设置鼠标点击事件
     */
    setupClickEvents() {
        const canvas = this.renderer.domElement;
        
        // 点击事件
        canvas.addEventListener('click', (e) => {
            const node = this.getNodeAtMouse(e);
            if (node) {
                this.selectNode(node);
                if (this.onNodeClick) {
                    this.onNodeClick(node);
                }
            } else {
                this.deselectNode();
            }
        });
        
        // 悬停效果
        canvas.addEventListener('mousemove', (e) => {
            const node = this.getNodeAtMouse(e);
            if (node !== this.hoveredNode) {
                this.hoveredNode = node;
                if (this.onNodeHover) {
                    this.onNodeHover(node);
                }
            }
        });
    }
    
    /**
     * 获取鼠标位置的节点
     */
    getNodeAtMouse(event) {
        const canvas = this.renderer.domElement;
        const rect = canvas.getBoundingClientRect();
        
        // 归一化设备坐标
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        
        // 射线检测
        this.raycaster.setFromCamera(this.mouse, this.camera);
        
        // 获取所有可点击的网格
        const meshes = [];
        this.nodes.forEach((nodeGroup) => {
            nodeGroup.traverse((child) => {
                if (child instanceof THREE.Mesh) {
                    child.userData.nodeGroup = nodeGroup;
                    meshes.push(child);
                }
            });
        });
        
        const intersects = this.raycaster.intersectObjects(meshes, false);
        
        if (intersects.length > 0) {
            return intersects[0].object.userData.nodeGroup;
        }
        return null;
    }
    
    /**
     * 选中文节点
     */
    selectNode(nodeGroup) {
        // 取消之前的选择
        if (this.selectedNode && this.selectedNode !== nodeGroup) {
            this.unhighlightNode(this.selectedNode);
        }
        
        this.selectedNode = nodeGroup;
        this.highlightNode(nodeGroup, true);
        
        // 显示节点信息
        this.showNodeInfo(nodeGroup);
        
        // 如果有拓扑编辑器，同步选中
        if (window.topologyEditor?.instance?.selectNode) {
            window.topologyEditor.instance.selectNode(nodeGroup.userData.id);
        }
    }
    
    /**
     * 取消选择
     */
    deselectNode() {
        if (this.selectedNode) {
            this.unhighlightNode(this.selectedNode);
            this.selectedNode = null;
        }
        
        if (window.topologyEditor?.instance?.deselectAll) {
            window.topologyEditor.instance.deselectAll();
        }
    }
    
    /**
     * 高亮节点
     */
    highlightNode(nodeGroup, highlight = true) {
        nodeGroup.traverse((child) => {
            if (child instanceof THREE.Mesh) {
                if (highlight) {
                    child.userData.originalEmissive = child.material.emissive?.clone();
                    if (child.material.emissive) {
                        child.material.emissive.setHex(0x444444);
                    }
                } else if (child.userData.originalEmissive) {
                    child.material.emissive.copy(child.userData.originalEmissive);
                }
            }
        });
        
        // 放大标签
        const label = nodeGroup.userData.label;
        if (label) {
            label.scale.set(
                highlight ? 16 : 14,
                highlight ? 4 : 3.5,
                1
            );
        }
    }
    
    /**
     * 取消高亮
     */
    unhighlightNode(nodeGroup) {
        this.highlightNode(nodeGroup, false);
    }
    
    /**
     * 显示节点信息面板
     */
    showNodeInfo(nodeGroup) {
        const data = nodeGroup.userData;
        const info = `【${data.label}】
类型: ${data.type}
位置: [${nodeGroup.position.x.toFixed(1)}, ${nodeGroup.position.y.toFixed(1)}, ${nodeGroup.position.z.toFixed(1)}]
ID: ${data.id}`;
        
        // 可以在右侧面板显示或弹出
        console.log('[Quantum3D] 节点信息:', info);
        
        // 触发事件供外部处理
        window.dispatchEvent(new CustomEvent('nodeSelected', { 
            detail: {
                id: data.id,
                type: data.type,
                label: data.label,
                position: [nodeGroup.position.x, nodeGroup.position.y, nodeGroup.position.z]
            }
        }));
    }
    
    /**
     * 创建材质
     */
    createMaterials() {
        return {
            // 节点材质 - 按设备类别划分
            // 量子制备：紫色 (violet)
            prep: new THREE.MeshPhongMaterial({ color: 0x8b5cf6, emissive: 0x5b21b6, shininess: 100 }),
            // 量子控制：琥珀色 (amber)
            control: new THREE.MeshPhongMaterial({ color: 0xf59e0b, emissive: 0xb45309, shininess: 100 }),
            // 量子测量：绿色 (green)
            measure: new THREE.MeshPhongMaterial({ color: 0x10b981, emissive: 0x047857, shininess: 100 }),
            // 量子传输：青色 (cyan)
            trans: new THREE.MeshPhongMaterial({ color: 0x06b6d4, emissive: 0x0e7490, shininess: 100 }),

            // 经典设备
            alice: new THREE.MeshPhongMaterial({ color: 0x3b82f6, emissive: 0x1e40af, shininess: 100 }),
            bob: new THREE.MeshPhongMaterial({ color: 0x22c55e, emissive: 0x15803d, shininess: 100 }),
            eve: new THREE.MeshPhongMaterial({ color: 0xef4444, emissive: 0xb91c1c, shininess: 100 }),
            dataProcessor: new THREE.MeshPhongMaterial({ color: 0x64748b, emissive: 0x334155, shininess: 100 }),

            // 兼容旧字段
            satellite: new THREE.MeshPhongMaterial({ color: 0x8b5cf6, emissive: 0x5b21b6, shininess: 100 }),
            relay: new THREE.MeshPhongMaterial({ color: 0x06b6d4, emissive: 0x0e7490, shininess: 100 }),
            trusted: new THREE.MeshPhongMaterial({ color: 0x06b6d4, emissive: 0x0e7490, shininess: 100 }),
            router: new THREE.MeshPhongMaterial({ color: 0xf59e0b, emissive: 0xb45309, shininess: 100 }),

            // 链路材质
            fiber: new THREE.LineBasicMaterial({ color: 0x06b6d4, linewidth: 2 }),
            satellite_link: new THREE.LineBasicMaterial({ color: 0x8b5cf6, linewidth: 2 }),
            quantum: new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 }),
            attack: new THREE.LineBasicMaterial({ color: 0xef4444, linewidth: 3 }),

            // 粒子材质
            particle: new THREE.PointsMaterial({ color: 0x667eea, size: 0.5, transparent: true, opacity: 0.8 }),
            uncertaintyParticle: new THREE.PointsMaterial({
                color: 0xa78bfa,
                size: 0.6,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending
            }),

            // 发光材质
            glow: new THREE.MeshBasicMaterial({ color: 0x667eea, transparent: true, opacity: 0.3 })
        };
    }

    /**
     * 设备类型 -> 材质类别映射。
     * 量子制备 = violet, 量子控制 = amber, 量子测量 = green, 量子传输 = cyan。
     */
    getMaterialForNode(type) {
        const categoryMap = {
            // Quantum preparation - violet
            'single-photon-source': 'prep',
            'entangled-source': 'prep',
            'laser-source': 'prep',
            'decoy-source': 'prep',
            // Quantum control - amber
            'polarization-controller': 'control',
            'phase-modulator': 'control',
            'attenuator': 'control',
            'wdm': 'control',
            'beam-splitter': 'control',
            // Quantum measurement - green
            'single-photon-detector': 'measure',
            'polarization-analyzer': 'measure',
            'bell-measurement': 'measure',
            'homodyne-detector': 'measure',
            // Quantum transmission - cyan
            'fiber-channel': 'trans',
            'free-space-channel': 'trans',
            'quantum-memory': 'trans',
            'quantum-repeater': 'trans',
            'trusted-relay': 'trans',
            // Classic devices
            'alice': 'alice',
            'bob': 'bob',
            'eve': 'eve',
            'data-processor': 'dataProcessor',
            // Legacy aliases
            'satellite': 'prep',
            'relay': 'trans',
            'trusted': 'trans',
            'router': 'control',
            'user': 'alice'
        };
        const key = categoryMap[type] || 'dataProcessor';
        return this.materials[key] || this.materials.dataProcessor;
    }
    
    /**
     * 创建几何体
     */
    createGeometries() {
        return {
            sphere: new THREE.SphereGeometry(2, 32, 32),
            box: new THREE.BoxGeometry(3, 3, 3),
            cylinder: new THREE.CylinderGeometry(1, 1, 4, 16),
            cone: new THREE.ConeGeometry(2, 4, 16),
            ring: new THREE.TorusGeometry(2, 0.5, 16, 32)
        };
    }
    
    /**
     * 创建节点
     */
    createNode(id, type, label, position) {
        if (this.nodes.has(id)) {
            console.warn(`[Quantum3D] 节点 ${id} 已存在`);
            return null;
        }

        // 创建节点组
        const nodeGroup = new THREE.Group();
        nodeGroup.position.set(position[0] || 0, position[1] || 0, position[2] || 0);
        nodeGroup.userData = { id, type, label, category: this.getCategoryForType(type) };

        // 根据类型选择几何体
        let geometry;
        const category = nodeGroup.userData.category;
        switch (category) {
            case 'prep':
                geometry = this.geometries.sphere;
                break;
            case 'control':
                geometry = this.geometries.ring;
                break;
            case 'measure':
                geometry = this.geometries.box;
                break;
            case 'trans':
                geometry = this.geometries.cylinder;
                break;
            case 'classic':
                geometry = this.geometries.sphere;
                break;
            default:
                geometry = this.geometries.sphere;
        }

        // 每个设备使用独立的材质克隆，避免攻击/动画时全局着色
        const material = this.getMaterialForNode(type).clone();
        const mesh = new THREE.Mesh(geometry, material);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        nodeGroup.add(mesh);

        // 测量设备附加概率分布环
        if (category === 'measure') {
            const probRing = new THREE.Mesh(
                this.geometries.ring.clone(),
                new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
            );
            probRing.scale.set(1.6, 1.6, 1.6);
            probRing.rotation.x = Math.PI / 2;
            probRing.userData.role = 'probRing';
            nodeGroup.add(probRing);
            nodeGroup.userData.probRing = probRing;
        }

        // 添加发光效果
        const glowGeometry = geometry.clone();
        glowGeometry.scale(1.3, 1.3, 1.3);
        const glowMesh = new THREE.Mesh(glowGeometry, this.materials.glow.clone());
        nodeGroup.add(glowMesh);
        nodeGroup.userData.glowMesh = glowMesh;

        // 添加标签（更醒目的样式）
        if (this.showLabels) {
            // 根据设备类型选择标签样式
            const labelColors = {
                'prep': { bg: 'rgba(139, 92, 246, 0.9)', border: '#a78bfa', text: '#f0f9ff' },      // 紫色-量子制备
                'control': { bg: 'rgba(245, 158, 11, 0.9)', border: '#fbbf24', text: '#1f2937' },    // 琥珀色-量子控制
                'measure': { bg: 'rgba(16, 185, 129, 0.9)', border: '#34d399', text: '#f0f9ff' },   // 绿色-量子测量
                'trans': { bg: 'rgba(6, 182, 212, 0.9)', border: '#22d3ee', text: '#1f2937' },      // 青色-量子传输
                'classic': { bg: 'rgba(59, 130, 246, 0.9)', border: '#60a5fa', text: '#f0f9ff' }     // 蓝色-经典设备
            };
            const colorScheme = labelColors[category] || labelColors['classic'];
            
            const labelSprite = this.createTextSprite(label, {
                bgColor: colorScheme.bg,
                borderColor: colorScheme.border,
                textColor: colorScheme.text,
                fontSize: 48,
                width: 512,
                height: 96,
                scaleX: 14,
                scaleY: 3.5
            });
            labelSprite.position.y = 5;
            nodeGroup.add(labelSprite);
            nodeGroup.userData.label = labelSprite;
        }

        // 添加到场景
        this.scene.add(nodeGroup);
        this.nodes.set(id, nodeGroup);

        console.log(`[Quantum3D] 创建节点: ${id} (${type}) at [${position}], nodes.size=${this.nodes.size}`);
        return nodeGroup;
    }

    getCategoryForType(type) {
        const prep = ['single-photon-source', 'entangled-source', 'laser-source', 'decoy-source', 'satellite'];
        const control = ['polarization-controller', 'phase-modulator', 'attenuator', 'wdm', 'beam-splitter', 'router'];
        const measure = ['single-photon-detector', 'polarization-analyzer', 'bell-measurement', 'homodyne-detector'];
        const trans = ['fiber-channel', 'free-space-channel', 'quantum-memory', 'quantum-repeater', 'trusted-relay', 'relay', 'trusted'];
        const classic = ['alice', 'bob', 'eve', 'data-processor', 'user'];
        if (prep.includes(type)) return 'prep';
        if (control.includes(type)) return 'control';
        if (measure.includes(type)) return 'measure';
        if (trans.includes(type)) return 'trans';
        if (classic.includes(type)) return 'classic';
        return 'classic';
    }
    
    /**
     * 创建文本精灵（增强版，更醒目的标签）
     */
    createTextSprite(text, options = {}) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const width = options.width || 512;
        const height = options.height || 128;
        canvas.width = width;
        canvas.height = height;
        
        // 背景样式
        ctx.fillStyle = options.bgColor || 'rgba(0, 0, 0, 0.85)';
        ctx.fillRect(0, 0, width, height);
        
        // 边框发光效果
        ctx.strokeStyle = options.borderColor || '#60a5fa';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, width - 4, height - 4);
        
        // 文字
        const fontSize = options.fontSize || 48;
        ctx.fillStyle = options.textColor || '#ffffff';
        ctx.font = `bold ${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 文字阴影
        ctx.shadowColor = options.shadowColor || '#000000';
        ctx.shadowBlur = 4;
        ctx.fillText(text, width / 2, height / 2);
        
        // 清除阴影再画一次更清晰
        ctx.shadowBlur = 0;
        ctx.fillText(text, width / 2, height / 2);
        
        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        const material = new THREE.SpriteMaterial({ 
            map: texture, 
            transparent: true 
        });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(options.scaleX || 12, options.scaleY || 3, 1);
        
        return sprite;
    }
    
    /**
     * 创建链路
     * 自由空间信道使用量子态叠加粒子特效而非线条
     */
    createLink(id, fromId, toId, linkType = 'fiber') {
        console.log(`[Quantum3D.createLink] 开始创建链路: id="${id}", from="${fromId}", to="${toId}", type="${linkType}"`);
        
        const fromNode = this.nodes.get(fromId);
        const toNode = this.nodes.get(toId);

        if (!fromNode || !toNode) {
            console.error(`[Quantum3D.createLink] 节点不存在! fromNode=${!!fromNode}, toNode=${!!toNode}`);
            console.error(`[Quantum3D.createLink] 当前所有节点:`, Array.from(this.nodes.keys()));
            return null;
        }
        
        console.log(`[Quantum3D.createLink] 节点位置: from=[${fromNode.position.x}, ${fromNode.position.y}, ${fromNode.position.z}], to=[${toNode.position.x}, ${toNode.position.y}, ${toNode.position.z}]`);

        // 自由空间信道使用量子态叠加粒子特效
        if (linkType === 'free-space') {
            return this.createQuantumChannelEffect(id, fromNode, toNode, fromId, toId, linkType);
        }

        // 获取链路材质
        let material;
        switch (linkType) {
            case 'satellite':
                material = this.materials.satellite_link;
                break;
            case 'quantum':
                material = this.materials.quantum;
                break;
            case 'attack':
                material = this.materials.attack;
                break;
            default:
                material = this.materials.fiber;
        }

        // 创建曲线
        const start = fromNode.position.clone();
        const end = toNode.position.clone();
        const mid = start.clone().add(end).multiplyScalar(0.5);

        // 根据链路类型调整中间点
        if (linkType === 'satellite' || linkType === 'quantum') {
            mid.y += 10;
        }

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const points = curve.getPoints(50);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);

        const line = new THREE.Line(geometry, material);
        line.userData = { id, fromId, toId, linkType, curve };

        this.scene.add(line);
        this.links.set(id, line);
        
        console.log(`[Quantum3D.createLink] 链路已添加: id="${id}", links.size=${this.links.size}`);

        // 添加量子不确定性粒子流动效果
        this.attachLinkUncertaintyParticles(line);

        return line;
    }
    
    /**
     * 创建量子态叠加信道效果（用于自由空间信道）
     * 展示量子通信的不确定性：多条路径叠加、概率分布
     */
    createQuantumChannelEffect(id, fromNode, toNode, fromId, toId, linkType) {
        const start = fromNode.position.clone();
        const end = toNode.position.clone();
        
        // 创建多条可能的量子路径（展示叠加态）
        const pathCount = 5; // 多条路径代表量子叠加
        const effectGroup = new THREE.Group();
        effectGroup.userData = { id, fromId, toId, linkType, isQuantumEffect: true };
        
        // 创建概率波纹效果（起点）
        const rippleGeometry = new THREE.RingGeometry(1, 3, 32);
        const rippleMaterial = new THREE.MeshBasicMaterial({
            color: 0x34d399,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide
        });
        
        for (let i = 0; i < 3; i++) {
            const ripple = new THREE.Mesh(rippleGeometry.clone(), rippleMaterial.clone());
            ripple.position.copy(fromNode.position);
            ripple.rotation.x = Math.PI / 2;
            ripple.userData = { phase: i * 0.3, type: 'ripple' };
            effectGroup.add(ripple);
        }
        
        // 创建量子不确定性粒子群（沿路径漂移）
        const particleCount = 30;
        const positions = new Float32Array(particleCount * 3);
        const phases = new Float32Array(particleCount);
        const offsets = new Float32Array(particleCount); // 路径偏移
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
            phases[i] = Math.random();
            offsets[i] = (Math.random() - 0.5) * 8; // 路径横向偏移
        }
        
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const particleMaterial = new THREE.PointsMaterial({
            color: 0x34d399,
            size: 1.5,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        particles.userData = { phases, offsets, count: particleCount, type: 'quantumParticles' };
        effectGroup.add(particles);
        
        // 创建目标接收波纹
        for (let i = 0; i < 3; i++) {
            const targetRipple = new THREE.Mesh(rippleGeometry.clone(), rippleMaterial.clone());
            targetRipple.position.copy(toNode.position);
            targetRipple.rotation.x = Math.PI / 2;
            targetRipple.userData = { phase: i * 0.3 + 0.5, type: 'targetRipple' };
            effectGroup.add(targetRipple);
        }
        
        // 保存路径信息用于动画
        effectGroup.userData.start = start;
        effectGroup.userData.end = end;
        
        this.scene.add(effectGroup);
        this.links.set(id, effectGroup);
        
        console.log(`[Quantum3D] 创建量子信道效果: ${id} (${fromId} -> ${toId})`);
        return effectGroup;
    }

    /**
     * 在链路上添加量子态叠加/不确定性流动粒子。
     * 粒子沿链路曲线漂移，颜色基于链路类型，体现概率叠加。
     */
    attachLinkUncertaintyParticles(link) {
        const count = 18;
        const positions = new Float32Array(count * 3);
        const phases = new Float32Array(count);
        for (let i = 0; i < count; i++) {
            positions[i * 3] = 0;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = 0;
            phases[i] = Math.random();
        }

        const colorMap = {
            fiber: 0x60a5fa,
            satellite: 0xa78bfa,
            quantum: 0x34d399,
            attack: 0xef4444
        };
        const linkMat = new THREE.PointsMaterial({
            color: colorMap[link.userData.linkType] || 0x60a5fa,
            size: 0.55,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const points = new THREE.Points(
            new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(positions, 3)),
            linkMat
        );
        points.userData = { phases, count, kind: 'linkUncertainty' };
        this.scene.add(points);

        if (!link.userData.effects) link.userData.effects = [];
        link.userData.effects.push(points);
    }

    /**
     * 更新量子信道效果（自由空间信道）
     */
    updateQuantumChannelEffects(deltaTime) {
        const time = performance.now() * 0.001;
        
        this.links.forEach((link) => {
            if (!link.userData.isQuantumEffect) return;
            
            const start = link.userData.start;
            const end = link.userData.end;
            
            link.traverse((child) => {
                if (child.userData.type === 'quantumParticles') {
                    // 更新量子粒子位置（沿路径漂移并叠加不确定性）
                    const { phases, offsets, count } = child.userData;
                    const positions = child.geometry.attributes.position.array;
                    
                    for (let i = 0; i < count; i++) {
                        const t = (phases[i] + time * 0.15) % 1;
                        
                        // 线性插值位置
                        positions[i * 3] = start.x + (end.x - start.x) * t + offsets[i] * Math.sin(time + i);
                        positions[i * 3 + 1] = start.y + (end.y - start.y) * t + offsets[i] * 0.3 * Math.cos(time * 0.7 + i);
                        positions[i * 3 + 2] = start.z + (end.z - start.z) * t + offsets[i] * Math.sin(time * 0.5 + i * 0.5);
                    }
                    child.geometry.attributes.position.needsUpdate = true;
                }
                
                if (child.userData.type === 'ripple' || child.userData.type === 'targetRipple') {
                    // 波纹动画（扩散效果）
                    const scale = 1 + Math.sin(time * 2 + child.userData.phase) * 0.5;
                    child.scale.set(scale, scale, 1);
                    child.material.opacity = 0.3 + Math.sin(time * 3 + child.userData.phase) * 0.2;
                }
            });
        });
    }
    
    updateLinkUncertaintyParticles(deltaTime) {
        if (!this.showParticles) return;
        const t = performance.now() * 0.001 * this.animSpeed;
        this.links.forEach((link) => {
            // 跳过量子信道效果（由updateQuantumChannelEffects处理）
            if (link.userData.isQuantumEffect) return;
            
            const curve = link.userData.curve;
            if (!curve || !link.userData.effects) return;
            link.userData.effects.forEach((points) => {
                if (points.userData.kind !== 'linkUncertainty') return;
                const { phases, count } = points.userData;
                const arr = points.geometry.attributes.position.array;
                for (let i = 0; i < count; i++) {
                    // 在曲线上 0..1 之间漂移，叠加正弦扰动形成不确定性
                    const u = ((phases[i] + t * 0.12) % 1);
                    const point = curve.getPoint(u);
                    const wobble = 0.25;
                    arr[i * 3] = point.x + Math.sin(t * 3 + i) * wobble;
                    arr[i * 3 + 1] = point.y + Math.cos(t * 2.5 + i * 0.7) * wobble;
                    arr[i * 3 + 2] = point.z + Math.sin(t * 2.2 + i * 1.3) * wobble;
                }
                points.geometry.attributes.position.needsUpdate = true;
            });
        });
    }
    
    /**
     * 创建粒子效果
     */
    createParticles(count = 30) {
        const positions = new Float32Array(count * 3);
        const velocities = [];
        
        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 100;
            
            velocities.push({
                x: (Math.random() - 0.5) * 0.2,
                y: (Math.random() - 0.5) * 0.2,
                z: (Math.random() - 0.5) * 0.2
            });
        }
        
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0x667eea,
            size: 0.8,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geometry, material);
        particles.userData = { velocities };
        
        this.scene.add(particles);
        
        // 替换粒子数组
        this.particles = particles;
        
        return particles;
    }
    
    /**
     * 更新粒子
     */
    updateParticles(deltaTime) {
        if (!this.particles || !this.particles.geometry || !this.showParticles) return;
        
        const positions = this.particles.geometry.attributes.position.array;
        const velocities = this.particles.userData.velocities;
        
        for (let i = 0; i < velocities.length; i++) {
            positions[i * 3] += velocities[i].x * this.animSpeed;
            positions[i * 3 + 1] += velocities[i].y * this.animSpeed;
            positions[i * 3 + 2] += velocities[i].z * this.animSpeed;
            
            // 边界检测
            for (let j = 0; j < 3; j++) {
                if (Math.abs(positions[i * 3 + j]) > 50) {
                    velocities[i][j === 0 ? 'x' : j === 1 ? 'y' : 'z'] *= -1;
                }
            }
        }
        
        this.particles.geometry.attributes.position.needsUpdate = true;
    }
    
    /**
     * 显示攻击效果
     */
    showAttack(attackData) {
        const targetId = attackData.target;
        const targetNode = this.nodes.get(targetId);
        
        if (!targetNode) return;
        
        // 创建闪烁效果
        const originalMaterial = targetNode.children[0].material.clone();
        const attackMaterial = new THREE.MeshBasicMaterial({ 
            color: 0xff0000, 
            transparent: true, 
            opacity: 0.5 
        });
        
        targetNode.children[0].material = attackMaterial;
        
        // 脉冲动画
        const pulseAnimation = {
            node: targetNode,
            originalMaterial: originalMaterial,
            startTime: Date.now(),
            duration: 2000
        };
        
        this.attackAnimations.push(pulseAnimation);
        
        // 创建攻击线
        if (attackData.attack_type === 'intercept') {
            const attackerPos = targetNode.position;
            const attackLineGeometry = new THREE.BufferGeometry();
            
            const positions = new Float32Array([
                attackerPos.x - 10, attackerPos.y, attackerPos.z,
                attackerPos.x, attackerPos.y, attackerPos.z
            ]);
            
            attackLineGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            
            const attackLineMaterial = new THREE.LineBasicMaterial({ 
                color: 0xff0000, 
                linewidth: 3 
            });
            
            const attackLine = new THREE.Line(attackLineGeometry, attackLineMaterial);
            this.scene.add(attackLine);
            
            // 动画攻击线
            setTimeout(() => {
                this.scene.remove(attackLine);
            }, 1000);
        }
    }
    
    /**
     * 更新攻击动画
     */
    updateAttackAnimations() {
        const now = Date.now();
        
        this.attackAnimations = this.attackAnimations.filter(anim => {
            const elapsed = now - anim.startTime;
            
            if (elapsed > anim.duration) {
                // 恢复原始材质
                anim.node.children[0].material = anim.originalMaterial;
                return false;
            }
            
            // 闪烁效果
            const blink = Math.sin(elapsed * 0.02) > 0;
            if (blink) {
                anim.node.children[0].material.color.setHex(0xff0000);
            } else {
                anim.node.children[0].material.color.setHex(0xef4444);
            }
            
            // 发光效果
            const glowScale = 1.3 + Math.sin(elapsed * 0.01) * 0.2;
            anim.node.children[1].scale.setScalar(glowScale);
            
            return true;
        });
    }
    
    /**
     * 清除所有节点
     */
    clearAllNodes() {
        this.nodes.forEach((node, id) => {
            this.scene.remove(node);
            this.disposeNode(node);
        });
        this.nodes.clear();
    }
    
    /**
     * 清除所有链路
     */
    clearAllLinks() {
        this.links.forEach((link, id) => {
            this.scene.remove(link);
            
            // 处理普通链路（Line对象）
            if (link.geometry) link.geometry.dispose();
            if (link.material) link.material.dispose();
            
            // 处理量子信道效果（Group对象）
            if (link.traverse) {
                link.traverse((child) => {
                    if (child.geometry) child.geometry.dispose();
                    if (child.material) {
                        if (Array.isArray(child.material)) {
                            child.material.forEach(m => m.dispose());
                        } else {
                            child.material.dispose();
                        }
                    }
                });
            }
            
            if (link.userData && link.userData.effects) {
                link.userData.effects.forEach(effect => {
                    this.scene.remove(effect);
                    if (effect.geometry) effect.geometry.dispose();
                    if (effect.material) effect.material.dispose();
                });
            }
        });
        this.links.clear();
    }
    
    /**
     * 删除节点
     */
    deleteNode(id) {
        const node = this.nodes.get(id);
        if (node) {
            this.scene.remove(node);
            this.disposeNode(node);
            this.nodes.delete(id);
        }
    }
    
    /**
     * 删除链路
     */
    deleteLink(id) {
        const link = this.links.get(id);
        if (link) {
            this.scene.remove(link);
            link.geometry.dispose();
            if (link.material) link.material.dispose();
            if (link.userData && link.userData.effects) {
                link.userData.effects.forEach(effect => {
                    this.scene.remove(effect);
                    if (effect.geometry) effect.geometry.dispose();
                    if (effect.material) effect.material.dispose();
                });
            }
            this.links.delete(id);
        }
    }
    
    /**
     * 更新节点
     */
    updateNode(id, updates) {
        const node = this.nodes.get(id);
        if (!node) return;
        
        if (updates.status) {
            // 更新状态显示
            node.userData.status = updates.status;
            
            // 颜色变化
            const statusColors = {
                'active': 0x10b981,
                'idle': 0x64748b,
                'error': 0xef4444,
                'attacking': 0xff0000
            };
            
            if (statusColors[updates.status]) {
                node.children[0].material.color.setHex(statusColors[updates.status]);
            }
        }
        
        if (updates.position) {
            node.position.set(updates.position[0], updates.position[1], updates.position[2]);
        }
        
        if (updates.qber !== undefined) {
            node.userData.qber = updates.qber;
            // 根据QBER调整节点大小
            const scale = 1 - updates.qber * 0.5;
            node.scale.setScalar(Math.max(0.5, scale));
        }
    }
    
    /**
     * 更新拓扑数据
     */
    updateTopology(topologyData) {
        // 验证输入数据
        const nodes = topologyData?.nodes || [];
        const links = topologyData?.links || [];
        
        console.log('[Quantum3D] updateTopology 输入数据:');
        console.log('  节点数:', nodes.length);
        console.log('  链路数:', links.length);
        console.log('  当前已有节点数:', this.nodes.size);
        console.log('  节点详情:', JSON.stringify(nodes.map(n => ({ id: n.id, type: n.type, label: n.label }))));

        // 如果数据为空且当前没有节点，不做任何操作
        if (nodes.length === 0 && this.nodes.size === 0) {
            console.log('[Quantum3D] 拓扑为空且无现有节点，保持默认状态');
            return;
        }
        
        // 如果数据为空但当前有节点（清除请求），清空
        if (nodes.length === 0 && this.nodes.size > 0) {
            console.log('[Quantum3D] 清空拓扑');
            this.clearAllNodes();
            this.clearAllLinks();
            return;
        }

        // 清除现有内容（保留背景和辅助元素）
        this.clearAllNodes();
        this.clearAllLinks();

        console.log('[Quantum3D] 处理节点数量:', nodes.length);

        // 为节点计算3D位置（基于拓扑编辑器坐标转换）
        // 收集所有坐标以计算中心点
        let sumX = 0, sumY = 0;
        nodes.forEach(node => {
            sumX += node.x || 0;
            sumY += node.y || 0;
        });
        const centerX = nodes.length > 0 ? sumX / nodes.length : 450;
        const centerY = nodes.length > 0 ? sumY / nodes.length : 300;

        // 计算布局参数
        const positions = new Map();
        nodes.forEach((node, index) => {
            // 使用拓扑编辑器中的坐标，转换为3D布局
            // x: 水平方向，保持相对位置
            // y: 垂直方向 (注意3D坐标系，y向上)
            // z: 根据链路关系分层
            const x = ((node.x || 0) - centerX) / 8;
            const y = ((centerY - (node.y || 0)) / 8); // 反转Y轴
            const z = index * 3; // 简单的Z轴展开
            
            positions.set(node.id, [x, y, z]);
            console.log('[Quantum3D] 节点', node.id, '位置:', [x, y, z]);
        });

        // 添加节点
        nodes.forEach(node => {
            this.createNode(
                node.id,
                node.type,
                node.label || node.name || node.type,
                positions.get(node.id) || [0, 0, 0]
            );
        });

        console.log('[Quantum3D] 节点创建完成，当前nodes Map:', Array.from(this.nodes.keys()));
        console.log('[Quantum3D] nodes Map大小:', this.nodes.size);

        // 添加链路
        if (links.length > 0) {
            console.log('[Quantum3D] 处理链路数量:', links.length);
            console.log('[Quantum3D] 当前3D节点:', Array.from(this.nodes.keys()));
            
            // 详细检查拓扑数据中的节点
            console.log('[Quantum3D] 拓扑节点数据:');
            nodes.forEach((n, i) => {
                console.log(`  [${i}] id="${n.id}", name="${n.name}", label="${n.label}", type="${n.type}"`);
            });
            
            // 创建节点ID到name的映射
            const nodeIdToName = new Map();
            const nodeNameToId = new Map();
            const nodeAllIds = new Set(); // 所有可能的节点标识符
            
            this.nodes.forEach((nodeGroup, nodeId) => {
                const nodeData = nodes.find(n => n.id === nodeId);
                if (nodeData) {
                    const name = nodeData.name || nodeData.label || nodeId;
                    nodeIdToName.set(nodeId, name);
                    nodeNameToId.set(name, nodeId);
                    nodeNameToId.set(nodeId, nodeId);
                    nodeAllIds.add(nodeId);
                    nodeAllIds.add(name);
                }
            });
            console.log('[Quantum3D] 节点ID映射:', Object.fromEntries(nodeIdToName));
            console.log('[Quantum3D] 所有节点标识符:', Array.from(nodeAllIds));
            
            let createdCount = 0;
            let skippedCount = 0;
            
            links.forEach((link, linkIndex) => {
                let from = link.from || link.source;
                let to = link.to || link.target;
                const type = link.type || (link.params && link.params.channelType) || 'fiber';
                
                console.log(`[Quantum3D] 链路[${linkIndex}] 原始数据: from="${from}", to="${to}", type="${type}"`);
                
                // 尝试解析from/to - 按优先级尝试不同的匹配方式
                let resolvedFrom = null;
                let resolvedTo = null;
                
                // 1. 直接检查是否是有效节点ID
                if (this.nodes.has(from)) {
                    resolvedFrom = from;
                    console.log(`[Quantum3D] 链路[${linkIndex}] from 直接匹配成功: ${from}`);
                }
                if (this.nodes.has(to)) {
                    resolvedTo = to;
                    console.log(`[Quantum3D] 链路[${linkIndex}] to 直接匹配成功: ${to}`);
                }
                
                // 2. 通过name查找（不区分大小写）
                if (!resolvedFrom) {
                    for (const [name, id] of nodeNameToId.entries()) {
                        if (name.toLowerCase() === (from || '').toLowerCase()) {
                            resolvedFrom = id;
                            console.log(`[Quantum3D] 链路[${linkIndex}] from 通过name匹配: ${name} -> ${id}`);
                            break;
                        }
                    }
                }
                if (!resolvedTo) {
                    for (const [name, id] of nodeNameToId.entries()) {
                        if (name.toLowerCase() === (to || '').toLowerCase()) {
                            resolvedTo = id;
                            console.log(`[Quantum3D] 链路[${linkIndex}] to 通过name匹配: ${name} -> ${id}`);
                            break;
                        }
                    }
                }
                
                // 3. 尝试部分匹配
                if (!resolvedFrom) {
                    for (const nodeId of nodeAllIds) {
                        if (String(nodeId).includes(from) || String(from).includes(String(nodeId).split('-')[1] || '')) {
                            if (this.nodes.has(nodeId)) {
                                resolvedFrom = nodeId;
                                console.log(`[Quantum3D] 链路[${linkIndex}] from 部分匹配: ${from} -> ${nodeId}`);
                                break;
                            }
                        }
                    }
                }
                if (!resolvedTo) {
                    for (const nodeId of nodeAllIds) {
                        if (String(nodeId).includes(to) || String(to).includes(String(nodeId).split('-')[1] || '')) {
                            if (this.nodes.has(nodeId)) {
                                resolvedTo = nodeId;
                                console.log(`[Quantum3D] 链路[${linkIndex}] to 部分匹配: ${to} -> ${nodeId}`);
                                break;
                            }
                        }
                    }
                }
                
                // 使用解析后的值或原始值
                from = resolvedFrom || from;
                to = resolvedTo || to;
                
                console.log(`[Quantum3D] 链路[${linkIndex}] 最终解析: from="${from}", to="${to}", fromValid=${this.nodes.has(from)}, toValid=${this.nodes.has(to)}`);
                
                if (this.nodes.has(from) && this.nodes.has(to)) {
                    const linkObj = this.createLink(
                        link.id || `link-${this.links.size + 1}`,
                        from,
                        to,
                        type
                    );
                    if (linkObj) {
                        createdCount++;
                    } else {
                        skippedCount++;
                    }
                } else {
                    console.warn(`[Quantum3D] 链路[${linkIndex}] 跳过: 节点无效`);
                    skippedCount++;
                }
            });
            
            console.log(`[Quantum3D] 链路创建完成: 成功=${createdCount}, 跳过=${skippedCount}, 当前链路总数=${this.links.size}`);
        }

        console.log('[Quantum3D] 当前3D节点数:', this.nodes.size, '链路数:', this.links.size);

        // 创建粒子效果
        if (this.showParticles && this.particles) {
            this.particles.visible = true;
        } else if (this.showParticles) {
            this.createParticles(this.particleDensity);
        }

        // 触发同步事件
        window.dispatchEvent(new CustomEvent('quantum3d-topology-updated', {
            detail: { nodes: this.nodes.size, links: this.links.size }
        }));
    }
    
    /**
     * 聚焦到节点
     */
    focusOnNode(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        const targetPos = node.position;
        
        // 平滑移动相机
        const startPos = this.camera.position.clone();
        const duration = 1000;
        const startTime = Date.now();
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const t = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            
            this.camera.position.lerpVectors(startPos, 
                new THREE.Vector3(targetPos.x + 20, targetPos.y + 20, targetPos.z + 20), 
                eased);
            
            this.camera.lookAt(targetPos);
            
            if (t < 1) {
                requestAnimationFrame(animate);
            }
        };
        
        animate();
    }
    
    /**
     * 设置视角模式
     */
    setViewMode(mode) {
        this.viewMode = mode;
        
        switch (mode) {
            case 'top':
                this.camera.position.set(0, 60, 0);
                this.camera.lookAt(0, 0, 0);
                break;
            case 'front':
                this.camera.position.set(0, 0, 60);
                this.camera.lookAt(0, 0, 0);
                break;
            case 'side':
                this.camera.position.set(60, 0, 0);
                this.camera.lookAt(0, 0, 0);
                break;
            case 'perspective':
                this.camera.position.set(40, 30, 40);
                this.camera.lookAt(0, 0, 0);
                break;
            default:
                this.camera.position.set(0, 60, 0);
                this.camera.lookAt(0, 0, 0);
        }
        
        // 重置鼠标控制
        this.mouseControls.targetRotation = { x: 0, y: 0 };
    }
    
    /**
     * 设置动画速度
     */
    setAnimSpeed(speed) {
        this.animSpeed = speed;
    }
    
    /**
     * 加载预设场景
     */
    loadScene(scene) {
        console.log('[Quantum3D] 加载场景:', scene);
        
        // 清除现有节点和链路
        this.clearAllLinks();
        this.clearAllNodes();
        
        switch (scene) {
            case 'bb84':
                this.createNode('alice', 'user', 'Alice', [-15, 0, 10]);
                this.createNode('bob', 'user', 'Bob', [15, 0, -10]);
                this.createNode('sat1', 'satellite', 'Sat-1', [0, 20, 0]);
                this.createNode('relay1', 'relay', 'Relay', [0, 0, 0]);
                this.createLink('l1', 'alice', 'sat1', 'satellite');
                this.createLink('l2', 'sat1', 'bob', 'satellite');
                this.createLink('l3', 'alice', 'relay1', 'fiber');
                this.createLink('l4', 'relay1', 'bob', 'fiber');
                break;
            case 'e91':
                this.createNode('alice', 'user', 'Alice', [-18, 0, 5]);
                this.createNode('bob', 'user', 'Bob', [18, 0, -5]);
                this.createNode('sat1', 'satellite', 'Sat-1', [-8, 22, 8]);
                this.createNode('sat2', 'satellite', 'Sat-2', [8, 22, -8]);
                this.createNode('source', 'trusted', 'EPR Source', [0, 25, 0]);
                this.createLink('l1', 'source', 'sat1', 'quantum');
                this.createLink('l2', 'source', 'sat2', 'quantum');
                this.createLink('l3', 'sat1', 'alice', 'satellite');
                this.createLink('l4', 'sat2', 'bob', 'satellite');
                this.createLink('l5', 'alice', 'bob', 'quantum');
                break;
            case 'attack':
                this.createNode('alice', 'user', 'Alice', [-15, 0, 10]);
                this.createNode('bob', 'user', 'Bob', [15, 0, -10]);
                this.createNode('eve', 'router', 'Eve', [0, 0, 0]);
                this.createNode('sat1', 'satellite', 'Sat-1', [0, 18, 12]);
                this.createLink('l1', 'alice', 'eve', 'fiber');
                this.createLink('l2', 'eve', 'bob', 'fiber');
                this.createLink('l3', 'alice', 'sat1', 'satellite');
                this.createLink('l4', 'sat1', 'bob', 'satellite');
                // 显示攻击效果
                setTimeout(() => {
                    this.showAttack({ attack_type: 'intercept', target: 'eve' });
                }, 500);
                break;
            case 'custom':
            default:
                this.createDefaultNetwork();
                break;
        }
        
        console.log('[Quantum3D] 场景加载完成:', scene);
    }
    
    /**
     * 设置粒子密度
     */
    setParticleDensity(density) {
        this.particleDensity = density;
        
        // 重新创建粒子
        if (this.particles) {
            this.scene.remove(this.particles);
        }
        
        if (this.showParticles) {
            this.createParticles(Math.floor(30 * (density / 100)));
        }
    }
    
    /**
     * 切换可见性
     */
    toggleVisibility(type, visible) {
        switch (type) {
            case 'nodes':
                this.showNodes = visible;
                this.nodes.forEach(node => {
                    node.visible = visible;
                });
                break;
            case 'links':
                this.showLinks = visible;
                this.links.forEach(link => {
                    link.visible = visible;
                });
                break;
            case 'particles':
                this.showParticles = visible;
                if (this.particles) {
                    this.particles.visible = visible;
                }
                break;
            case 'labels':
                this.showLabels = visible;
                this.nodes.forEach(node => {
                    if (node.userData.label) {
                        node.userData.label.visible = visible;
                    }
                });
                break;
        }
    }
    
    /**
     * 创建默认网络
     */
    createDefaultNetwork() {
        this.clearAllNodes();
        this.clearAllLinks();
        
        // Alice 和 Bob
        this.createNode('alice', 'alice', 'Alice', [-15, 0, 10]);
        this.createNode('bob', 'bob', 'Bob', [15, 0, -10]);
        
        // 卫星
        this.createNode('sat1', 'satellite', 'Satellite', [0, 20, 0]);
        
        // 中继
        this.createNode('relay1', 'relay', 'Relay', [0, 0, 0]);
        
        // 链路
        this.createLink('l1', 'alice', 'sat1', 'satellite');
        this.createLink('l2', 'sat1', 'bob', 'satellite');
        this.createLink('l3', 'alice', 'relay1', 'fiber');
        this.createLink('l4', 'relay1', 'bob', 'fiber');
        
        // 粒子
        this.createParticles(this.particleDensity);
    }
    
    /**
     * 动画循环
     */
    animate() {
        if (!this.isRunning) return;

        this.animationId = requestAnimationFrame(() => this.animate());

        const deltaTime = this.clock.getDelta();

        // 更新鼠标控制
        this.updateMouseControls();

        // 更新粒子
        this.updateParticles(deltaTime);

        // 更新攻击动画
        this.updateAttackAnimations();

        // 节点脉动动画
        this.updateNodePulse(deltaTime);

        // 链路流动动画
        this.updateLinkFlow(deltaTime);

        // 链路上量子不确定性粒子
        this.updateLinkUncertaintyParticles(deltaTime);
        
        // 量子信道效果（自由空间）
        this.updateQuantumChannelEffects(deltaTime);

        // 渲染
        this.renderer.render(this.scene, this.camera);
    }
    
    /**
     * 更新鼠标控制
     */
    updateMouseControls() {
        // 平滑过渡
        this.mouseControls.currentRotation.x += 
            (this.mouseControls.targetRotation.x - this.mouseControls.currentRotation.x) * 0.1;
        this.mouseControls.currentRotation.y += 
            (this.mouseControls.targetRotation.y - this.mouseControls.currentRotation.y) * 0.1;
        
        // 更新相机位置
        const r = this.mouseControls.distance;
        const rx = this.mouseControls.currentRotation.x;
        const ry = this.mouseControls.currentRotation.y;
        
        this.camera.position.x = r * Math.sin(ry) * Math.cos(rx);
        this.camera.position.y = r * Math.sin(rx);
        this.camera.position.z = r * Math.cos(ry) * Math.cos(rx);
        
        this.camera.lookAt(0, 0, 0);
    }
    
    /**
     * 更新节点脉动
     */
    updateNodePulse(deltaTime) {
        const time = Date.now() * 0.001;

        this.nodes.forEach((node, id) => {
            // 量子不确定性脉动：振幅和频率随机波动
            const basePulse = 1 + Math.sin(time * 2 + node.position.x) * 0.05;
            const uncertaintyNoise = Math.sin(time * 7 + node.position.z * 2) * 0.02;
            const pulse = basePulse + uncertaintyNoise;
            const mesh = node.children[0];
            if (mesh) mesh.scale.setScalar(pulse);

            // 发光强度变化模拟量子能量涨落
            const glowPulse = 0.3 + Math.sin(time * 3 + node.position.z) * 0.15;
            if (node.userData.glowMesh) {
                node.userData.glowMesh.material.opacity = glowPulse;
            }

            // 测量设备的概率分布环旋转和闪烁
            if (node.userData.probRing) {
                node.userData.probRing.rotation.z += deltaTime * 1.2 * this.animSpeed;
                // 概率环透明度波动模拟测量不确定性
                const opacity = 0.3 + Math.sin(time * 2.5 + node.position.x) * 0.25;
                node.userData.probRing.material.opacity = opacity;
                
                // 概率环大小脉动
                const ringScale = 1.6 + Math.sin(time * 1.5 + node.position.y) * 0.1;
                node.userData.probRing.scale.setScalar(ringScale);
            }

            // Alice/Bob节点特殊效果：量子态指示器
            if (node.userData.type === 'alice' || node.userData.type === 'bob' || node.userData.type === 'user') {
                // 添加轻微的位置抖动模拟量子涨落
                const jitter = 0.02;
                node.position.x += (Math.random() - 0.5) * jitter;
                node.position.y += (Math.random() - 0.5) * jitter;
                node.position.z += (Math.random() - 0.5) * jitter;
            }
        });
    }
    
    /**
     * 更新链路流动效果
     */
    updateLinkFlow(deltaTime) {
        const time = Date.now() * 0.001;
        
        this.links.forEach((link, id) => {
            if (!link.userData.curve) return;
            
            // 量子不确定性：链路颜色和透明度随机波动
            const uncertainty = 0.1;
            const hueShift = Math.sin(time * 0.5 + link.position.x * 0.1) * uncertainty;
            const baseHue = 0.55; // 青色基色
            const hue = (baseHue + hueShift + 1) % 1;
            
            // 透明度波动模拟量子叠加态
            const opacityBase = 0.7;
            const opacityWave = Math.sin(time * 2 + link.position.z * 0.1) * 0.15;
            const opacity = Math.max(0.3, Math.min(1, opacityBase + opacityWave));
            
            // 根据链路类型设置基础颜色
            const linkTypeColors = {
                fiber: new THREE.Color().setHSL(0.55, 0.7, 0.5),
                satellite: new THREE.Color().setHSL(0.75, 0.7, 0.5),
                quantum: new THREE.Color().setHSL(0.35, 0.7, 0.5),
                attack: new THREE.Color().setHSL(0, 0.8, 0.5)
            };
            
            const baseColor = linkTypeColors[link.userData.linkType] || linkTypeColors.fiber;
            const newColor = baseColor.clone().setHSL(
                (baseColor.getHSL({}).h + hueShift) % 1,
                0.7,
                0.5
            );
            
            link.material.color.copy(newColor);
            link.material.opacity = opacity;
            
            // 脉动效果
            const pulse = 1 + Math.sin(time * 3) * 0.05;
            link.material.linewidth = 2 * pulse;
        });
    }
    
    /**
     * 窗口大小变化处理
     */
    onResize() {
        if (!this.container) return;
        
        this.width = this.container.clientWidth;
        this.height = this.container.clientHeight;
        
        this.camera.aspect = this.width / this.height;
        this.camera.updateProjectionMatrix();
        
        this.renderer.setSize(this.width, this.height);
    }
    
    /**
     * 启动可视化
     */
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.clock.start();
        this.animate();
        
        console.log('[Quantum3D] 可视化已启动');
    }
    
    /**
     * 停止可视化
     */
    stop() {
        this.isRunning = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
        
        console.log('[Quantum3D] 可视化已停止');
    }
    
    /**
     * 释放节点资源
     */
    disposeNode(node) {
        node.traverse((child) => {
            if (child.geometry) {
                child.geometry.dispose();
            }
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(m => m.dispose());
                } else {
                    child.material.dispose();
                }
            }
        });
    }
    
    /**
     * 销毁整个可视化
     */
    dispose() {
        this.stop();
        
        // 清除仿真叙述面板
        const narrativePanel = document.getElementById('simulation-narrative');
        if (narrativePanel) narrativePanel.remove();
        
        // 清除所有节点和链路
        this.clearAllNodes();
        this.clearAllLinks();
        
        // 清除粒子
        if (this.particles && this.particles.geometry) {
            this.scene.remove(this.particles);
            this.particles.geometry.dispose();
            this.particles.material.dispose();
            this.particles = null;
        }
        
        // 清除几何体
        Object.values(this.geometries).forEach(g => g.dispose());
        
        // 清除材质
        Object.values(this.materials).forEach(m => m.dispose());
        
        // 移除渲染器
        if (this.renderer) {
            this.renderer.dispose();
            if (this.renderer.domElement.parentNode) {
                this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
            }
        }
        
        // 移除事件监听
        window.removeEventListener('resize', this.onResize);
        
        console.log('[Quantum3D] 资源已释放');
    }
}

/**
 * 初始化量子3D可视化
 * @param {HTMLElement} container - 容器元素
 * @returns {Quantum3DVisualization} 可视化实例
 */
function initQuantum3D(container) {
    try {
        // 如果没有传入容器，使用默认的viz-3d-viewport
        const targetContainer = container || document.getElementById('viz-3d-viewport');
        const viz = new Quantum3DVisualization(targetContainer);
        viz.start();
        return viz;
    } catch (error) {
        console.error('[Quantum3D] 初始化失败:', error);
        return null;
    }
}

// 全局变量 - 兼容旧代码
let quantum3D = null;
