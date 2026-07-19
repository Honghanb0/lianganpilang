/**
 * 量子通信拓扑编辑器 - 增强版
 */

class TopologyEditor {
    constructor(svgId) {
        this.svg = document.getElementById(svgId);
        this.nodesGroup = document.getElementById('nodes');
        this.linksGroup = document.getElementById('links');
        
        this.nodes = new Map();
        this.links = new Map();
        this.nodeIdCounter = 1;
        this.linkIdCounter = 1;
        
        this.tool = 'select'; // select, connect, delete
        this.selectedNode = null;
        this.connectingFrom = null;
        this.tempLine = document.getElementById('temp-link-line');
        
        this.zoom = 1;
        this.panOffset = { x: 0, y: 0 };
        this.isPanning = false;
        this.lastMousePos = { x: 0, y: 0 };
        
        this.showGrid = true;
        this.currentFilePath = null;
        this.isDirty = false;
        
        this.componentDefinitions = this.initComponentDefinitions();
        
        this.init();
    }

    init() {
        this.setupCanvasEvents();
        this.setupToolButtons();
        this.setupComponentPalette();
        this.setupFileOperations();
        this.setupPropertyPanel();
        this.updateStats();
    }

    initComponentDefinitions() {
        return {
            // 量子制备设备
            'single-photon-source': {
                name: '单光子源',
                category: 'prep',
                icon: 'prep-icon',
                inputs: [],
                outputs: ['photon-out'],
                color: '#f59e0b',
                params: {
                    wavelength: { type: 'number', default: 1550, min: 600, max: 2000, unit: 'nm', label: '波长' },
                    repetitionRate: { type: 'number', default: 1, min: 0.1, max: 10, unit: 'GHz', label: '重复频率' },
                    darkCount: { type: 'number', default: 100, min: 0, max: 10000, unit: 'cps', label: '暗计数' }
                }
            },
            'entangled-source': {
                name: '纠缠态源',
                category: 'prep',
                icon: 'entangle-icon',
                inputs: [],
                outputs: ['photon-a', 'photon-b'],
                color: '#8b5cf6',
                params: {
                    entangledType: { type: 'select', options: ['Bell|Phi+', 'Bell|Psi+', 'Bell|Psi-'], default: 'Bell|Phi+', label: '纠缠态类型' },
                    fidelity: { type: 'number', default: 0.95, min: 0, max: 1, step: 0.01, label: '保真度' }
                }
            },
            'laser-source': {
                name: '激光源',
                category: 'prep',
                icon: 'laser-icon',
                inputs: [],
                outputs: ['laser-out'],
                color: '#ef4444',
                params: {
                    power: { type: 'number', default: 1, min: 0.1, max: 100, unit: 'mW', label: '功率' },
                    wavelength: { type: 'number', default: 1550, min: 600, max: 2000, unit: 'nm', label: '波长' }
                }
            },
            'decoy-source': {
                name: '诱饵态源',
                category: 'prep',
                icon: 'decoy-icon',
                inputs: [],
                outputs: ['decoy-out'],
                color: '#f97316',
                params: {
                    decoyIntensity: { type: 'number', default: 0.5, min: 0, max: 1, step: 0.1, label: '诱饵强度' },
                    decoyProbability: { type: 'number', default: 0.5, min: 0, max: 1, step: 0.1, label: '诱饵概率' }
                }
            },
            
            // 量子控制设备
            'polarization-controller': {
                name: '偏振控制器',
                category: 'control',
                icon: 'polar-ctrl-icon',
                inputs: ['signal-in'],
                outputs: ['signal-out'],
                color: '#06b6d4',
                params: {
                    rotationAngle: { type: 'number', default: 0, min: 0, max: 360, unit: '°', label: '旋转角度' },
                    polarization: { type: 'select', options: ['H', 'V', 'D', 'A', 'R', 'L'], default: 'H', label: '偏振态' }
                }
            },
            'phase-modulator': {
                name: '相位调制器',
                category: 'control',
                icon: 'phase-mod-icon',
                inputs: ['signal-in'],
                outputs: ['signal-out'],
                color: '#14b8a6',
                params: {
                    phaseShift: { type: 'number', default: 0, min: 0, max: 360, unit: '°', label: '相位偏移' },
                    modulationSpeed: { type: 'number', default: 10, min: 1, max: 100, unit: 'Gbps', label: '调制速度' }
                }
            },
            'attenuator': {
                name: '衰减器',
                category: 'control',
                icon: 'atten-icon',
                inputs: ['signal-in'],
                outputs: ['signal-out'],
                color: '#64748b',
                params: {
                    attenuation: { type: 'number', default: 30, min: 0, max: 100, unit: 'dB', label: '衰减量' },
                    insertionLoss: { type: 'number', default: 3, min: 0, max: 10, unit: 'dB', label: '插入损耗' }
                }
            },
            'wdm': {
                name: '波分复用器',
                category: 'control',
                icon: 'wdm-icon',
                inputs: ['in-1', 'in-2'],
                outputs: ['out'],
                color: '#6366f1',
                params: {
                    channels: { type: 'number', default: 4, min: 2, max: 16, label: '通道数' },
                    channelSpacing: { type: 'number', default: 100, min: 25, max: 200, unit: 'GHz', label: '通道间隔' }
                }
            },
            'beam-splitter': {
                name: '分束器',
                category: 'control',
                icon: 'bs-icon',
                inputs: ['in-1', 'in-2'],
                outputs: ['out-1', 'out-2'],
                color: '#a855f7',
                params: {
                    splitRatio: { type: 'number', default: 50, min: 0, max: 100, unit: '%', label: '分光比' },
                    type: { type: 'select', options: ['50:50', '70:30', '90:10'], default: '50:50', label: '类型' }
                }
            },
            
            // 量子测量设备
            'single-photon-detector': {
                name: '单光子探测器',
                category: 'measure',
                icon: 'spd-icon',
                inputs: ['photon-in'],
                outputs: [],
                color: '#22c55e',
                params: {
                    efficiency: { type: 'number', default: 80, min: 0, max: 100, unit: '%', label: '探测效率' },
                    darkCountRate: { type: 'number', default: 100, min: 0, max: 10000, unit: 'cps', label: '暗计数率' },
                    deadTime: { type: 'number', default: 50, min: 10, max: 1000, unit: 'ns', label: '死时间' }
                }
            },
            'polarization-analyzer': {
                name: '偏振分析器',
                category: 'measure',
                icon: 'pol-analyzer-icon',
                inputs: ['photon-in'],
                outputs: ['click'],
                color: '#10b981',
                params: {
                    basis: { type: 'select', options: ['Rectilinear|Z/H', 'Diagonal|D/A', 'Circular|R/L'], default: 'Rectilinear', label: '测量基' },
                    efficiency: { type: 'number', default: 90, min: 0, max: 100, unit: '%', label: '分析效率' }
                }
            },
            'bell-measurement': {
                name: 'Bell态测量',
                category: 'measure',
                icon: 'bell-icon',
                inputs: ['photon-a', 'photon-b'],
                outputs: ['result'],
                color: '#84cc16',
                params: {
                    measurementType: { type: 'select', options: ['Complete|Bell', 'Partial'], default: 'Complete', label: '测量类型' },
                    efficiency: { type: 'number', default: 85, min: 0, max: 100, unit: '%', label: '测量效率' }
                }
            },
            'homodyne-detector': {
                name: '平衡零差探测器',
                category: 'measure',
                icon: 'homodyne-icon',
                inputs: ['signal-in', 'lo-in'],
                outputs: ['electrical-out'],
                color: '#eab308',
                params: {
                    efficiency: { type: 'number', default: 95, min: 0, max: 100, unit: '%', label: '探测效率' },
                    electronicNoise: { type: 'number', default: 0.1, min: 0, max: 10, unit: 'dB', label: '电子噪声' }
                }
            },
            
            // 量子传输设备
            'fiber-channel': {
                name: '光纤信道',
                category: 'trans',
                icon: 'fiber-icon',
                inputs: ['signal-in'],
                outputs: ['signal-out'],
                color: '#3b82f6',
                params: {
                    length: { type: 'number', default: 10, min: 0.1, max: 1000, unit: 'km', label: '长度' },
                    attenuation: { type: 'number', default: 0.2, min: 0.1, max: 1, unit: 'dB/km', label: '衰减系数' },
                    noise: { type: 'number', default: 0.01, min: 0, max: 1, step: 0.001, label: '噪声功率' }
                }
            },
            'free-space-channel': {
                name: '自由空间信道',
                category: 'trans',
                icon: 'freespace-icon',
                inputs: ['signal-in'],
                outputs: ['signal-out'],
                color: '#0ea5e9',
                params: {
                    distance: { type: 'number', default: 1, min: 0.1, max: 10000, unit: 'km', label: '传输距离' },
                    atmosphericLoss: { type: 'number', default: 3, min: 0, max: 50, unit: 'dB', label: '大气损耗' },
                    turbulence: { type: 'number', default: 0.1, min: 0, max: 1, step: 0.01, label: '湍流强度' }
                }
            },
            'quantum-memory': {
                name: '量子存储器',
                category: 'trans',
                icon: 'qmem-icon',
                inputs: ['store-in'],
                outputs: ['retrieve-out'],
                color: '#ec4899',
                params: {
                    storageTime: { type: 'number', default: 1, min: 0.001, max: 1000, unit: 'ms', label: '存储时间' },
                    fidelity: { type: 'number', default: 0.9, min: 0, max: 1, step: 0.01, label: '保真度' },
                    efficiency: { type: 'number', default: 80, min: 0, max: 100, unit: '%', label: '效率' }
                }
            },
            'quantum-repeater': {
                name: '量子中继器',
                category: 'trans',
                icon: 'repeater-icon',
                inputs: ['input'],
                outputs: ['output'],
                color: '#8b5cf6',
                params: {
                    entanglementSwapping: { type: 'boolean', default: true, label: '纠缠交换' },
                    purification: { type: 'boolean', default: true, label: '纠缠纯化' },
                    purificationRounds: { type: 'number', default: 3, min: 1, max: 10, label: '纯化轮次' }
                }
            },
            'trusted-relay': {
                name: '可信中继',
                category: 'trans',
                icon: 'relay-icon',
                inputs: ['key-in'],
                outputs: ['key-out'],
                color: '#a78bfa',
                params: {
                    securityLevel: { type: 'select', options: ['High', 'Medium', 'Low'], default: 'High', label: '安全等级' },
                    bufferSize: { type: 'number', default: 1000, min: 10, max: 100000, label: '缓冲区大小' }
                }
            },
            
            // 经典设备
            'alice': {
                name: 'Alice (发送方)',
                category: 'classic',
                icon: 'alice-icon',
                inputs: [],
                outputs: ['quantum-out', 'classical-out'],
                color: '#3b82f6',
                params: {
                    keyLength: { type: 'number', default: 256, min: 64, max: 4096, label: '密钥长度' },
                    basisChoice: { type: 'select', options: ['Random', 'Fixed'], default: 'Random', label: '基矢选择' }
                }
            },
            'bob': {
                name: 'Bob (接收方)',
                category: 'classic',
                icon: 'bob-icon',
                inputs: ['quantum-in', 'classical-in'],
                outputs: [],
                color: '#22c55e',
                params: {
                    measurementBasis: { type: 'select', options: ['Random', 'Fixed-Z', 'Fixed-X'], default: 'Random', label: '测量基' },
                    errorCorrection: { type: 'boolean', default: true, label: '纠错' }
                }
            },
            'eve': {
                name: 'Eve (窃听者)',
                category: 'classic',
                icon: 'eve-icon',
                inputs: ['signal-in'],
                outputs: ['signal-out'],
                color: '#ef4444',
                params: {
                    attackType: { type: 'select', options: ['None', 'Intercept-Resend', 'Beam-Split', 'PNS'], default: 'None', label: '攻击类型' },
                    attackPower: { type: 'number', default: 0.5, min: 0, max: 1, step: 0.1, label: '攻击强度' }
                }
            },
            'data-processor': {
                name: '数据处理中心',
                category: 'classic',
                icon: 'data-icon',
                inputs: ['data-in'],
                outputs: ['data-out'],
                color: '#64748b',
                params: {
                    processingMode: { type: 'select', options: ['Real-time', 'Batch'], default: 'Real-time', label: '处理模式' },
                    bufferSize: { type: 'number', default: 10000, min: 100, max: 1000000, label: '缓冲区' }
                }
            }
        };
    }

    setupCanvasEvents() {
        const canvas = document.getElementById('topology-canvas');
        
        // 鼠标移动显示坐标
        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = Math.round((e.clientX - rect.left) / this.zoom);
            const y = Math.round((e.clientY - rect.top) / this.zoom);
            document.getElementById('mouse-pos').textContent = `X: ${x}, Y: ${y}`;
            
            // 更新临时连接线
            if (this.connectingFrom) {
                const fromNode = this.nodes.get(this.connectingFrom);
                if (fromNode) {
                    this.tempLine.setAttribute('x1', fromNode.x);
                    this.tempLine.setAttribute('y1', fromNode.y);
                    this.tempLine.setAttribute('x2', x);
                    this.tempLine.setAttribute('y2', y);
                    this.tempLine.style.display = 'block';
                }
            }
        });
        
        // 双击添加节点
        canvas.addEventListener('dblclick', (e) => {
            if (this.tool === 'select') {
                const rect = this.svg.getBoundingClientRect();
                const x = (e.clientX - rect.left) / this.zoom;
                const y = (e.clientY - rect.top) / this.zoom;
                this.addNodeAt(x, y);
            }
        });
        
        // 滚轮缩放
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            this.setZoom(this.zoom * delta);
        });
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (this.selectedNode) {
                    this.deleteNode(this.selectedNode);
                }
            }
            if (e.key === 'Escape') {
                this.cancelConnect();
                this.deselectAll();
            }
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                this.saveTopology();
            }
            if (e.ctrlKey && e.key === 'o') {
                e.preventDefault();
                this.openTopology();
            }
            if (e.key === 'v') this.setTool('select');
            if (e.key === 'c') this.setTool('connect');
            if (e.key === 'd') this.setTool('delete');
        });
    }

    setupToolButtons() {
        document.getElementById('tool-select').addEventListener('click', () => this.setTool('select'));
        document.getElementById('tool-connect').addEventListener('click', () => this.setTool('connect'));
        document.getElementById('tool-delete').addEventListener('click', () => this.setTool('delete'));
        document.getElementById('tool-zoom-in').addEventListener('click', () => this.setZoom(this.zoom * 1.2));
        document.getElementById('tool-zoom-out').addEventListener('click', () => this.setZoom(this.zoom / 1.2));
        document.getElementById('tool-fit').addEventListener('click', () => this.fitToView());
        document.getElementById('tool-grid').addEventListener('click', () => this.toggleGrid());
    }

    setupComponentPalette() {
        // 分类折叠/展开
        document.querySelectorAll('.category-header').forEach(header => {
            header.addEventListener('click', () => {
                header.parentElement.classList.toggle('collapsed');
            });
        });
        
        // 拖拽元件
        document.querySelectorAll('.component-item').forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('component-type', item.dataset.type);
                e.dataTransfer.setData('category', item.dataset.category);
            });
        });
        
        // 搜索过滤
        document.getElementById('component-search').addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('.component-item').forEach(item => {
                const name = item.querySelector('span').textContent.toLowerCase();
                item.style.display = name.includes(query) ? 'flex' : 'none';
            });
        });
        
        // 拖放到画布
        const canvas = document.getElementById('topology-canvas');
        canvas.addEventListener('dragover', (e) => e.preventDefault());
        canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            const type = e.dataTransfer.getData('component-type');
            if (type) {
                const rect = this.svg.getBoundingClientRect();
                const x = (e.clientX - rect.left) / this.zoom;
                const y = (e.clientY - rect.top) / this.zoom;
                this.addNodeAt(x, y, type);
            }
        });
    }

    setupFileOperations() {
        document.getElementById('topology-new').addEventListener('click', () => {
            if (this.isDirty && !confirm('当前有未保存的更改，是否继续新建？')) return;
            this.clear();
            this.currentFilePath = null;
            this.isDirty = false;
        });
        
        document.getElementById('topology-open').addEventListener('click', () => this.openTopology());
        document.getElementById('topology-save').addEventListener('click', () => this.saveTopology());
        document.getElementById('topology-export').addEventListener('click', () => this.exportConfig());
        document.getElementById('topology-run').addEventListener('click', () => this.runSimulation());
        document.getElementById('clear-topology').addEventListener('click', () => {
            if (confirm('确定要清空画布吗？')) this.clear();
        });
        
        // 导入预设拓扑
        const presetSelect = document.getElementById('topology-preset-select');
        if (presetSelect) {
            presetSelect.addEventListener('change', async (e) => {
                const preset = e.target.value;
                if (preset && confirm(`加载预设拓扑 "${presetSelect.options[presetSelect.selectedIndex].text}"？当前拓扑将被覆盖。`)) {
                    await this.loadPresetTopology(preset);
                    presetSelect.value = ''; // 重置选择
                }
            });
        }
        
        // 同步拓扑到 WebGL 3D 视图
        const syncBtn = document.getElementById('sync-topology');
        if (syncBtn) {
            syncBtn.addEventListener('click', () => this.syncTo3D());
        }
        
        // 加载3D场景
        const loadSceneBtn = document.getElementById('load-3d-scene');
        if (loadSceneBtn) {
            loadSceneBtn.addEventListener('click', () => this.loadSceneTo3D());
        }
        
        // 菜单栏文件操作
        if (window.electronAPI) {
            window.electronAPI.onNewSimulation && window.electronAPI.onNewSimulation(() => {
                if (!this.isDirty || confirm('当前有未保存的更改，是否继续？')) {
                    this.clear();
                }
            });
            window.electronAPI.onSaveResults && window.electronAPI.onSaveResults(() => this.saveTopology());
        }
    }
    
    // 同步拓扑到3D视图
    syncTo3D() {
        const topologyData = this.getTopologyData();
        
        // 直接更新3D可视化
        if (appState.quantum3DInstance) {
            appState.quantum3DInstance.updateTopology(topologyData);
            // 更新指标显示
            document.getElementById('viz-node-count').textContent = topologyData.nodes?.length || 0;
            document.getElementById('viz-link-count').textContent = topologyData.links?.length || 0;
        }
        
        this.showNotification('拓扑已同步到3D视图');
    }
    
    // 加载场景到3D视图
    loadSceneTo3D() {
        if (window.quantum3D) {
            window.quantum3D.createDefaultNetwork();
            this.showNotification('默认场景已加载到3D视图');
        }
    }

    setupPropertyPanel() {
        document.getElementById('close-properties').addEventListener('click', () => {
            document.getElementById('property-panel').classList.remove('open');
            this.deselectAll();
        });
    }

    setTool(tool) {
        this.tool = tool;
        this.cancelConnect();
        
        document.querySelectorAll('.tool-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(`tool-${tool}`).classList.add('active');
        
        this.svg.style.cursor = tool === 'select' ? 'default' : tool === 'connect' ? 'crosshair' : 'not-allowed';
    }

    setZoom(newZoom) {
        this.zoom = Math.max(0.25, Math.min(4, newZoom));
        this.svg.style.transform = `scale(${this.zoom})`;
        this.svg.style.transformOrigin = 'top left';
        document.getElementById('zoom-level').textContent = `${Math.round(this.zoom * 100)}%`;
    }

    toggleGrid() {
        this.showGrid = !this.showGrid;
        document.getElementById('grid-bg').style.display = this.showGrid ? 'block' : 'none';
        document.getElementById('tool-grid').classList.toggle('active', this.showGrid);
    }

    fitToView() {
        if (this.nodes.size === 0) return;
        
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        this.nodes.forEach(node => {
            minX = Math.min(minX, node.x - 50);
            minY = Math.min(minY, node.y - 50);
            maxX = Math.max(maxX, node.x + 50);
            maxY = Math.max(maxY, node.y + 50);
        });
        
        const container = document.getElementById('topology-canvas');
        const rect = container.getBoundingClientRect();
        const padding = 50;
        
        const scaleX = (rect.width - padding * 2) / (maxX - minX);
        const scaleY = (rect.height - padding * 2) / (maxY - minY);
        this.setZoom(Math.min(scaleX, scaleY, 2));
    }

addNodeAt(x, y, type = null) {
        const nodeType = type || document.getElementById('node-type')?.value || 'alice';
        const def = this.componentDefinitions[nodeType];
        if (!def) return;

        const nodeId = `node-${this.nodeIdCounter++}`;
        const params = {};
        Object.keys(def.params).forEach(key => {
            params[key] = def.params[key].default;
        });

        const node = {
            id: nodeId,
            x: x,
            y: y,
            type: nodeType,
            name: def.name,
            params: params,
            category: def.category
        };

        this.nodes.set(nodeId, node);
        this.renderNode(node);
        this.updateStats();
        this.isDirty = true;

        // 自动选中新添加的节点
        this.selectNode(nodeId);

        // 广播拓扑变化事件
        this.broadcastTopologyChange('add-node');
    }

    renderNode(node) {
        const def = this.componentDefinitions[node.type];
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        group.setAttribute('id', node.id);
        group.setAttribute('transform', `translate(${node.x}, ${node.y})`);
        group.style.cursor = 'pointer';
        
        // 节点背景
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', '-40');
        rect.setAttribute('y', '-30');
        rect.setAttribute('width', '80');
        rect.setAttribute('height', '60');
        rect.setAttribute('rx', '8');
        rect.setAttribute('class', `node-rect ${node.category}`);
        rect.setAttribute('fill', def.color);
        rect.setAttribute('fill-opacity', '0.2');
        rect.setAttribute('stroke', def.color);
        rect.setAttribute('stroke-width', '2');
        
        // 图标
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        icon.setAttribute('x', '0');
        icon.setAttribute('y', '-5');
        icon.setAttribute('text-anchor', 'middle');
        icon.setAttribute('font-size', '20');
        icon.textContent = this.getNodeIcon(node.type);
        
        // 名称
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', '0');
        text.setAttribute('y', '15');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-size', '10');
        text.setAttribute('fill', '#fff');
        text.textContent = node.name.substring(0, 8);
        
        group.appendChild(rect);
        group.appendChild(icon);
        group.appendChild(text);
        
        // 输入端口
        if (def.inputs.length > 0) {
            def.inputs.forEach((portName, index) => {
                const port = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                port.setAttribute('cx', '-45');
                port.setAttribute('cy', -20 + index * 25);
                port.setAttribute('r', '5');
                port.setAttribute('class', 'port input-port');
                port.setAttribute('fill', '#64748b');
                port.dataset.port = portName;
                port.dataset.direction = 'input';
                group.appendChild(port);
            });
        }
        
        // 输出端口
        if (def.outputs.length > 0) {
            def.outputs.forEach((portName, index) => {
                const port = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                port.setAttribute('cx', '45');
                port.setAttribute('cy', -20 + index * 25);
                port.setAttribute('r', '5');
                port.setAttribute('class', 'port output-port');
                port.setAttribute('fill', def.color);
                port.dataset.port = portName;
                port.dataset.direction = 'output';
                group.appendChild(port);
            });
        }
        
        // 点击事件
        group.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.tool === 'delete') {
                this.deleteNode(node.id);
            } else if (this.tool === 'connect') {
                this.handleConnect(node.id);
            } else {
                this.selectNode(node.id);
            }
        });
        
        // 双击编辑属性
        group.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.showPropertyEditor(node.id);
        });
        
        // 拖拽
        this.makeDraggable(group, node);
        
        this.nodesGroup.appendChild(group);
    }

    getNodeIcon(type) {
        const icons = {
            'single-photon-source': '💡',
            'entangled-source': '⚛️',
            'laser-source': '🔦',
            'decoy-source': '🎯',
            'polarization-controller': '🔄',
            'phase-modulator': '〰️',
            'attenuator': '📉',
            'wdm': '🌈',
            'beam-splitter': '⬡',
            'single-photon-detector': '📡',
            'polarization-analyzer': '🔍',
            'bell-measurement': '🔗',
            'homodyne-detector': '📊',
            'fiber-channel': '〰️',
            'free-space-channel': '🌌',
            'quantum-memory': '💾',
            'quantum-repeater': '🔄',
            'trusted-relay': '🏰',
            'alice': '👩',
            'bob': '👨',
            'eve': '👻',
            'data-processor': '🖥️'
        };
        return icons[type] || '📦';
    }

    makeDraggable(element, node) {
        let isDragging = false;
        let startX, startY;
        
        element.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('port')) return;
            if (this.tool === 'delete') return;
            
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            e.preventDefault();
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const dx = (e.clientX - startX) / this.zoom;
            const dy = (e.clientY - startY) / this.zoom;
            
            node.x += dx;
            node.y += dy;
            element.setAttribute('transform', `translate(${node.x}, ${node.y})`);
            
            this.updateLinkPositions();
            
            startX = e.clientX;
            startY = e.clientY;
        });
        
        document.addEventListener('mouseup', () => {
            if (isDragging) {
                isDragging = false;
                this.isDirty = true;
            }
        });
    }

    handleConnect(nodeId) {
        if (!this.connectingFrom) {
            this.connectingFrom = nodeId;
            document.getElementById(nodeId).querySelector('rect').setAttribute('stroke-width', '4');
        } else if (this.connectingFrom !== nodeId) {
            this.addLink(this.connectingFrom, nodeId);
            this.cancelConnect();
        }
    }

    cancelConnect() {
        if (this.connectingFrom) {
            document.getElementById(this.connectingFrom)?.querySelector('rect').setAttribute('stroke-width', '2');
        }
        this.connectingFrom = null;
        this.tempLine.style.display = 'none';
    }

    addLink(fromId, toId, params = {}) {
        // 检查是否已存在
        let exists = false;
        this.links.forEach(link => {
            if ((link.from === fromId && link.to === toId) ||
                (link.from === toId && link.to === fromId)) {
                exists = true;
            }
        });
        if (exists) return;

        const linkId = `link-${this.linkIdCounter++}`;
        const link = {
            id: linkId,
            from: fromId,
            to: toId,
            params: {
                channelType: params.channelType || 'fiber',
                distance: params.distance || 10,
                attenuation: params.attenuation || 0.2,
                ...params
            }
        };

        this.links.set(linkId, link);
        this.renderLink(link);
        this.updateStats();
        this.isDirty = true;

        this.broadcastTopologyChange('add-link');
    }

    renderLink(link) {
        const fromNode = this.nodes.get(link.from);
        const toNode = this.nodes.get(link.to);
        
        if (!fromNode || !toNode) return;
        
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('id', link.id);
        path.setAttribute('class', 'link-path');
        path.setAttribute('marker-end', 'url(#arrowhead)');
        
        const defFrom = this.componentDefinitions[fromNode.type];
        const defTo = this.componentDefinitions[toNode.type];
        
        // 计算端口位置
        const startX = fromNode.x + 45;
        const startY = fromNode.y;
        const endX = toNode.x - 45;
        const endY = toNode.y;
        
        // 创建曲线路径
        const midX = (startX + endX) / 2;
        const d = `M ${startX} ${startY} Q ${midX} ${startY} ${midX} ${(startY + endY) / 2} T ${endX} ${endY}`;
        path.setAttribute('d', d);
        
        // 点击选择链路
        path.style.cursor = 'pointer';
        path.addEventListener('click', (e) => {
            e.stopPropagation();
            this.selectLink(link.id);
        });
        
        // 双击编辑链路属性
        path.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.showLinkEditor(link.id);
        });
        
        this.linksGroup.appendChild(path);
    }

    updateLinkPositions() {
        this.links.forEach(link => {
            const path = document.getElementById(link.id);
            const fromNode = this.nodes.get(link.from);
            const toNode = this.nodes.get(link.to);
            
            if (path && fromNode && toNode) {
                const startX = fromNode.x + 45;
                const startY = fromNode.y;
                const endX = toNode.x - 45;
                const endY = toNode.y;
                const midX = (startX + endX) / 2;
                const d = `M ${startX} ${startY} Q ${midX} ${startY} ${midX} ${(startY + endY) / 2} T ${endX} ${endY}`;
                path.setAttribute('d', d);
            }
        });
    }

    selectNode(nodeId) {
        this.deselectAll();
        this.selectedNode = nodeId;
        const element = document.getElementById(nodeId);
        if (element) {
            element.querySelector('rect').setAttribute('stroke-width', '4');
            element.querySelector('rect').setAttribute('stroke-opacity', '1');
        }
        this.showNodeProperties(nodeId);
    }

    selectLink(linkId) {
        this.deselectAll();
        const element = document.getElementById(linkId);
        if (element) {
            element.setAttribute('stroke-width', '4');
        }
        this.showLinkProperties(linkId);
    }

    deselectAll() {
        if (this.selectedNode) {
            const element = document.getElementById(this.selectedNode);
            if (element) {
                element.querySelector('rect').setAttribute('stroke-width', '2');
            }
        }
        this.selectedNode = null;
    }

    deleteNode(nodeId) {
        const element = document.getElementById(nodeId);
        if (element) element.remove();

        // 删除相关链路
        const toDelete = [];
        this.links.forEach((link, linkId) => {
            if (link.from === nodeId || link.to === nodeId) {
                const linkEl = document.getElementById(linkId);
                if (linkEl) linkEl.remove();
                toDelete.push(linkId);
            }
        });
        toDelete.forEach(id => this.links.delete(id));

        this.nodes.delete(nodeId);
        if (this.selectedNode === nodeId) this.selectedNode = null;

        this.updateStats();
        this.isDirty = true;
        document.getElementById('property-panel').classList.remove('open');

        this.broadcastTopologyChange('delete-node');
    }

    deleteLink(linkId) {
        const element = document.getElementById(linkId);
        if (element) element.remove();
        this.links.delete(linkId);
        this.updateStats();
        this.isDirty = true;
        this.broadcastTopologyChange('delete-link');
    }

    broadcastTopologyChange(reason) {
        try {
            window.dispatchEvent(new CustomEvent('topology-changed', {
                detail: { reason, source: 'editor' }
            }));
        } catch (e) {
            // 忽略事件总线错误，避免影响编辑器功能
        }
    }

    showNodeProperties(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        const def = this.componentDefinitions[node.type];
        const panel = document.getElementById('property-content');
        
        let html = `
            <div class="property-section">
                <h4>基本信息</h4>
                <div class="property-row">
                    <label>ID</label>
                    <span class="property-value">${node.id}</span>
                </div>
                <div class="property-row">
                    <label>类型</label>
                    <span class="property-value">${def.name}</span>
                </div>
                <div class="property-row">
                    <label>名称</label>
                    <input type="text" id="prop-name" value="${node.name}">
                </div>
                <div class="property-row">
                    <label>位置</label>
                    <span class="property-value">X: ${Math.round(node.x)}, Y: ${Math.round(node.y)}</span>
                </div>
            </div>
        `;
        
        // 参数属性
        if (Object.keys(def.params).length > 0) {
            html += `<div class="property-section"><h4>参数配置</h4>`;
            Object.entries(def.params).forEach(([key, param]) => {
                html += `<div class="property-row">`;
                html += `<label>${param.label}</label>`;
                
                if (param.type === 'boolean') {
                    html += `<input type="checkbox" id="prop-${key}" ${node.params[key] ? 'checked' : ''}>`;
                } else if (param.type === 'select') {
                    html += `<select id="prop-${key}">`;
                    const options = param.options.split('|');
                    options.forEach(opt => {
                        const [value, label] = opt.split(':');
                        html += `<option value="${value}" ${node.params[key] === value ? 'selected' : ''}>${label || value}</option>`;
                    });
                    html += `</select>`;
                } else {
                    const value = node.params[key];
                    const min = param.min !== undefined ? `min="${param.min}"` : '';
                    const max = param.max !== undefined ? `max="${param.max}"` : '';
                    const step = param.step !== undefined ? `step="${param.step}"` : '';
                    html += `<input type="number" id="prop-${key}" value="${value}" ${min} ${max} ${step}>`;
                    if (param.unit) html += `<span class="unit">${param.unit}</span>`;
                }
                
                html += `</div>`;
            });
            html += `</div>`;
        }
        
        html += `
            <div class="property-actions">
                <button class="btn-small btn-danger" id="delete-node">删除节点</button>
                <button class="btn-small btn-primary" id="apply-changes">应用更改</button>
            </div>
        `;
        
        panel.innerHTML = html;
        document.getElementById('property-panel').classList.add('open');
        
        // 事件绑定
        document.getElementById('delete-node').addEventListener('click', () => {
            this.deleteNode(nodeId);
        });
        
        document.getElementById('apply-changes').addEventListener('click', () => {
            this.applyNodeChanges(nodeId);
        });
    }

    applyNodeChanges(nodeId) {
        const node = this.nodes.get(nodeId);
        if (!node) return;
        
        node.name = document.getElementById('prop-name').value;
        
        const def = this.componentDefinitions[node.type];
        Object.keys(def.params).forEach(key => {
            const el = document.getElementById(`prop-${key}`);
            if (el) {
                if (el.type === 'checkbox') {
                    node.params[key] = el.checked;
                } else {
                    node.params[key] = parseFloat(el.value) || el.value;
                }
            }
        });
        
        // 更新显示
        const element = document.getElementById(nodeId);
        const textEl = element.querySelector('text:last-child');
        textEl.textContent = node.name.substring(0, 8);
        
        this.isDirty = true;
        this.showNotification('属性已更新');
    }

    showLinkProperties(linkId) {
        const link = this.links.get(linkId);
        if (!link) return;
        
        const panel = document.getElementById('property-content');
        const fromNode = this.nodes.get(link.from);
        const toNode = this.nodes.get(link.to);
        
        panel.innerHTML = `
            <div class="property-section">
                <h4>链路信息</h4>
                <div class="property-row">
                    <label>起点</label>
                    <span class="property-value">${fromNode?.name || link.from}</span>
                </div>
                <div class="property-row">
                    <label>终点</label>
                    <span class="property-value">${toNode?.name || link.to}</span>
                </div>
            </div>
            <div class="property-section">
                <h4>信道参数</h4>
                <div class="property-row">
                    <label>距离 (km)</label>
                    <input type="number" id="link-distance" value="${link.params.distance || 10}" min="0.1" max="1000" step="0.1">
                </div>
                <div class="property-row">
                    <label>衰减 (dB/km)</label>
                    <input type="number" id="link-attenuation" value="${link.params.attenuation || 0.2}" min="0" max="10" step="0.01">
                </div>
                <div class="property-row">
                    <label>噪声</label>
                    <input type="number" id="link-noise" value="${link.params.noise || 0.01}" min="0" max="1" step="0.001">
                </div>
            </div>
            <div class="property-actions">
                <button class="btn-small btn-danger" id="delete-link">删除链路</button>
                <button class="btn-small btn-primary" id="apply-link">应用</button>
            </div>
        `;
        
        document.getElementById('property-panel').classList.add('open');
        
        document.getElementById('delete-link').addEventListener('click', () => {
            this.deleteLink(linkId);
        });
        
        document.getElementById('apply-link').addEventListener('click', () => {
            link.params.distance = parseFloat(document.getElementById('link-distance').value);
            link.params.attenuation = parseFloat(document.getElementById('link-attenuation').value);
            link.params.noise = parseFloat(document.getElementById('link-noise').value);
            this.isDirty = true;
            this.showNotification('链路参数已更新');
        });
    }

    showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => notification.remove(), 3000);
    }

    showLinkEditor(linkId) {
        // 双击链路显示编辑弹窗
        this.selectLink(linkId);
        document.getElementById('property-panel').classList.add('open');
    }

    clear() {
        this.nodes.clear();
        this.links.clear();
        this.nodeIdCounter = 1;
        this.linkIdCounter = 1;
        this.selectedNode = null;
        this.connectingFrom = null;

        this.nodesGroup.innerHTML = '';
        this.linksGroup.innerHTML = '';

        this.updateStats();
        this.broadcastTopologyChange('clear');
    }

    updateStats() {
        document.getElementById('node-count-display').textContent = `节点: ${this.nodes.size}`;
        document.getElementById('link-count-display').textContent = `链路: ${this.links.size}`;
    }

    getTopologyData() {
        const nodesArray = [];
        const linksArray = [];

        this.nodes.forEach(node => {
            nodesArray.push({ ...node });
        });

        this.links.forEach(link => {
            linksArray.push({
                id: link.id,
                from: link.from,
                to: link.to,
                type: link.params?.channelType || link.type || 'fiber',
                params: { ...link.params }
            });
        });

        return {
            version: '2.3.0',
            name: '未命名拓扑',
            created: new Date().toISOString(),
            nodes: nodesArray,
            links: linksArray
        };
    }

    async saveTopology() {
        const data = this.getTopologyData();
        const content = JSON.stringify(data, null, 2);
        
        if (window.electronAPI?.saveFile) {
            const result = await window.electronAPI.saveFile({
                filename: data.name + '.qt topology',
                content: content,
                filters: [{ name: 'Quantum Topology', extensions: ['qt-topology'] }]
            });
            
            if (result.success) {
                this.currentFilePath = result.path;
                this.isDirty = false;
                this.showNotification('拓扑已保存', 'success');
            }
        } else {
            // 浏览器环境：下载文件
            const blob = new Blob([content], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = data.name + '.qt-topology.json';
            a.click();
            URL.revokeObjectURL(url);
            this.isDirty = false;
            this.showNotification('拓扑已导出', 'success');
        }
    }

    async openTopology() {
        if (window.electronAPI?.openFile) {
            const result = await window.electronAPI.openFile({
                filters: [
                    { name: 'Quantum Topology', extensions: ['qt-topology', 'json'] },
                    { name: 'All Files', extensions: ['*'] }
                ]
            });
            
            if (result.success) {
                this.loadTopology(result.content);
            }
        } else {
            // 浏览器环境：选择文件
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json,.qt-topology';
            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (file) {
                    const content = await file.text();
                    this.loadTopology(content);
                }
            };
            input.click();
        }
    }

    loadTopology(content) {
        try {
            const data = JSON.parse(content);

            this.clear();

            // 找出最大的 ID 计数器
            let maxNodeId = 0;
            let maxLinkId = 0;

            data.nodes?.forEach(node => {
                const num = parseInt(node.id.split('-')[1]) || 0;
                maxNodeId = Math.max(maxNodeId, num);

                // 兼容处理：确保节点有必要的字段
                const nodeType = node.type || 'alice';
                const def = this.componentDefinitions[nodeType];

                const normalizedNode = {
                    id: node.id,
                    x: node.x || 200,
                    y: node.y || 200,
                    type: nodeType,
                    name: node.name || node.label || def?.name || nodeType,
                    params: node.params || {},
                    category: def?.category || 'prep'
                };

                this.nodes.set(node.id, normalizedNode);
                this.renderNode(normalizedNode);
            });

            data.links?.forEach(link => {
                const num = parseInt((link.id || 'link-1').split('-')[1]) || 0;
                maxLinkId = Math.max(maxLinkId, num);

                // 兼容处理：确保链路有必要的字段
                const normalizedLink = {
                    id: link.id || `link-${maxLinkId + 1}`,
                    from: link.from || link.source,
                    to: link.to || link.target,
                    params: link.params || {}
                };

                this.links.set(normalizedLink.id, normalizedLink);
                this.renderLink(normalizedLink);
            });

            this.nodeIdCounter = maxNodeId + 1;
            this.linkIdCounter = maxLinkId + 1;

            this.updateStats();
            this.isDirty = false;
            this.showNotification('拓扑已加载', 'success');

            // 通知其他模块（AI / 3D / 状态栏）数据已更新
            window.dispatchEvent(new CustomEvent('topology-changed', {
                detail: { source: 'load' }
            }));

        } catch (e) {
            console.error('加载拓扑失败:', e);
            this.showNotification('加载失败：文件格式错误', 'error');
        }
    }
    
    // 加载预设拓扑
    async loadPresetTopology(presetName) {
        try {
            // 预设拓扑映射
            const presetFiles = {
                'bb84_basic': 'topologies/bb84_basic.qt-topology',
                'advanced_satellite': 'topologies/advanced_satellite.qt-topology',
                'entanglement_based': 'topologies/entanglement_based.qt-topology',
                'decoy_state': 'topologies/decoy_state.qt-topology',
                'quantum_repeater': 'topologies/quantum_repeater.qt-topology',
                'multi_user': 'topologies/multi_user.qt-topology',
                'with_eve': 'topologies/with_eve.qt-topology'
            };
            
            const filePath = presetFiles[presetName];
            if (!filePath) {
                this.showNotification('未找到预设拓扑', 'error');
                return;
            }
            
            let content = null;
            
            // 尝试通过Electron API加载
            if (window.electronAPI && window.electronAPI.readFile) {
                const result = await window.electronAPI.readFile(filePath);
                if (result && result.success) {
                    content = result.content;
                }
            }
            
            // 浏览器环境下使用fetch
            if (!content) {
                const response = await fetch(filePath);
                if (response.ok) {
                    content = await response.text();
                }
            }
            
            if (content) {
                this.loadTopology(content);
                this.showNotification(`已加载预设: ${presetName}`, 'success');
            } else {
                throw new Error('文件加载失败');
            }
        } catch (e) {
            console.error('加载预设拓扑失败:', e);
            this.showNotification('加载预设失败: ' + e.message, 'error');
        }
    }

    exportConfig() {
        const data = this.getTopologyData();
        
        // 生成仿真配置文件
        const config = {
            topology: data,
            simulation: {
                protocol: 'BB84',
                keyLength: 256,
                noiseModel: 'depolarizing',
                runCount: 100
            },
            exportTime: new Date().toISOString()
        };
        
        const content = JSON.stringify(config, null, 2);
        const blob = new Blob([content], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `quantum-config-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('配置已导出', 'success');
    }

    runSimulation() {
        if (this.nodes.size < 2) {
            this.showNotification('请至少添加两个节点', 'error');
            return;
        }
        
        const data = this.getTopologyData();
        
        // 切换到协议仿真面板并传递数据
        document.querySelector('[data-tab="protocol"]').click();
        
        // 触发仿真
        document.getElementById('run-simulation').click();
        
        this.showNotification('开始仿真...', 'info');
    }
}

// 初始化
let topologyEditor;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('topology-svg')) {
        topologyEditor = new TopologyEditor('topology-svg');
    }
});

// 暴露到全局 — 同时兼容 exportData / getTopologyData 两种调用方式
window.topologyEditor = {
    getTopologyData: () => (topologyEditor ? topologyEditor.getTopologyData() : { nodes: [], links: [] }),
    exportData: () => (topologyEditor ? topologyEditor.getTopologyData() : { nodes: [], links: [] }),
    syncTo3D: () => topologyEditor && topologyEditor.syncTo3D(),
    get instance() {
        return topologyEditor;
    }
};
