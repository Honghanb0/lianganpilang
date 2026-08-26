/**
 * 量安辟浪 - 主应用逻辑
 */

document.addEventListener('DOMContentLoaded', async () => {
    await initApp();
});

// 应用状态
const appState = {
    currentTab: 'protocol',
    simulationRunning: false,
    lastSimulation: null,
    lastTopologySimulation: null,  // 拓扑仿真结果
    currentVizType: '2d',  // 2d 或 3d
    currentViz2D: 'bloch',  // bloch, probability, circuit
    quantum3DInstance: null,
    currentTopology: null,  // 当前拓扑数据
    hasSimulationResult: false  // 是否有仿真结果
};

// 初始化应用
async function initApp() {
    console.log('量安辟浪初始化中...');

    try {
        const appInfo = await window.electronAPI.getAppInfo();
        document.getElementById('version').textContent = `v${appInfo.version || '2.3.2'}`;
        console.log('应用信息:', appInfo);
    } catch (e) {
        // 浏览器环境：固定显示 v2.3.2
        const versionEl = document.getElementById('version');
        if (versionEl) versionEl.textContent = 'v2.3.2';
        console.log('非 Electron 环境运行');
    }

    setupNavigation();
    setupControls();
    setupMenuEvents();
    setupSettingsEvents();
    setupVisualizationEvents();
    setupTopologySync();
    initVisualization();

    i18n.updateUI();
    updateStatus(i18n.t('ready'));
    refreshLocalizedStaticTexts();

    // 监听语言变化，刷新动态状态文本
    window.addEventListener('language-changed', refreshLocalizedStaticTexts);
}

// 重新应用静态本地化文本（在切语言后立即更新不会被 i18n.updateUI 直接覆盖的元素）
function refreshLocalizedStaticTexts() {
    // 仿真时间标签
    const simTime = document.getElementById('sim-time');
    if (simTime && simTime.textContent.includes(':')) {
        const value = simTime.textContent.split(':').slice(1).join(':').trim();
        simTime.textContent = `${i18n.t('simTime')}: ${value || '-'}`;
    }

    // 节点 / 链路计数
    const nodeCount = document.getElementById('node-count-display');
    const linkCount = document.getElementById('link-count-display');
    if (nodeCount) {
        const count = nodeCount.textContent.match(/\d+/)?.[0] || '0';
        nodeCount.textContent = `${i18n.t('nodes')}: ${count}`;
    }
    if (linkCount) {
        const count = linkCount.textContent.match(/\d+/)?.[0] || '0';
        linkCount.textContent = `${i18n.t('links')}: ${count}`;
    }

    // 仿真中 placeholder
    const finalKey = document.getElementById('final-key');
    if (finalKey && finalKey.textContent.includes('...')) {
        const waitingValues = Object.values(i18n.translations).map(tr => tr.waitingForSimulation);
        if (waitingValues.includes(finalKey.textContent)) {
            finalKey.textContent = i18n.t('waitingForSimulation');
        }
    }
}

// 监听拓扑变化事件，自动同步到3D视图
function setupTopologySync() {
    window.addEventListener('topology-changed', (event) => {
        // 仅当3D已初始化且有实际拓扑数据时同步
        if (appState.quantum3DInstance && typeof appState.quantum3DInstance.updateTopology === 'function') {
            const data = window.topologyEditor ? window.topologyEditor.exportData() : null;
            const nodeCount = data?.nodes?.length || 0;
            
            // 只有在有实际拓扑数据时才更新3D视图
            if (nodeCount > 0) {
                appState.quantum3DInstance.updateTopology(data);
            }
            
            const nodeEl = document.getElementById('viz-node-count');
            const linkEl = document.getElementById('viz-link-count');
            if (nodeEl) nodeEl.textContent = nodeCount;
            if (linkEl) linkEl.textContent = data?.links?.length || 0;
        }
    });
}

// 设置导航
function setupNavigation() {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            switchTab(tabId);
        });
    });
}

// 切换标签页
function switchTab(tabId) {
    // 更新标签状态
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.tab === tabId);
    });

    // 更新面板状态
    document.querySelectorAll('.panel').forEach(panel => {
        panel.classList.toggle('active', panel.id === `panel-${tabId}`);
    });

    appState.currentTab = tabId;

    // 切换到可视化面板时，自动同步拓扑数据到3D
    if (tabId === 'visualization') {
        // 延迟确保面板已显示
        setTimeout(() => {
            if (appState.quantum3DInstance) {
                syncTopologyTo3D();
            } else {
                // 3D未初始化，先初始化再同步
                start3DVisualization();
            }
        }, 100);
    }
}

// 设置控件事件
function setupControls() {
    // 密钥长度滑块
    const keyLengthSlider = document.getElementById('key-length');
    const keyLengthValue = document.getElementById('key-length-value');
    keyLengthSlider.addEventListener('input', () => {
        keyLengthValue.textContent = keyLengthSlider.value;
    });

    // 噪声概率滑块
    const noiseProbSlider = document.getElementById('noise-prob');
    const noiseProbValue = document.getElementById('noise-prob-value');
    noiseProbSlider.addEventListener('input', () => {
        noiseProbValue.textContent = noiseProbSlider.value + '%';
    });

    // 协议选择
    const protocolSelect = document.getElementById('protocol-select');
    protocolSelect.addEventListener('change', () => {
        document.getElementById('param-protocol').textContent = 
            protocolSelect.options[protocolSelect.selectedIndex].text.split(' ')[0];
    });

    // 运行仿真按钮
    document.getElementById('run-simulation').addEventListener('click', runSimulation);

    // 攻击按钮
    document.querySelectorAll('.btn-attack').forEach(btn => {
        btn.addEventListener('click', () => {
            const attackType = btn.dataset.attack;
            runAttack(attackType);
        });
    });
    
    // 拓扑运行按钮
    const topologyRunBtn = document.getElementById('topology-run');
    if (topologyRunBtn) {
        topologyRunBtn.addEventListener('click', () => {
            runTopologySimulation();
        });
    }
}

// 设置可视化事件
function setupVisualizationEvents() {
    // 2D/3D 切换
    document.querySelectorAll('.viz-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const vizType = tab.dataset.vizType;
            switchVizType(vizType);
        });
    });
    
    // 2D 子标签
    document.querySelectorAll('.viz-2d-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.viz-2d-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            switchVisualization(tab.dataset.viz);
        });
    });
    
    // 3D 控制
    setup3DControls();
}

// 切换可视化类型 (2D/3D)
function switchVizType(type) {
    appState.currentVizType = type;
    
    // 更新标签
    document.querySelectorAll('.viz-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.vizType === type);
    });
    
    // 切换容器
    const container2D = document.getElementById('viz-2d-container');
    const container3D = document.getElementById('viz-3d-container');
    
    if (type === '2d') {
        container2D.classList.add('active');
        container3D.classList.remove('active');
        // 确保画布尺寸正确 - 延迟执行让容器先显示
        setTimeout(() => {
            const canvas = document.getElementById('viz-canvas');
            if (canvas) {
                canvas.width = canvas.offsetWidth || 400;
                canvas.height = canvas.offsetHeight || 300;
            }
            if (typeof drawBlochSphere === 'function') {
                drawBlochSphere();
            }
        }, 150);
    } else {
        container2D.classList.remove('active');
        container3D.classList.add('active');
        // 启动3D
        start3DVisualization();
    }
}

// 设置3D控制
function setup3DControls() {
    // 视角切换 - 使用下拉菜单
    const viewSelect = document.getElementById('viz-view-select');
    if (viewSelect) {
        viewSelect.addEventListener('change', (e) => {
            if (appState.quantum3DInstance) {
                appState.quantum3DInstance.setViewMode(e.target.value);
            }
        });
    }
    
    // 场景预设
    document.querySelectorAll('.viz-3d-container .preset-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.viz-3d-container .preset-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            load3DScene(btn.dataset.scene);
        });
    });
    
    // 显示选项
    ['nodes', 'links', 'particles'].forEach(type => {
        const checkbox = document.getElementById(`viz-show-${type}`);
        if (checkbox) {
            checkbox.addEventListener('change', (e) => {
                if (appState.quantum3DInstance) {
                    appState.quantum3DInstance.toggleVisibility(type, e.target.checked);
                }
            });
        }
    });
    
    // 动画速度
    const speedSlider = document.getElementById('viz-anim-speed');
    const speedValue = document.getElementById('viz-anim-speed-value');
    if (speedSlider) {
        speedSlider.addEventListener('input', () => {
            const value = speedSlider.value / 100;
            speedValue.textContent = value.toFixed(1) + 'x';
            if (appState.quantum3DInstance) {
                appState.quantum3DInstance.setAnimSpeed(value);
            }
        });
    }
    
    // 同步拓扑
    const syncBtn = document.getElementById('viz-sync-topology');
    if (syncBtn) {
        syncBtn.addEventListener('click', syncTopologyTo3D);
    }
    
    // 启动3D
    const startBtn = document.getElementById('viz-start-3d');
    const startBtn2 = document.getElementById('viz-start-3d-btn');
    [startBtn, startBtn2].forEach(btn => {
        if (btn) {
            btn.addEventListener('click', start3DVisualization);
        }
    });
    
    // 全屏
    const fullscreenBtn = document.getElementById('viz-fullscreen');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', toggle3DFullscreen);
    }
}

// 启动3D可视化
function start3DVisualization() {
    const container = document.getElementById('viz-3d-viewport');
    const placeholder = document.getElementById('viz-3d-placeholder');
    const canvas = document.getElementById('viz-3d-canvas');
    
    if (!container) {
        console.error('[App] 3D容器不存在');
        return;
    }
    
    // 隐藏占位符
    if (placeholder) {
        placeholder.classList.add('hidden');
    }
    
    // 显示并初始化canvas
    if (canvas) {
        canvas.style.display = 'block';
        canvas.classList.add('active');
    }
    
    // 初始化或恢复3D可视化
    if (appState.quantum3DInstance) {
        appState.quantum3DInstance.start();
    } else {
        appState.quantum3DInstance = initQuantum3D(container);
        
        // 设置初始场景
        if (appState.quantum3DInstance) {
            load3DScene('bb84');
        }
    }
    
    // 自动同步拓扑数据到3D视图
    syncTopologyTo3D();
    
    // 更新状态
    const statusBadge = document.getElementById('viz-3d-status-badge');
    const statusText = document.getElementById('viz-3d-status-text');
    if (statusBadge) statusBadge.style.background = 'var(--success-color)';
    if (statusText) statusText.textContent = (window.i18n && i18n.t) ? i18n.t('viz3dRunning') : 'WebGL运行中';
}

// 加载3D场景
function load3DScene(scene) {
    console.log('[App] 加载3D场景:', scene);
    
    // 确保3D已初始化
    if (!appState.quantum3DInstance) {
        start3DVisualization();
    }
    
    // 直接调用quantum3D实例的方法
    if (appState.quantum3DInstance && typeof appState.quantum3DInstance.loadScene === 'function') {
        appState.quantum3DInstance.loadScene(scene);
    }
}

// 同步拓扑到3D
let isSyncingTopology = false;  // 防止重复同步

function syncTopologyTo3D() {
    // 防止重复调用
    if (isSyncingTopology) {
        return;
    }
    
    // 检查拓扑编辑器是否已初始化
    if (!window.topologyEditor) {
        return;
    }
    
    const editor = window.topologyEditor;
    if (!editor || typeof editor.exportData !== 'function') {
        return;
    }
    
    isSyncingTopology = true;
    
    try {
        const topologyData = editor.exportData();
        const nodeCount = topologyData.nodes?.length || 0;
        const linkCount = topologyData.links?.length || 0;
        
        console.log('[App] 同步拓扑到3D:', nodeCount, '节点', linkCount, '链路');
        
        if (appState.quantum3DInstance) {
            // 只有在有实际拓扑数据时才更新3D
            if (nodeCount > 0) {
                appState.quantum3DInstance.updateTopology(topologyData);
                console.log('[App] 3D拓扑已更新');
            } else {
                console.log('[App] 拓扑为空，不更新3D');
            }

            // 更新指标显示
            document.getElementById('viz-node-count').textContent = nodeCount;
            document.getElementById('viz-link-count').textContent = linkCount;
        } else {
            console.warn('[App] 3D实例未初始化');
        }

        updateStatus(i18n.t('topologySynced'));
    } finally {
        isSyncingTopology = false;
    }
}

// 3D全屏
function toggle3DFullscreen() {
    const viewport = document.getElementById('viz-3d-viewport');
    if (!viewport) return;
    
    // 清除按钮焦点，避免干扰全屏
    document.activeElement?.blur();
    
    if (!document.fullscreenElement) {
        viewport.requestFullscreen().catch(err => {
            // Electron环境fallback
            if (err.name === 'NotAllowedError') {
                console.warn('[App] 全屏请求被拒绝，尝试Electron方式');
            } else {
                console.error('Fullscreen error:', err);
            }
        });
    } else {
        document.exitFullscreen();
    }
}

// 运行拓扑仿真
async function runTopologySimulation() {
    const topologyData = window.topologyEditor ? 
        window.topologyEditor.exportData() : null;
    
    if (!topologyData || topologyData.nodes.length === 0) {
        updateStatus(i18n.t('addComponentsFirst') || i18n.t('topologyEmpty') || '请先在拓扑编辑器中添加元件');
        return;
    }

    showLoading(i18n.t('runningTopologySimulation') || '正在运行拓扑仿真...');
    appState.simulationRunning = true;

    try {
        // 准备仿真数据
        const simData = {
            topology: topologyData,
            protocol: document.getElementById('protocol-select')?.value || 'bb84',
            keyLength: parseInt(document.getElementById('key-length')?.value || 256),
            noiseProbability: parseFloat(document.getElementById('noise-prob')?.value || 5) / 100,
            attackScenario: document.getElementById('attack-scenario')?.value || 'none'
        };

        let result = null;

        // 尝试发送到Python后端
        if (window.electronAPI) {
            try {
                const response = await fetch('http://localhost:8765/api/v1/topology/simulate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(simData)
                });

                if (response.ok) {
                    result = await response.json();
                }
            } catch (e) {
                console.warn('[App] 后端仿真失败，使用本地仿真:', e);
            }
        }

        // 如果没有后端结果，使用本地仿真
        if (!result) {
            result = runLocalSimulation(topologyData, simData);
        }

        // 存储仿真结果
        appState.lastTopologySimulation = result;
        appState.hasSimulationResult = true;
        appState.currentTopology = topologyData;

        // 更新3D可视化 - 显示仿真结果
        updateVisualizationWithSimulationResult(result, topologyData);

        // 更新协议仿真面板的结果显示
        updateProtocolSimulationResults(result);

        updateStatus(i18n.t('simulationComplete') || '仿真完成');

    } catch (error) {
        console.error('拓扑仿真失败:', error);
        updateStatus(i18n.t('simulationFailed') + ': ' + error.message);
    } finally {
        appState.simulationRunning = false;
        hideLoading();
    }
}

// 本地仿真（当后端不可用时）
function runLocalSimulation(topologyData, simData) {
    const nodeCount = topologyData.nodes?.length || 2;
    const linkCount = topologyData.links?.length || 1;
    
    // 基础参数
    const noiseProb = simData.noiseProbability || 0.05;
    const hasAttack = simData.attackScenario !== 'none';
    
    // 计算密钥速率（基于拓扑复杂度）
    const baseKeyRate = Math.min(100, nodeCount * 10);
    const noiseFactor = 1 - noiseProb;
    const attackFactor = hasAttack ? 0.6 : 1.0;
    const keyRate = baseKeyRate * noiseFactor * attackFactor;
    
    // 计算QBER
    const baseQber = noiseProb;
    const attackQber = hasAttack ? baseQber + 0.1 : baseQber;
    const qber = Math.min(0.5, attackQber);
    
    // 计算安全等级
    let securityLevel = 'high';
    let securityScore = 1.0;
    
    if (qber > 0.15) {
        securityLevel = 'critical';
        securityScore = 0.2;
    } else if (qber > 0.11) {
        securityLevel = 'low';
        securityScore = 0.4;
    } else if (qber > 0.07) {
        securityLevel = 'medium';
        securityScore = 0.7;
    }
    
    // 生成模拟密钥
    const keyLength = Math.floor(simData.keyLength * noiseFactor * attackFactor);
    const keyBits = Array(keyLength).fill(0).map(() => Math.random() > 0.5 ? 1 : 0);
    const finalKey = keyBits.join('');

    return {
        protocol: simData.protocol.toUpperCase(),
        total_nodes: nodeCount,
        active_links: linkCount,
        avg_key_rate: keyRate,
        avg_qber: qber,
        security_level: securityLevel,
        security_score: securityScore,
        final_key_length: keyLength,
        final_key: finalKey,
        error_correction_overhead: Math.floor(keyLength * 0.15),
        privacy_amplification_loss: Math.floor(keyLength * 0.1),
        eavesdrop_detected: hasAttack && Math.random() > 0.7,
        attack_type: simData.attackScenario,
        channel_parameters: {
            attenuation: 0.2,
            noise: noiseProb,
            distance: linkCount * 10
        },
        node_stats: topologyData.nodes?.map(n => ({
            id: n.id,
            type: n.type,
            efficiency: 0.8 + Math.random() * 0.2
        })) || []
    };
}

// 使用仿真结果更新可视化
function updateVisualizationWithSimulationResult(result, topologyData) {
    // 更新指标显示
    document.getElementById('viz-node-count').textContent = result.total_nodes || 0;
    document.getElementById('viz-link-count').textContent = result.active_links || 0;
    document.getElementById('viz-qber').textContent = result.avg_qber ? (result.avg_qber * 100).toFixed(2) + '%' : '-';
    document.getElementById('viz-key-rate').textContent = result.avg_key_rate ? result.avg_key_rate.toFixed(2) + ' kb/s' : '-';
    
    // 首先，同步拓扑到3D可视化
    if (appState.quantum3DInstance) {
        appState.quantum3DInstance.updateTopology(topologyData);
        console.log('[App] 拓扑已同步到3D可视化');
        
        // 然后更新节点状态
        if (result.node_stats) {
            result.node_stats.forEach(stat => {
                appState.quantum3DInstance.updateNode(stat.id, {
                    efficiency: stat.efficiency,
                    status: stat.efficiency > 0.85 ? 'active' : 'error'
                });
            });
        }
        
        // 如果有攻击，更新Eve节点视觉效果
        if (result.eavesdrop_detected) {
            const eveNode = topologyData.nodes?.find(n => n.type === 'eve' || n.type === 'router');
            if (eveNode) {
                appState.quantum3DInstance.showAttack({
                    attack_type: result.attack_type,
                    target: eveNode.id
                });
            }
        }
        
        console.log('[App] 3D可视化更新完成');
    } else {
        console.warn('[App] 3D实例未初始化');
    }
}

// 更新协议仿真面板的结果显示
function updateProtocolSimulationResults(result) {
    if (!result) return;
    
    // 更新参数显示
    document.getElementById('param-protocol').textContent = result.protocol || 'BB84';
    document.getElementById('param-key-length').textContent = result.final_key_length || '-';
    document.getElementById('param-noise').textContent = result.avg_qber ? (result.avg_qber * 100).toFixed(1) + '%' : '-';
    
    // 更新结果统计
    document.getElementById('stat-sifted-length').textContent = result.final_key_length || '-';
    document.getElementById('stat-final-length').textContent = result.final_key_length || '-';
    document.getElementById('stat-error-rate').textContent = result.avg_qber ? (result.avg_qber * 100).toFixed(2) + '%' : '-';
    
    // 更新安全等级
    const securityEl = document.getElementById('stat-security');
    const securityLabels = {
        'critical': i18n.t('securityCritical') || '危险',
        'low': i18n.t('securityLow') || '低',
        'medium': i18n.t('securityMedium') || '中',
        'high': i18n.t('securityHigh') || '高'
    };
    
    if (result.eavesdrop_detected) {
        securityEl.textContent = i18n.t('eavesdropDetected') || '窃听检测';
        securityEl.className = 'stat-value security-low';
    } else {
        securityEl.textContent = securityLabels[result.security_level] || result.security_level;
        securityEl.className = `stat-value security-${result.security_level}`;
    }
    
    // 更新最终密钥
    const finalKeyEl = document.getElementById('final-key');
    if (result.final_key) {
        finalKeyEl.textContent = result.final_key.substring(0, 64) + (result.final_key.length > 64 ? '...' : '');
        finalKeyEl.title = result.final_key;
    }
}

// 设置菜单事件
function setupMenuEvents() {
    // 检查是否在 Electron 环境中
    if (typeof window.electronAPI === 'undefined') return;

    window.electronAPI.onNewSimulation(() => {
        resetSimulation();
    });

    window.electronAPI.onSaveResults(() => {
        saveResults();
    });

    window.electronAPI.onRunBB84(() => {
        document.getElementById('protocol-select').value = 'bb84';
        runSimulation();
    });

    window.electronAPI.onClearResults(() => {
        clearResults();
    });
}

// 运行仿真
async function runSimulation() {
    if (appState.simulationRunning) return;

    appState.simulationRunning = true;
    showLoading(i18n.t('loadingSimulation'));

    try {
        // 获取参数
        const protocol = document.getElementById('protocol-select').value;
        const keyLength = parseInt(document.getElementById('key-length').value);
        const noiseProb = parseFloat(document.getElementById('noise-prob').value) / 100;
        const attackScenario = document.getElementById('attack-scenario').value;

        // 更新参数显示
        document.getElementById('param-protocol').textContent = protocol.toUpperCase();
        document.getElementById('param-key-length').textContent = keyLength;
        document.getElementById('param-noise').textContent = (noiseProb * 100).toFixed(1) + '%';

        // 运行 BB84 仿真
        const startTime = performance.now();
        
        // 模拟异步操作
        await new Promise(resolve => setTimeout(resolve, 100));

        const bb84 = new QuantumLib.BB84Protocol(keyLength);
        const result = bb84.simulate();

        const endTime = performance.now();
        
        // 存储结果
        appState.lastSimulation = result;

        // 更新结果显示
        updateSimulationResults(result);

        // 更新布洛赫球可视化
        updateBlochSphere();
        
        // 更新3D可视化指标
        if (appState.quantum3DInstance) {
            const topologyData = window.topologyEditor ? 
                window.topologyEditor.exportData() : { nodes: [], links: [] };
            document.getElementById('viz-node-count').textContent = topologyData.nodes?.length || 2;
            document.getElementById('viz-link-count').textContent = topologyData.links?.length || 1;
            // 计算密钥速率（基于最终密钥长度和仿真时间）
            const keyRate = result.finalKeyLength ? (result.finalKeyLength / 0.1).toFixed(2) : '0.00';
            document.getElementById('viz-key-rate').textContent = keyRate + ' kbps';
            document.getElementById('viz-qber').textContent = ((result.errorRate || 0) * 100).toFixed(1) + '%';
        }

        // 更新时间显示
        document.getElementById('sim-time').textContent =
            `${i18n.t('simTime')}: ${(endTime - startTime).toFixed(2)}ms`;

        // 更新仿真叙述（显示在协议仿真界面）
        updateSimulationNarrative({
            protocol: result.protocol || 'BB84',
            keyLength: keyLength,
            noiseProb: noiseProb,
            qber: result.errorRate || 0,
            siftedKeyLength: result.siftedKeyLength || 0,
            finalKeyLength: result.finalKeyLength || 0,
            attackScenario: attackScenario || 'NONE'
        });

        updateStatus(i18n.t('simulationComplete'));

    } catch (error) {
        console.error('仿真错误:', error);
        updateStatus(i18n.t('simulationFailed') + ': ' + error.message);
    } finally {
        appState.simulationRunning = false;
        hideLoading();
    }
}

// 更新仿真结果
function updateSimulationResults(result) {
    // 筛选后密钥长度
    document.getElementById('stat-sifted-length').textContent = result.siftedKeyLength || 0;
    
    // 最终密钥长度
    document.getElementById('stat-final-length').textContent = result.finalKeyLength || 0;
    
    // 量子误码率
    const errorRate = result.errorRate ? (result.errorRate * 100).toFixed(2) + '%' : '-';
    document.getElementById('stat-error-rate').textContent = errorRate;
    
    // 安全等级
    const securityEl = document.getElementById('stat-security');
    if (result.eavesdropDetected) {
        securityEl.textContent = i18n.t('securityLow');
        securityEl.className = 'stat-value security-low';
    } else if (result.errorRate < 0.05) {
        securityEl.textContent = i18n.t('securityHigh');
        securityEl.className = 'stat-value security-high';
    } else {
        securityEl.textContent = i18n.t('securityMedium');
        securityEl.className = 'stat-value security-medium';
    }

    // 最终密钥
    document.getElementById('final-key').textContent =
        result.finalKey || i18n.t('noValidKey');
}

// 运行攻击仿真
async function runAttack(attackType) {
    const resultsEl = document.getElementById('attack-results');
    const topologyData = window.topologyEditor ? 
        window.topologyEditor.exportData() : null;

    showLoading(`${i18n.t('executingAttack')} ${getAttackName(attackType)}...`);

    try {
        await new Promise(resolve => setTimeout(resolve, 500));

        let attackResult;
        const attacker = new QuantumLib.QuantumAttacker(null);
        
        // 获取当前拓扑信息用于攻击分析
        const topologyInfo = topologyData ? {
            nodeCount: topologyData.nodes?.length || 0,
            linkCount: topologyData.links?.length || 0,
            hasEve: topologyData.nodes?.some(n => n.type === 'eve'),
            hasQuantumRepeater: topologyData.nodes?.some(n => n.type === 'quantum-repeater')
        } : null;

        switch (attackType) {
            case 'shor':
                attackResult = simulateShorAttack();
                break;
            case 'grover':
                attackResult = simulateGroverAttack();
                break;
            case 'pns':
                attackResult = attacker.simulatePNSAttack();
                if (topologyInfo) {
                    attackResult.topologyImpact = `当前拓扑包含 ${topologyInfo.nodeCount} 个节点，${topologyInfo.linkCount} 条链路`;
                    attackResult.repeaterMitigation = topologyInfo.hasQuantumRepeater ? '量子中继器可部分缓解PNS攻击' : '无量子中继器保护';
                }
                break;
            case 'mitm':
                attackResult = attacker.simulateMITMAttack();
                if (topologyInfo) {
                    attackResult.topologyImpact = `当前拓扑包含 ${topologyInfo.nodeCount} 个节点，${topologyInfo.linkCount} 条链路`;
                    attackResult.detectionRisk = topologyInfo.hasEve ? '检测到潜在Eve节点' : '未检测到Eve节点';
                }
                break;
            default:
                attackResult = { error: i18n.t('unknownAttackType') };
        }
        
        // 如果当前有仿真结果，分析攻击对结果的影响
        if (appState.lastTopologySimulation) {
            const simResult = appState.lastTopologySimulation;
            attackResult.previousSimulation = {
                keyRate: simResult.avg_key_rate,
                qber: simResult.avg_qber,
                securityLevel: simResult.security_level
            };
            
            // 模拟攻击后的影响
            if (attackType === 'pns' || attackType === 'mitm') {
                attackResult.impactOnNetwork = {
                    keyRateReduction: (Math.random() * 0.3 + 0.1).toFixed(2) + '%',
                    qberIncrease: (Math.random() * 0.05 + 0.02).toFixed(3),
                    newSecurityLevel: simResult.security_level === 'high' ? 'medium' : 'low'
                };
            }
        }

        displayAttackResult(attackType, attackResult);
        
        // 更新3D可视化显示攻击效果
        if (topologyData && appState.quantum3DInstance) {
            const eveNode = topologyData.nodes?.find(n => n.type === 'eve' || n.type === 'router');
            if (eveNode) {
                appState.quantum3DInstance.showAttack({
                    attack_type: attackType,
                    target: eveNode.id
                });
            }
        }

    } catch (error) {
        console.error('攻击仿真错误:', error);
        resultsEl.innerHTML = `<h3>${i18n.t('attackResults')}</h3><div class="result-placeholder">${i18n.t('error')}: ${error.message}</div>`;
    } finally {
        hideLoading();
    }
}

// 获取攻击名称
function getAttackName(type) {
    const keyMap = {
        'shor': 'shorAttack',
        'grover': 'groverAttack',
        'pns': 'pnsAttackPanel',
        'mitm': 'mitmAttackPanel',
        'trojan': 'trojanAttack'
    };
    return i18n.t(keyMap[type]) || type;
}

// 显示攻击结果
function displayAttackResult(attackType, result) {
    const resultsEl = document.getElementById('attack-results');

    let html = `<h3>${getAttackName(attackType)} ${i18n.t('resultLabel')}</h3>`;
    html += '<div class="result-content">';

    const labelKeys = {
        'success': 'successLabel',
        'time': 'timeLabel',
        'keySpace': 'keySpaceLabel',
        'speedup': 'quantumSpeedupLabel',
        'intercepted': 'interceptedLabel',
        'detected': 'detectedLabel',
        'successRate': 'successRateLabel',
        'keyLeaked': 'keyLeakLabel',
        'keySize': 'keySizeLabel',
        'note': 'noteLabel',
        'quantumSpeedup': 'quantumSpeedupLabel',
        'classicalTime': 'classicalTimeLabel',
        'quantumTime': 'quantumTimeLabel'
    };

    for (const [key, value] of Object.entries(result)) {
        const displayKey = i18n.t(labelKeys[key]) || key;
        const displayValue = typeof value === 'boolean' ? (value ? i18n.t('yes') : i18n.t('no')) : value;

        html += `
            <div class="param-item">
                <span class="param-label">${displayKey}:</span>
                <span class="param-value">${displayValue}</span>
            </div>
        `;
    }

    html += '</div>';
    resultsEl.innerHTML = html;
}

// Shor 算法攻击模拟
function simulateShorAttack() {
    const keySize = 2048; // RSA 密钥位数
    const classicalTimeLabel = i18n.t('classicalTimeLabel');
    const quantumTimeLabel = i18n.t('quantumTimeLabel');
    const classicalTime = i18n.t('classicalTimeValue') || '数年';
    const quantumTime = i18n.t('quantumTimeValue') || '数小时';

    return {
        'success': Math.random() > 0.5,
        'time': `${classicalTimeLabel}: ${classicalTime}, ${quantumTimeLabel}: ${quantumTime}`,
        'keySize': keySize,
        'note': i18n.t('shorNote') || '需要数千个逻辑量子比特'
    };
}

// Grover 算法攻击模拟
function simulateGroverAttack() {
    const keyLength = 128; // AES 密钥长度
    const classicalQueries = 2 ** keyLength;
    const quantumQueries = 2 ** (keyLength / 2);

    return {
        'success': Math.random() > 0.3,
        'keySpace': `2^${keyLength} = ${classicalQueries.toExponential(2)}`,
        'quantumSpeedup': `${quantumQueries} ${i18n.t('queriesLabel') || '次查询'}`,
        'speedup': i18n.t('squareRootSpeedup') || '平方根加速'
    };
}

// 重置仿真
function resetSimulation() {
    clearResults();
    document.getElementById('protocol-select').selectedIndex = 0;
    document.getElementById('key-length').value = 40;
    document.getElementById('key-length-value').textContent = '40';
    document.getElementById('noise-prob').value = 5;
    document.getElementById('noise-prob-value').textContent = '5%';
    document.getElementById('attack-scenario').selectedIndex = 0;
}

// 清除结果
function clearResults() {
    document.getElementById('stat-sifted-length').textContent = '-';
    document.getElementById('stat-final-length').textContent = '-';
    document.getElementById('stat-error-rate').textContent = '-';
    document.getElementById('stat-security').textContent = '-';
    document.getElementById('final-key').textContent = i18n.t('waitingForSimulation');
    document.getElementById('sim-time').textContent = `${i18n.t('simTime')}: -`;
    appState.lastSimulation = null;
}

// 保存结果
async function saveResults() {
    if (!appState.lastSimulation) {
        updateStatus(i18n.t('noResultsToSave') || '没有可保存的结果');
        return;
    }

    try {
        const content = JSON.stringify(appState.lastSimulation, null, 2);
        const result = await window.electronAPI.saveFile('simulation_result.json', content);

        if (result.success) {
            updateStatus(`${i18n.t('resultsSaved') || '结果已保存至'}: ${result.path}`);
        } else if (!result.canceled) {
            updateStatus(`${i18n.t('saveFailed') || '保存失败'}: ${result.error}`);
        }
    } catch (e) {
        console.error('保存失败:', e);
        updateStatus(i18n.t('saveFailed') || '保存失败');
    }
}

// 更新状态栏
function updateStatus(text) {
    document.getElementById('status-text').textContent = text;
}

// 显示加载动画
function showLoading(text = '加载中...') {
    document.getElementById('loading-text').textContent = text;
    document.getElementById('loading-overlay').classList.add('active');
}

// 隐藏加载动画
function hideLoading() {
    document.getElementById('loading-overlay').classList.remove('active');
}

// 初始化可视化
function initVisualization() {
    // 绘制初始布洛赫球
    drawBlochSphere();
    initApplicationIPC();
    
    // 初始化 WebGL 3D 可视化状态
    updateServicesStatus();
}

function initApplicationIPC() {
    if (window.electronAPI) {
        // 监听Python后端状态
        window.electronAPI.onPythonStatus((data) => {
            console.log('[App] Python后端状态:', data);
            updatePythonStatus(data);
        });
        
        // 监听标签页切换事件
        window.electronAPI.onSwitchTab((tabId) => {
            switchTab(tabId);
        });
        
        // 监听打开拓扑事件
        window.electronAPI.onOpenTopology(() => {
            if (window.topologyEditor) {
                window.topologyEditor.openTopology();
            }
        });
    }
}

// 更新服务状态显示
async function updateServicesStatus() {
    try {
        if (window.electronAPI) {
            const status = await window.electronAPI.getServicesStatus();
            updatePythonStatus(status.python);
        }
    } catch (e) {
        console.log('[App] 获取服务状态失败:', e);
    }
}

// 更新Python后端状态
function updatePythonStatus(status) {
    const indicator = document.getElementById('python-status-indicator');
    const statusText = document.getElementById('python-status-text');
    
    if (indicator) {
        indicator.classList.toggle('online', status.running);
        indicator.classList.toggle('offline', !status.running);
    }
    
    if (statusText) {
        statusText.textContent = status.running ? (i18n.t('pythonConnected') || 'Python已连接') : (i18n.t('pythonDisconnected') || 'Python未连接');
    }
    
    console.log('[App] Python状态已更新:', status.running ? '运行中' : '已停止');
}


// 更新布洛赫球
function updateBlochSphere() {
    if (appState.currentTab === 'visualization') {
        drawBlochSphere();
    }
}

// 绘制布洛赫球
function drawBlochSphere() {
    const canvas = document.getElementById('viz-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth || 400;
    const height = canvas.height = canvas.offsetHeight || 300;
    
    if (width < 10 || height < 10) return;
    
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;
    
    // 清除画布
    ctx.fillStyle = 'rgba(26, 26, 46, 1)';
    ctx.fillRect(0, 0, width, height);
    
    // 绘制球体
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    // 绘制经纬线
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.2)';
    ctx.lineWidth = 1;
    
    // 纬度线
    for (let i = 1; i < 4; i++) {
        const y = centerY - radius + (radius * 2 * i / 4);
        const r = Math.sqrt(radius * radius - Math.pow(y - centerY, 2));
        ctx.beginPath();
        ctx.arc(centerX, y, r, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // 经度线
    for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY, radius * Math.abs(Math.cos(angle)), radius, angle, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    // 绘制坐标轴
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    
    // X轴
    ctx.beginPath();
    ctx.moveTo(centerX - radius, centerY);
    ctx.lineTo(centerX + radius, centerY);
    ctx.stroke();
    
    // Y轴
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.stroke();
    
    // Z轴
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY + radius);
    ctx.stroke();
    
    // 标注
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '14px Arial';
    ctx.fillText('|0⟩', centerX + 5, centerY - radius - 10);
    ctx.fillText('|1⟩', centerX + 5, centerY + radius + 15);
    ctx.fillText('X', centerX + radius + 10, centerY + 5);
    ctx.fillText('Y', centerX - 15, centerY - radius - 10);
    
    // 绘制状态向量（根据仿真结果或默认）
    let theta = Math.PI / 4; // 极角
    let phi = Math.PI / 4;  // 方位角
    
    if (appState.lastSimulation) {
        // 根据仿真结果设置状态
        theta = Math.random() * Math.PI;
        phi = Math.random() * Math.PI * 2;
    }
    
    // 计算向量端点
    const stateX = centerX + radius * Math.sin(theta) * Math.cos(phi);
    const stateY = centerY - radius * Math.cos(theta);
    const stateZ = centerX + radius * Math.sin(theta) * Math.sin(phi);
    
    // 绘制状态向量
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(stateX, stateY);
    ctx.strokeStyle = '#48bb78';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 绘制端点
    ctx.beginPath();
    ctx.arc(stateX, stateY, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#48bb78';
    ctx.fill();
    
    // 绘制|Z⟩和|Z-⟩标签
    ctx.fillStyle = 'rgba(72, 187, 120, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('|ψ⟩', stateX + 10, stateY - 10);
}

// 切换可视化类型
function switchVisualization(type) {
    const description = {
        'bloch': '布洛赫球表示单个量子比特的状态，球面上的每个点对应一个纯量子态。',
        'probability': '概率分布图显示测量各基态的概率。',
        'circuit': '量子电路图展示量子门操作序列。'
    };
    
    document.getElementById('viz-description').textContent = description[type] || '';
    
    // 确保画布尺寸正确
    const canvas = document.getElementById('viz-canvas');
    if (canvas) {
        canvas.width = canvas.offsetWidth || 400;
        canvas.height = canvas.offsetHeight || 300;
    }
    
    switch (type) {
        case 'bloch':
            drawBlochSphere();
            break;
        case 'probability':
            drawProbabilityChart();
            break;
        case 'circuit':
            drawQuantumCircuit();
            break;
    }
}

// 绘制概率分布图
function drawProbabilityChart() {
    const canvas = document.getElementById('viz-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth || 400;
    const height = canvas.height = canvas.offsetHeight || 300;
    
    if (width < 10 || height < 10) return;
    
    ctx.fillStyle = 'rgba(26, 26, 46, 1)';
    ctx.fillRect(0, 0, width, height);
    
    const padding = 50;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // 生成概率数据
    let probs;
    if (appState.lastSimulation) {
        const keyLength = appState.lastSimulation.siftedKeyLength || 8;
        probs = Array(keyLength).fill(0).map(() => 0.3 + Math.random() * 0.4);
    } else {
        probs = [0.5, 0.5];
    }
    
    const barWidth = chartWidth / probs.length - 10;
    
    // 绘制条形
    probs.forEach((prob, i) => {
        const x = padding + i * (barWidth + 10);
        const barHeight = prob * chartHeight;
        const y = height - padding - barHeight;
        
        // 渐变填充
        const gradient = ctx.createLinearGradient(x, y, x, y + barHeight);
        gradient.addColorStop(0, '#667eea');
        gradient.addColorStop(1, '#764ba2');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // 标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`|${i}⟩`, x + barWidth / 2, height - padding + 20);
        
        // 概率值
        ctx.fillText((prob * 100).toFixed(1) + '%', x + barWidth / 2, y - 5);
    });
}

// 绘制量子电路
function drawQuantumCircuit() {
    const canvas = document.getElementById('viz-canvas');
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = canvas.offsetHeight;
    
    ctx.fillStyle = 'rgba(26, 26, 46, 1)';
    ctx.fillRect(0, 0, width, height);
    
    const padding = 80;
    const qubitSpacing = 60;
    const gateSpacing = 100;
    
    // 量子比特线
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.5)';
    ctx.lineWidth = 2;
    
    const qubits = 2;
    for (let i = 0; i < qubits; i++) {
        const y = padding + i * qubitSpacing;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(width - padding, y);
        ctx.stroke();
        
        // 标签
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`q[${i}]`, padding - 10, y + 5);
    }
    
    // 绘制量子门
    const gates = ['H', 'X', 'CNOT'];
    gates.forEach((gate, i) => {
        const x = padding + 60 + i * gateSpacing;
        
        // 单比特门
        ctx.fillStyle = '#667eea';
        ctx.beginPath();
        ctx.arc(x, padding, 20, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'white';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(gate, x, padding);
        
        // CNOT门
        if (gate === 'CNOT') {
            ctx.fillStyle = '#764ba2';
            ctx.beginPath();
            ctx.arc(x, padding + qubitSpacing, 20, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'white';
            ctx.fillText('•', x, padding + qubitSpacing);
            
            // 控制线
            ctx.strokeStyle = '#764ba2';
            ctx.beginPath();
            ctx.moveTo(x, padding + 20);
            ctx.lineTo(x, padding + qubitSpacing - 20);
            ctx.stroke();
        }
    });
    
    // 测量符号
    const measureX = width - padding - 40;
    ctx.strokeStyle = '#48bb78';
    ctx.lineWidth = 2;
    
    for (let i = 0; i < qubits; i++) {
        const y = padding + i * qubitSpacing;
        ctx.beginPath();
        ctx.arc(measureX, y, 15, Math.PI, 0);
        ctx.moveTo(measureX - 15, y);
        ctx.lineTo(measureX + 15, y);
        ctx.stroke();
        
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.fillText('M', measureX, y + 4);
    }
}

// 设置弹窗事件
function setupSettingsEvents() {
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');
    const settingsCancel = document.getElementById('settings-cancel');
    const settingsSave = document.getElementById('settings-save');
    const langSelect = document.getElementById('lang-select');
    const themeSelect = document.getElementById('theme-select');
    
    // 打开设置弹窗
    settingsBtn.addEventListener('click', () => {
        // 加载当前设置
        langSelect.value = i18n.getLang();
        themeSelect.value = themeManager.getTheme();
        
        // 更新主题选项文本
        updateThemeOptions();
        
        // 显示弹窗
        settingsModal.classList.add('open');
    });
    
    // 关闭弹窗
    const closeSettingsModal = () => {
        settingsModal.classList.remove('open');
    };
    
    closeSettings.addEventListener('click', closeSettingsModal);
    settingsCancel.addEventListener('click', closeSettingsModal);
    
    // 点击背景关闭
    settingsModal.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            closeSettingsModal();
        }
    });
    
    // 保存设置
    settingsSave.addEventListener('click', () => {
        // 应用语言设置
        const langBefore = i18n.getLang();
        i18n.setLang(langSelect.value);
        if (langBefore !== langSelect.value) {
            // 触发语言变化事件，供 AI / 其它模块刷新
            window.dispatchEvent(new CustomEvent('language-changed', {
                detail: { from: langBefore, to: langSelect.value }
            }));
        }

        // 应用主题设置
        themeManager.setTheme(themeSelect.value);

        // 关闭弹窗
        closeSettingsModal();

        // 显示保存成功提示
        updateStatus(i18n.t('settingsSavedEn') || 'Settings saved');
    });
    
    // 更新主题选项文本（根据语言）
    function updateThemeOptions() {
        const darkOption = document.getElementById('theme-dark-option');
        const lightOption = document.getElementById('theme-light-option');
        const eyeCareOption = document.getElementById('theme-eye-care-option');
        if (darkOption) darkOption.textContent = i18n.t('darkMode');
        if (lightOption) lightOption.textContent = i18n.t('lightMode');
        if (eyeCareOption) eyeCareOption.textContent = i18n.t('eyeCareMode') || 'Eye-care mode';
    }
    
    // ESC 键关闭弹窗
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && settingsModal.classList.contains('open')) {
            closeSettingsModal();
        }
    });
}

// 更新仿真叙述（显示在协议仿真界面）
function updateSimulationNarrative(data) {
    const card = document.getElementById('simulation-narrative-card');
    const content = document.getElementById('simulation-narrative-content');
    if (!card || !content) return;
    
    const lang = i18n.getLang();
    const { protocol, keyLength, noiseProb, qber, siftedKeyLength, finalKeyLength, attackScenario } = data;
    
    // 协议名称映射
    const protocolNames = {
        'BB84': lang === 'zh' ? 'BB84量子密钥分发协议' : lang === 'ja' ? 'BB84量子鍵配送プロトコル' : 'BB84 Protocol',
        'E91': lang === 'zh' ? 'E91纠缠量子密钥分发协议' : lang === 'ja' ? 'E91量子鍵配送プロトコル' : 'E91 Protocol',
        'BB92': lang === 'zh' ? 'BB92量子密钥分发协议' : lang === 'ja' ? 'BB92量子鍵配送プロトコル' : 'BB92 Protocol',
        'B92': lang === 'zh' ? 'B92单光子量子密钥分发协议' : lang === 'ja' ? 'B92量子鍵配送プロトコル' : 'B92 Protocol',
        'SIX_STATE': lang === 'zh' ? '六态量子密钥分发协议' : lang === 'ja' ? '六状態量子鍵配送プロトコル' : 'Six-State Protocol'
    };
    
    // 攻击场景名称映射
    const attackNames = {
        'NONE': lang === 'zh' ? '无攻击' : lang === 'ja' ? '攻撃なし' : 'No Attack',
        'PNS': lang === 'zh' ? '光子数分离(PNS)攻击' : lang === 'ja' ? '光子数分離(PNS)攻撃' : 'Photon Number Splitting Attack',
        'MITM': lang === 'zh' ? '中间人(MITM)攻击' : lang === 'ja' ? '中間者(MITM)攻撃' : 'Man-in-the-Middle Attack',
        'TROJAN': lang === 'zh' ? '特洛伊木马攻击' : lang === 'ja' ? 'トロイの木馬攻撃' : 'Trojan Horse Attack'
    };
    
    const protocolName = protocolNames[protocol] || protocol;
    const attackName = attackNames[attackScenario] || attackScenario || 'NONE';
    const qberPercent = ((qber || 0) * 100).toFixed(2);
    const siftedRate = siftedKeyLength && keyLength ? ((siftedKeyLength / keyLength) * 100).toFixed(1) : '0.0';
    
    // 安全性评估
    let securityHtml, securityClass;
    if (qber < 0.05) {
        securityHtml = lang === 'zh' ? '✓ 安全' : lang === 'ja' ? '✓ 安全' : '✓ Secure';
        securityClass = 'narrative-security-secure';
    } else if (qber < 0.11) {
        securityHtml = lang === 'zh' ? '⚠ 可接受' : lang === 'ja' ? '⚠ 許容可能' : '⚠ Acceptable';
        securityClass = 'narrative-security-warning';
    } else {
        securityHtml = lang === 'zh' ? '✗ 不安全' : lang === 'ja' ? '✗ 不安全' : '✗ Insecure';
        securityClass = 'narrative-security-danger';
    }
    
    // 标签
    const labelProtocol = lang === 'zh' ? '协议' : lang === 'ja' ? 'プロトコル' : 'Protocol';
    const labelAttack = lang === 'zh' ? '攻击场景' : lang === 'ja' ? '攻撃シナリオ' : 'Attack';
    const labelParams = lang === 'zh' ? '参数设置' : lang === 'ja' ? 'パラメータ設定' : 'Parameters';
    const labelResults = lang === 'zh' ? '仿真结果' : lang === 'ja' ? 'シミュレーション結果' : 'Results';
    const labelRawKey = lang === 'zh' ? '原始密钥' : lang === 'ja' ? '生鍵' : 'Raw Key';
    const labelSiftedKey = lang === 'zh' ? '筛选后密钥' : lang === 'ja' ? '篩い分け後' : 'Sifted Key';
    const labelFinalKey = lang === 'zh' ? '最终密钥' : lang === 'ja' ? '最終鍵' : 'Final Key';
    const labelQBER = lang === 'zh' ? '量子误码率(QBER)' : lang === 'ja' ? '量子誤り率(QBER)' : 'QBER';
    const labelSecurity = lang === 'zh' ? '安全性' : lang === 'ja' ? 'セキュリティ' : 'Security';
    
    let html = `<div class="narrative-item">
        <span class="narrative-label">▶ ${labelProtocol}:</span> ${protocolName}
    </div>`;
    
    html += `<div class="narrative-item">
        <span class="narrative-label">▶ ${labelAttack}:</span> ${attackName}
    </div>`;
    
    html += `<div class="narrative-item">
        <span class="narrative-label">▶ ${labelParams}:</span> 密钥长度=${keyLength}bits, 噪声概率=${noiseProb || 0}
    </div>`;
    
    html += `<div class="narrative-item" style="margin-top:8px;">
        <span class="narrative-label">▶ ${labelResults}:</span>
    </div>`;
    
    html += `<div class="narrative-subsection">
        • ${labelRawKey}: ${keyLength} bits<br>
        • ${labelSiftedKey}: ${siftedKeyLength} bits (${labelSiftedKey}${lang === 'zh' ? '保留率' : lang === 'ja' ? '保持率' : ' Retained'}: ${siftedRate}%)<br>
        • ${labelFinalKey}: ${finalKeyLength} bits<br>
        • ${labelQBER}: ${qberPercent}%
    </div>`;
    
    html += `<div class="narrative-item" style="margin-top:8px;">
        <span class="narrative-label">▶ ${labelSecurity}:</span> <span class="${securityClass}">${securityHtml}</span>
    </div>`;
    
    // 攻击影响警告
    if (attackScenario && attackScenario !== 'NONE' && qber > 0.15) {
        const warning = lang === 'zh' ? 
            '<div class="narrative-item narrative-security-danger" style="margin-top:8px;">⚠ 检测到潜在窃听！QBER超过安全阈值，建议检查链路安全。</div>' :
            lang === 'ja' ?
            '<div class="narrative-item narrative-security-danger" style="margin-top:8px;">⚠ 盗聴の可能性！QBERが安全閾値を超えています。</div>' :
            '<div class="narrative-item narrative-security-danger" style="margin-top:8px;">⚠ Potential eavesdropping detected! QBER exceeds security threshold.</div>';
        html += warning;
    }
    
    content.innerHTML = html;
    card.style.display = 'block';
}
