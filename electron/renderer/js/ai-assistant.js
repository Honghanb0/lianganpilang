/**
 * 量安辟浪 - AI分析助手
 * =========================================
 * 提供智能分析、拓扑分析、结果解读等功能
 */

class AIAssistant {
    constructor() {
        this.apiEndpoint = '';
        this.apiKey = '';
        this.provider = 'openai-compatible';
        this.model = '';
        this.temperature = 0.7;
        this.maxTokens = 1000;
        this.isConnected = false;
        this.messages = [];
        this.conversationHistory = [];
        this.providers = this.initProviders();

        this.init();
    }

    initProviders() {
        return {
            'openai-compatible': {
                labelKey: 'aiProviderOpenAI',
                endpoint: 'https://api.openai.com/v1/chat/completions',
                models: [
                    { id: 'gpt-4o-mini', label: 'GPT-4o mini' },
                    { id: 'gpt-4o', label: 'GPT-4o' },
                    { id: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
                    { id: 'custom', label: 'Custom model' }
                ],
                authHeader: 'Bearer',
                supportsTemperature: true,
                supportsMaxTokens: true
            },
            deepseek: {
                labelKey: 'aiProviderDeepSeek',
                endpoint: 'https://api.deepseek.com/chat/completions',
                models: [
                    { id: 'deepseek-chat', label: 'DeepSeek-V3 Chat' },
                    { id: 'deepseek-reasoner', label: 'DeepSeek-R1 Reasoner' }
                ],
                authHeader: 'Bearer',
                supportsTemperature: true,
                supportsMaxTokens: true
            },
            zhipu: {
                labelKey: 'aiProviderZhipu',
                endpoint: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
                models: [
                    { id: 'glm-4-flash', label: 'GLM-4 Flash' },
                    { id: 'glm-4-air', label: 'GLM-4 Air' },
                    { id: 'glm-4-airx', label: 'GLM-4 AirX' },
                    { id: 'glm-4-plus', label: 'GLM-4 Plus' },
                    { id: 'glm-4-long', label: 'GLM-4 Long' }
                ],
                authHeader: 'Bearer',
                supportsTemperature: true,
                supportsMaxTokens: true
            },
            siliconflow: {
                labelKey: 'aiProviderSiliconFlow',
                endpoint: 'https://api.siliconflow.cn/v1/chat/completions',
                models: [
                    { id: 'Qwen/Qwen2.5-7B-Instruct', label: 'Qwen 2.5 7B Instruct' },
                    { id: 'Qwen/Qwen2.5-14B-Instruct', label: 'Qwen 2.5 14B Instruct' },
                    { id: 'Qwen/Qwen2.5-32B-Instruct', label: 'Qwen 2.5 32B Instruct' },
                    { id: 'Qwen/Qwen2.5-72B-Instruct', label: 'Qwen 2.5 72B Instruct' },
                    { id: 'deepseek-ai/DeepSeek-V2.5', label: 'DeepSeek V2.5' },
                    { id: 'meta-llama/Meta-Llama-3.1-8B-Instruct', label: 'Llama 3.1 8B Instruct' }
                ],
                authHeader: 'Bearer',
                supportsTemperature: true,
                supportsMaxTokens: true
            },
            custom: {
                labelKey: 'aiProviderCustom',
                endpoint: '',
                models: [
                    { id: 'custom-model', label: 'Custom model' }
                ],
                authHeader: 'Bearer',
                supportsTemperature: true,
                supportsMaxTokens: true
            }
        };
    }

    getProviderList() {
        return Object.entries(this.providers).map(([id, cfg]) => ({
            id,
            label: i18n.t(cfg.labelKey) || cfg.labelKey
        }));
    }

    getProviderConfig(id) {
        return this.providers[id] || this.providers['openai-compatible'];
    }

    init() {
        this.loadSettings();
        this.bindEvents();
        this.updateConnectionStatus();
        this.refreshWelcome();
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem('ai_assistant_settings');
            if (saved) {
                const settings = JSON.parse(saved);
                this.apiEndpoint = settings.endpoint || '';
                this.apiKey = settings.apiKey || '';
                this.provider = settings.provider || 'openai-compatible';
                this.model = settings.model || '';
                this.temperature = typeof settings.temperature === 'number' ? settings.temperature : 0.7;
                this.maxTokens = typeof settings.maxTokens === 'number' ? settings.maxTokens : 1000;
            }
        } catch (e) {
            console.error('[AI] 加载设置失败:', e);
        }
    }

    saveSettings() {
        const settings = {
            endpoint: this.apiEndpoint,
            apiKey: this.apiKey,
            provider: this.provider,
            model: this.model,
            temperature: this.temperature,
            maxTokens: this.maxTokens
        };
        try {
            localStorage.setItem('ai_assistant_settings', JSON.stringify(settings));
        } catch (e) {
            console.error('[AI] 保存设置失败:', e);
        }
        this.updateConnectionStatus();
        window.dispatchEvent(new CustomEvent('ai-settings-changed', {
            detail: { ...settings }
        }));
    }
    
    bindEvents() {
        // 发送按钮
        const sendBtn = document.getElementById('ai-send-btn');
        if (sendBtn) {
            sendBtn.addEventListener('click', () => this.sendMessage());
        }

        // 输入框回车发送
        const input = document.getElementById('ai-input');
        if (input) {
            input.placeholder = i18n.t('aiInputPlaceholder') || input.placeholder;
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }

        // 快速操作按钮
        document.querySelectorAll('.ai-action-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                this.executeQuickAction(action);
            });
        });

        // 收起/展开按钮
        const toggleBtn = document.getElementById('ai-toggle-btn');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => this.toggleSidebar());
        }

        // 设置按钮
        const settingsBtn = document.getElementById('ai-settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.showSettings());
        }

        // 监听外部对语言的更新
        window.addEventListener('language-changed', () => {
            if (input) input.placeholder = i18n.t('aiInputPlaceholder') || input.placeholder;
            this.refreshWelcome();
        });
    }
    
    toggleSidebar() {
        const sidebar = document.getElementById('ai-sidebar');
        const toggleBtn = document.getElementById('ai-toggle-btn');
        
        sidebar.classList.toggle('collapsed');
        
        if (sidebar.classList.contains('collapsed')) {
            toggleBtn.textContent = '▶';
        } else {
            toggleBtn.textContent = '◀';
        }
    }
    
    async sendMessage() {
        const input = document.getElementById('ai-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        input.value = '';
        
        // 添加用户消息
        this.addMessage('user', message);
        
        // 显示加载状态
        this.showTypingIndicator();
        
        try {
            const response = await this.getAIResponse(message);
            this.hideTypingIndicator();
            this.addMessage('ai', response);
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('ai', `抱歉，发生了错误: ${error.message}`);
        }
    }
    
    async getAIResponse(message) {
        // 如果没有配置API，使用本地模拟响应
        if (!this.apiEndpoint || !this.apiKey) {
            console.log('[AI] API未配置，使用本地模拟响应');
            return this.getLocalResponse(message);
        }

        try {
            const provider = this.getProviderConfig(this.provider);
            const headers = {
                'Content-Type': 'application/json'
            };
            if (this.apiKey) {
                headers['Authorization'] = `${provider.authHeader || 'Bearer'} ${this.apiKey}`;
            }

            // 准备上下文：如果消息涉及拓扑，注入当前拓扑数据
            const enrichedMessage = this.enrichMessageWithContext(message);

            const body = {
                model: this.model || (provider.models[0] && provider.models[0].id),
                messages: [
                    ...this.conversationHistory.map(msg => ({
                        ...msg,
                        // API只接受 system/user/assistant，将 ai 转换为 assistant
                        role: msg.role === 'ai' ? 'assistant' : msg.role
                    })),
                    { role: 'user', content: enrichedMessage }
                ]
            };
            if (provider.supportsTemperature) body.temperature = this.temperature;
            if (provider.supportsMaxTokens) body.max_tokens = this.maxTokens;

            console.log('[AI] 发送请求到:', this.apiEndpoint);
            console.log('[AI] 请求模型:', body.model);

            const response = await fetch(this.apiEndpoint, {
                method: 'POST',
                headers,
                body: JSON.stringify(body)
            });

            if (!response.ok) {
                const errText = await response.text().catch(() => '');
                console.error('[AI] API错误:', response.status, errText);
                throw new Error(`API ${response.status}: ${errText.slice(0, 160)}`);
            }

            const data = await response.json();
            console.log('[AI] 收到响应:', JSON.stringify(data).slice(0, 200));
            
            const content = data.choices?.[0]?.message?.content;
            if (!content) {
                console.error('[AI] 响应格式异常:', data);
                throw new Error('响应中没有可用内容');
            }
            return content;
        } catch (error) {
            console.error('[AI] API调用失败:', error);
            return this.getLocalResponse(message, error.message);
        }
    }
    
    getLocalResponse(message, apiError) {
        const msg = message.toLowerCase();

        // 分析拓扑 (support English keywords)
        if (msg.includes('拓扑') || msg.includes('分析') || msg.includes('topology') || msg.includes('analyze') || msg.includes('network')) {
            return this.analyzeTopology();
        }

        // 分析结果 (support English keywords)
        if (msg.includes('结果') || msg.includes('密钥') || msg.includes('qber') || msg.includes('result') || msg.includes('key') || msg.includes('secure')) {
            return this.analyzeResults();
        }

        // 优化建议 (support English keywords)
        if (msg.includes('优化') || msg.includes('建议') || msg.includes('安全') || msg.includes('optimize') || msg.includes('suggest') || msg.includes('security')) {
            return this.getOptimizationTips();
        }

        // 攻击解释 (support English keywords)
        if (msg.includes('攻击') || msg.includes('shor') || msg.includes('grover') || msg.includes('pns') || msg.includes('attack')) {
            return this.explainAttack(msg);
        }
        
        // 协议解释 (support English keywords)
        if (msg.includes('bb84') || msg.includes('e91') || msg.includes('协议') || msg.includes('protocol')) {
            return this.explainProtocol(msg);
        }

        // 帮助
        if (msg.includes('帮助') || msg.includes('help') || msg.includes('？') || msg.includes('?')) {
            return `我可以帮助您分析量子网络仿真：\n\n• **拓扑分析**: 分析当前拓扑结构\n• **结果解读**: 解释仿真结果\n• **优化建议**: 提供安全优化建议\n• **攻击解释**: 说明各种攻击原理\n• **协议说明**: 解释QKD协议\n\n请告诉我您想了解什么？`;
        }

        if (apiError) {
            return `当前使用本地模拟响应（远程API不可用：${apiError}）。\n\n您的问题是："${message}"\n\n作为量子通信仿真助手，我可以帮您：\n\n1. 分析拓扑结构\n2. 解读仿真结果\n3. 提供安全建议\n4. 解释攻击原理\n\n请选择左侧的快速操作，或在设置中配置一个稳定的AI提供方。`;
        }

        return `收到您的问题："${message}"\n\n作为量子通信仿真助手，我可以帮您：\n\n1. 分析拓扑结构\n2. 解读仿真结果\n3. 提供安全建议\n4. 解释攻击原理\n\n请选择左侧的快速操作，或输入您的问题。`;
    }
    
    analyzeTopology() {
        const topologyData = window.topologyEditor ? 
            window.topologyEditor.exportData() : { nodes: [], links: [] };
        
        const nodeCount = topologyData.nodes?.length || 0;
        const linkCount = topologyData.links?.length || 0;
        
        if (nodeCount === 0) {
            return `当前没有拓扑数据。\n\n请先在"拓扑编辑"页面添加元件并连接。\n\n如需帮助，可以：\n1. 从左侧元件库拖拽元件到画布\n2. 使用连接工具(C)连接元件\n3. 双击元件设置参数`;
        }
        
        let analysis = `## 拓扑分析报告

### 📊 基本信息
• **节点数量**: ${nodeCount}
• **链路数量**: ${linkCount}`;

        // 分析节点类型和角色
        const nodeTypes = {};
        const nodeRoles = {};
        topologyData.nodes?.forEach(n => {
            const typeName = this.getNodeTypeName(n.type, n);
            nodeTypes[typeName] = (nodeTypes[typeName] || 0) + 1;
            
            // 分析节点角色
            const role = this.identifyNodeRole(n.id || n.name, topologyData);
            if (role) {
                nodeRoles[n.name || n.id] = role;
            }
        });

        if (Object.keys(nodeTypes).length > 0) {
            analysis += `\n\n### 🔧 节点类型分布\n`;
            for (const [type, count] of Object.entries(nodeTypes)) {
                analysis += `• ${type}: ${count}个\n`;
            }
        }
        
        // 节点角色分析
        if (Object.keys(nodeRoles).length > 0) {
            analysis += `\n### 👤 节点角色分析\n`;
            for (const [name, role] of Object.entries(nodeRoles)) {
                analysis += `• ${name}: ${role}\n`;
            }
        }

        // 分析链路类型
        const linkTypes = {};
        topologyData.links?.forEach(l => {
            const type = this.getLinkTypeName(l.type || l.params?.channelType);
            linkTypes[type] = (linkTypes[type] || 0) + 1;
        });

        if (Object.keys(linkTypes).length > 0) {
            analysis += `\n### 🔗 链路类型分布\n`;
            for (const [type, count] of Object.entries(linkTypes)) {
                analysis += `• ${type}: ${count}条\n`;
            }
        }

        // ========== 高级分析 ==========
        // 构建邻接表和节点统计
        const adjacency = new Map();
        const nodeDegrees = new Map();
        const nodeMap = new Map();

        topologyData.nodes?.forEach(n => {
            nodeMap.set(n.id || n.name, n);
            adjacency.set(n.id || n.name, []);
            nodeDegrees.set(n.id || n.name, 0);
        });

        topologyData.links?.forEach(l => {
            const from = l.from || l.source;
            const to = l.to || l.target;
            if (adjacency.has(from) && adjacency.has(to)) {
                adjacency.get(from).push(to);
                adjacency.get(to).push(from);
                nodeDegrees.set(from, (nodeDegrees.get(from) || 0) + 1);
                nodeDegrees.set(to, (nodeDegrees.get(to) || 0) + 1);
            }
        });

        // 检测网络拓扑类型
        const topologyType = this.detectTopologyType(adjacency, nodeDegrees, nodeCount);
        analysis += `\n### 🌐 网络拓扑类型: ${topologyType.type} ${topologyType.icon}`;

        // 连通性分析
        const connectivity = this.analyzeConnectivity(adjacency, nodeMap);
        analysis += `\n\n### 📡 连通性分析\n`;
        analysis += `• 网络连通分量: ${connectivity.components}\n`;
        if (connectivity.components === 1) {
            analysis += `✓ 网络全连通\n`;
        } else {
            analysis += `⚠ 网络不连通，存在${connectivity.components}个独立部分\n`;
        }

        // 关键节点分析
        const criticalNodes = this.findCriticalNodes(adjacency, nodeDegrees, nodeCount);
        if (criticalNodes.length > 0) {
            analysis += `\n⚠ **单点故障风险**:\n`;
            criticalNodes.forEach(n => {
                analysis += `• ${n.name} (度数: ${n.degree})\n`;
            });
        }

        // 路径分析
        const pathAnalysis = this.analyzePaths(adjacency);
        if (pathAnalysis) {
            analysis += `\n### 📏 路径特性\n`;
            analysis += `• 平均最短路径长度: ${pathAnalysis.avgPathLength.toFixed(2)}\n`;
            analysis += `• 最大最短路径: ${pathAnalysis.maxShortestPath}\n`;
        }

        // 拓扑特点
        analysis += `\n### 📝 拓扑特点\n`;
        analysis += this.describeTopologyCharacteristics(topologyType);

        // 安全评估
        analysis += `\n\n### 🔒 安全建议\n`;
        analysis += this.getTopologySecurityTips(topologyType, connectivity, criticalNodes, nodeTypes);

        return analysis;
    }
    
    analyzeResults() {
        const simResult = window.appState?.lastSimulation;
        
        if (!simResult) {
            return `当前没有仿真结果。\n\n请先：\n1. 在"协议仿真"页面设置参数\n2. 点击"运行仿真"\n3. 然后回到这里查看分析`;
        }
        
        let analysis = `## 仿真结果分析\n\n`;
        
        // 协议类型
        analysis += `**协议**: ${simResult.protocol || 'BB84'}\n`;
        
        // 密钥长度
        const sifted = simResult.siftedKeyLength || simResult.sifted_length || 0;
        const final = simResult.finalKeyLength || simResult.final_length || 0;
        analysis += `**筛选后密钥**: ${sifted} bits\n`;
        analysis += `**最终密钥**: ${final} bits\n`;
        
        // QBER
        const qber = simResult.errorRate || simResult.qber || 0;
        analysis += `**量子误码率(QBER)**: ${(qber * 100).toFixed(2)}%\n`;
        
        // 安全评估
        analysis += `\n**安全评估**:\n`;
        if (qber < 0.05) {
            analysis += `✓ QBER < 5%，通信安全\n`;
        } else if (qber < 0.11) {
            analysis += `⚠ QBER 在可接受范围内，但需监控\n`;
        } else {
            analysis += `✗ QBER 过高，可能存在窃听\n`;
        }
        
        // 窃听检测
        if (simResult.eavesdropDetected) {
            analysis += `\n⚠ **警告**: 检测到窃听行为！\n`;
        }
        
        // 建议
        analysis += `\n**建议**:\n`;
        if (qber > 0.05) {
            analysis += `• 考虑使用诱饵态协议降低QBER\n`;
        }
        if (final < 100) {
            analysis += `• 密钥长度较短，建议增加密钥长度\n`;
        }
        
        return analysis;
    }
    
    getOptimizationTips() {
        const sim = window.appState?.lastSimulation;
        const tips = [];
        tips.push('## 安全优化建议\n');

        if (!sim) {
            tips.push('*请先运行一次QKD仿真获取当前QBER与密钥长度指标。*\n');
        } else {
            const qber = sim.errorRate || sim.qber || 0;
            const finalLen = sim.finalKeyLength || sim.final_length || 0;
            const siftedLen = sim.siftedKeyLength || sim.sifted_length || 0;
            if (qber > 0.11) {
                tips.push('⚠ **QBER > 11%**：判定为不安全，建议立即暂停链路并排查窃听或设备故障。');
            } else if (qber > 0.05) {
                tips.push('⚠ **QBER 在 5%–11%**：建议开启诱饵态协议、加强隐私放大步骤。');
            } else {
                tips.push('✓ **QBER < 5%**：链路状态良好，可适当增加密钥长度以提高吞吐。');
            }
            if (siftedLen && finalLen / siftedLen < 0.5) {
                tips.push('• 筛后→最终密钥比例偏低，请检查纠错与隐私放大参数。');
            }
            if (finalLen < 100) {
                tips.push('• 建议将密钥长度增大到 ≥256 bit，以提升会话安全性。');
            }
            tips.push('\n');
        }

        tips.push('### 通用建议');
        tips.push('• **诱饵态协议**：防御光子数分离 (PNS) 攻击');
        tips.push('• **隐私放大**：使用 Toeplitz 矩阵或哈希压缩');
        tips.push('• **测量基选择**：使用六态协议代替 BB84 提升参数空间');
        tips.push('• **量子中继**：长距离部署量子中继器减少信道损耗');
        tips.push('• **可信中继**：分段式可信中继 + 信息论安全的认证');
        tips.push('• **密钥轮换**：每会话后立即更换密钥并销毁旧密钥');
        tips.push('\n如需针对特定协议 (BB84/E91/B92/SixState) 的优化建议，请告诉我协议名称。');

        return tips.join('\n');
    }
    
    /**
     * 丰富消息上下文，自动注入拓扑和仿真数据
     * 增强拓扑连接性识别
     */
    enrichMessageWithContext(message) {
        const msg = message.toLowerCase();
        const contexts = [];
        const lang = i18n.getLang();
        
        // 始终注入拓扑详情（方便AI理解当前网络结构）
        if (window.topologyEditor) {
            const topoData = window.topologyEditor.exportData();
            if (topoData.nodes?.length > 0) {
                const nodeList = topoData.nodes.map(n => {
                    const typeName = this.getNodeTypeName(n.type, n);
                    const role = this.identifyNodeRole(n.id || n.name, topoData);
                    const roleStr = role ? ` [角色: ${role}]` : '';
                    return `  - ${n.name || n.id}: ${typeName}${roleStr}`;
                }).join('\n');
                
                // 创建ID到name的映射用于链路显示
                const idToName = new Map(topoData.nodes.map(n => [n.id, n.name || n.id]));
                
                const linkList = topoData.links.map(l => {
                    const type = l.type || l.params?.channelType || 'fiber';
                    const fromName = idToName.get(l.from) || l.from;
                    const toName = idToName.get(l.to) || l.to;
                    return `  - ${fromName} → ${toName} (${type})`;
                }).join('\n');
                
                // 计算节点连接统计
                const nodeConnections = {};
                topoData.links.forEach(l => {
                    const fromName = idToName.get(l.from) || l.from;
                    const toName = idToName.get(l.to) || l.to;
                    nodeConnections[fromName] = (nodeConnections[fromName] || 0) + 1;
                    nodeConnections[toName] = (nodeConnections[toName] || 0) + 1;
                });
                const connStats = Object.entries(nodeConnections)
                    .map(([n, c]) => `${n}: ${c}条连接`)
                    .join(', ');
                
                // 构建邻接表用于连通性分析
                const adjacency = new Map();
                topoData.nodes.forEach(n => {
                    adjacency.set(n.id, []);
                });
                topoData.links.forEach(l => {
                    const from = l.from;
                    const to = l.to;
                    if (adjacency.has(from)) adjacency.get(from).push(to);
                    if (adjacency.has(to)) adjacency.get(to).push(from);
                });
                
                // 连通分量分析
                const connectivity = this.analyzeConnectivity(adjacency, topoData.nodes);
                
                // 路径分析
                const pathAnalysis = this.analyzePaths(adjacency);
                
                // 生成连接性报告
                const connectivityReport = lang === 'zh' ? 
                    `## 拓扑连接性分析
- 连通分量: ${connectivity.components}个
- 孤立节点: ${connectivity.isolated.length}个 ${connectivity.isolated.length > 0 ? '(' + connectivity.isolated.join(', ') + ')' : ''}
- 全连通: ${connectivity.components === 1 && connectivity.isolated.length === 0 ? '✓ 是' : '✗ 否'}` :
                    lang === 'ja' ?
                    `## トポロジー接続性分析
- 連結成分: ${connectivity.components}個
- 孤立ノード: ${connectivity.isolated.length}個 ${connectivity.isolated.length > 0 ? '(' + connectivity.isolated.join(', ') + ')' : ''}
- 完全連結: ${connectivity.components === 1 && connectivity.isolated.length === 0 ? '✓ はい' : '✗ いいえ'}` :
                    `## Topology Connectivity Analysis
- Connected components: ${connectivity.components}
- Isolated nodes: ${connectivity.isolated.length} ${connectivity.isolated.length > 0 ? '(' + connectivity.isolated.join(', ') + ')' : ''}
- Fully connected: ${connectivity.components === 1 && connectivity.isolated.length === 0 ? '✓ Yes' : '✗ No'}`;
                
                contexts.push(`【拓扑详情 / Topology Details / トポロジー詳細】(${new Date().toLocaleTimeString()})
## 节点列表 / Nodes / ノード (${topoData.nodes.length}个)
${nodeList}

## 链路列表 / Links / リンク (${topoData.links.length}条)
${linkList}

## 连接统计 / Connection Stats / 接続統計
${connStats}

${connectivityReport}

${pathAnalysis ? `## 路径分析 / Path Analysis / パス分析
- 平均最短路径: ${pathAnalysis.avgPathLength.toFixed(2)}
- 最大最短路径: ${pathAnalysis.maxShortestPath}` : ''}

## 拓扑结构 / Structure / 構造
Nodes: ${topoData.nodes.length}, Links: ${topoData.links.length}, Connectivity: ${connectivity.components === 1 && connectivity.isolated.length === 0 ? 'Full' : 'Partial'}`);
            }
        }
        
        // 仿真结果相关关键词
        const resultKeywords = ['结果', '密钥', 'qber', '误码', '安全', '仿真', '密钥量', 'result', 'key', 'secure', 'simulation'];
        const needsResults = resultKeywords.some(k => msg.includes(k));
        
        if (needsResults && window.appState?.lastSimulation) {
            const sim = window.appState.lastSimulation;
            const qber = sim.errorRate || sim.qber || 0;
            const qberPercent = (qber * 100).toFixed(2);
            const securityLevel = qber < 0.05 ? 'High / 高' : qber < 0.11 ? 'Medium / 中' : 'Low / 低';
            
            contexts.push(`【仿真结果 / Simulation Results / シミュレーション結果】
Protocol: ${sim.protocol || 'BB84'}
Raw Key: ${sim.keyLength || sim.originalLength || 0} bits
Sifted Key: ${sim.siftedKeyLength || sim.sifted_length || 0} bits
Final Key: ${sim.finalKeyLength || sim.final_length || 0} bits
QBER: ${qberPercent}%
Security: ${securityLevel}
Eavesdropping Detected: ${sim.eavesdropDetected ? 'Yes / 是' : 'No / 否'}
${sim.metadata ? `Additional Data: ${JSON.stringify(sim.metadata)}` : ''}`);
        }
        
        if (contexts.length > 0) {
            return `${contexts.join('\n\n')}\n\n---\nUser Question / 用户问题: ${message}`;
        }
        
        return message;
    }
    
    /**
     * 检测网络拓扑类型
     */
    detectTopologyType(adjacency, nodeDegrees, nodeCount) {
        if (nodeCount === 0) return { type: '空网络', icon: '❌' };

        const degrees = Array.from(nodeDegrees.values());
        const avgDegree = degrees.reduce((a, b) => a + b, 0) / nodeCount;
        const maxDegree = Math.max(...degrees);
        const minDegree = Math.min(...degrees);

        // 检测星型: 一个中心节点连接所有其他节点
        if (maxDegree === nodeCount - 1 && avgDegree < 2.5) {
            return { type: '星型', icon: '⭐' };
        }

        // 检测总线型: 大部分节点度数相近且较低
        if (avgDegree < 2 && maxDegree < 3) {
            return { type: '总线型', icon: '➖' };
        }

        // 检测环型: 每个节点度数约=2
        if (minDegree >= 1 && maxDegree <= 3 && avgDegree < 2.5) {
            return { type: '环型', icon: '🔄' };
        }

        // 检测树型: 有层次结构
        if (maxDegree > 2 && avgDegree < 2.5 && nodeCount > 3) {
            return { type: '树型', icon: '🌳' };
        }

        // 检测网状型: 高连接度
        if (avgDegree > 2.5 || (nodeCount > 3 && maxDegree > nodeCount / 2)) {
            return { type: '网状型', icon: '🕸️' };
        }

        return { type: '混合型', icon: '🔀' };
    }
    
    /**
     * 连通性分析
     */
    analyzeConnectivity(adjacency, nodesArray) {
        const visited = new Set();
        const components = [];

        const dfs = (node) => {
            visited.add(node);
            const component = [node];
            for (const neighbor of (adjacency.get(node) || [])) {
                if (!visited.has(neighbor)) {
                    component.push(...dfs(neighbor));
                }
            }
            return component;
        };

        for (const node of adjacency.keys()) {
            if (!visited.has(node)) {
                components.push(dfs(node));
            }
        }

        // 查找孤立节点
        const isolated = [];
        for (const [node, neighbors] of adjacency) {
            if ((neighbors || []).length === 0) {
                // 从nodesArray数组中查找节点名称
                const nodeData = nodesArray.find(n => n.id === node);
                isolated.push(nodeData?.name || node);
            }
        }

        return { components: components.length, isolated: isolated, isolatedNodes: isolated };
    }
    
    /**
     * 找出关键节点（移除后会导致网络分区）
     */
    findCriticalNodes(adjacency, nodeDegrees, nodeCount) {
        const critical = [];
        
        for (const [node, degree] of nodeDegrees) {
            if (degree === nodeCount - 1) {
                critical.push({ name: node, degree });
            }
        }
        
        return critical;
    }
    
    /**
     * 路径分析
     */
    analyzePaths(adjacency) {
        if (adjacency.size < 2) return null;

        const allPaths = [];
        const nodes = Array.from(adjacency.keys());

        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const path = this.bfsShortestPath(adjacency, nodes[i], nodes[j]);
                if (path) {
                    allPaths.push(path.length - 1);
                }
            }
        }

        if (allPaths.length === 0) return null;

        return {
            avgPathLength: allPaths.reduce((a, b) => a + b, 0) / allPaths.length,
            maxShortestPath: Math.max(...allPaths)
        };
    }
    
    /**
     * BFS计算最短路径
     */
    bfsShortestPath(adjacency, start, end) {
        if (start === end) return [start];

        const visited = new Set([start]);
        const queue = [[start]];

        while (queue.length > 0) {
            const path = queue.shift();
            const current = path[path.length - 1];

            for (const neighbor of (adjacency.get(current) || [])) {
                if (neighbor === end) return [...path, end];
                if (!visited.has(neighbor)) {
                    visited.add(neighbor);
                    queue.push([...path, neighbor]);
                }
            }
        }

        return null;
    }
    
    /**
     * 获取节点类型中文名
     */
    getNodeTypeName(type, nodeData = {}) {
        // 完整设备类型映射表
        const names = {
            // 经典设备
            alice: 'Alice (发送方)',
            bob: 'Bob (接收方)',
            eve: 'Eve (窃听者)',
            user: '用户节点',
            'data-processor': '数据处理中心',
            
            // 量子制备
            'single-photon-source': '单光子源',
            'entangled-source': '纠缠态源',
            'laser-source': '激光源',
            'decoy-source': '诱饵态源',
            satellite: '卫星节点',
            
            // 量子控制
            'polarization-controller': '偏振控制器',
            'phase-modulator': '相位调制器',
            attenuator: '衰减器',
            wdm: '波分复用器',
            'beam-splitter': '分束器',
            router: '路由节点',
            
            // 量子测量
            'single-photon-detector': '单光子探测器',
            'polarization-analyzer': '偏振分析器',
            'bell-measurement': 'Bell态测量',
            'homodyne-detector': '平衡零差探测器',
            
            // 量子传输 (包括链路设备类型)
            'fiber-channel': '光纤信道',
            'free-space-channel': '自由空间信道',
            'quantum-memory': '量子存储器',
            'quantum-repeater': '量子中继器',
            'trusted-relay': '可信中继',
            relay: '量子中继',
            trusted: '可信中继',
            repeater: '量子中继器',
            
            // 兼容别名
            'quantum_repeater': '量子中继器'
        };
        
        const name = names[type?.toLowerCase()] || names[type] || type || '未知节点';
        
        // 补充可视化描述
        if (nodeData.color) {
            const colorDesc = this.getNodeColorDescription(nodeData.color);
            if (colorDesc) {
                return `${name} ${colorDesc}`;
            }
        }
        
        return name;
    }
    
    /**
     * 根据节点颜色获取描述
     */
    getNodeColorDescription(color) {
        // 颜色关键字映射
        const colorMap = {
            'purple': '🔮(紫色-量子中继器)',
            'violet': '🔮(紫色-量子中继器)',
            '#9333ea': '🔮(紫色-量子中继器)',
            'rgb(147, 51, 234)': '🔮(紫色-量子中继器)'
        };
        return colorMap[color?.toLowerCase()] || colorMap[color] || null;
    }
    
    /**
     * 识别节点角色（基于位置和连接情况）
     */
    identifyNodeRole(nodeId, topologyData) {
        const node = topologyData.nodes?.find(n => (n.id || n.name) === nodeId);
        if (!node) return null;
        
        // 统计节点的连接数
        const connections = topologyData.links?.filter(l => 
            l.from === nodeId || l.to === nodeId ||
            l.source === nodeId || l.target === nodeId
        ).length || 0;
        
        // 判断角色
        if (connections >= 3) {
            return '核心节点/中继站';
        }
        
        // 检查是否是端点（只连接1条）
        if (connections === 1) {
            if (node.type === 'alice') return '发送端';
            if (node.type === 'bob') return '接收端';
            return '端点节点';
        }
        
        if (connections === 2) {
            return '中转节点';
        }
        
        return null;
    }
    
    /**
     * 获取链路类型中文名
     */
    getLinkTypeName(type) {
        const names = { fiber: '光纤', satellite: '卫星', quantum: '量子', attack: '攻击' };
        return names[type?.toLowerCase()] || type || '普通链路';
    }
    
    /**
     * 描述拓扑特点
     */
    describeTopologyCharacteristics(topologyType) {
        const desc = {
            '星型': '• 集中式管理，所有流量经过中心节点\n• 扩展容易，但中心故障影响大',
            '总线型': '• 共用传输介质，成本低\n• 总线断裂会导致网络分裂',
            '环型': '• 数据环形传输\n• 单节点故障可能导致网络中断',
            '树型': '• 层次化结构，适合大型网络\n• 上层节点故障影响大',
            '网状型': '• 多路径冗余，可靠性高\n• 布线复杂，成本较高',
            '混合型': '• 多种拓扑组合\n• 兼顾性能和可靠性'
        };
        return desc[topologyType.type] || '• 灵活的网络结构';
    }
    
    /**
     * 拓扑安全建议
     */
    getTopologySecurityTips(topologyType, connectivity, criticalNodes, nodeTypes) {
        const tips = [];

        if (connectivity.isolated > 0) {
            tips.push(`⚠ 存在${connectivity.isolated}个孤立节点`);
        }
        if (connectivity.components > 1) {
            tips.push(`⚠ 网络不连通，存在${connectivity.components}个独立区域`);
        }
        if (criticalNodes.length > 0) {
            tips.push(`⚠ 单点故障风险: ${criticalNodes.map(n => n.name).join(', ')}`);
            tips.push('  → 建议添加冗余路径');
        }

        if (topologyType.type === '星型') tips.push('• 建议增加备用中心节点');
        if (topologyType.type === '总线型') tips.push('• 避免单点总线故障');
        if (topologyType.type === '环型') tips.push('• 使用双向环提高可靠性');
        if (nodeTypes['Alice (发送方)'] && nodeTypes['Bob (接收方)']) {
            tips.push('• 检测到Alice-Bob通信对，建议启用窃听检测');
        }
        if (nodeTypes['Eve (窃听者)']) {
            tips.push('⚠ 拓扑中包含窃听者节点，可运行仿真观察攻击效果');
        }

        return tips.length > 0 ? tips.join('\n') : '✓ 网络结构合理，暂无明显安全隐患';
    }
    
    explainAttack(msg) {
        if (msg.includes('shor')) {
            return `## Shor算法攻击\n\n**原理**: Shor算法利用量子计算分解大整数，可威胁RSA加密。\n\n**威胁级别**: 高\n\n**防御措施**:\n• 使用量子安全的密钥交换\n• 升级到后量子密码学\n• 增加RSA密钥长度（但只是延缓而非根本解决）`;
        }
        
        if (msg.includes('grover')) {
            return `## Grover算法攻击\n\n**原理**: Grover算法提供平方加速，可加速对称密钥搜索。\n\n**威胁级别**: 中\n\n**防御措施**:\n• 将AES密钥长度翻倍\n• 例如：AES-128 → AES-256`;
        }
        
        if (msg.includes('pns')) {
            return `## 光子数分离(PNS)攻击\n\n**原理**: 攻击者分离多光子脉冲中的光子，威胁弱激光源。\n\n**威胁级别**: 高（对弱激光源）\n\n**防御措施**:\n• 使用诱饵态协议\n• 使用真正的单光子源`;
        }
        
        return `## 量子攻击类型\n\n| 攻击类型 | 原理 | 威胁级别 |\n|---------|------|----------|\n| **Shor** | 量子因数分解 | 高（RSA） |\n| **Grover** | 平方加速搜索 | 中（AES） |\n| **PNS** | 光子分离 | 高（弱光源） |\n| **MITM** | 中间人拦截 | 中 |\n\n如需详细了解某种攻击，请告诉我攻击名称。`;
    }
    
    explainProtocol(msg) {
        if (msg.includes('bb84')) {
            return `## BB84协议\n\n**类型**: 基础量子密钥分发协议\n\n**安全性**: 无条件安全\n\n**原理**:\n1. Alice随机选择比特和基底发送\n2. Bob随机选择基底测量\n3. 公开比较基底，保留相同基底的比特\n4. 抽样检查QBER\n5. 生成最终密钥\n\n**优缺点**:\n✓ 安全性已被严格证明\n✓ 实现相对简单\n✗ 效率约50%（基底匹配率）`;
        }
        
        if (msg.includes('e91')) {
            return `## E91协议\n\n**类型**: 基于纠缠的QKD协议\n\n**安全性**: 无条件安全\n\n**原理**:\n1. 使用纠缠光子对（Bell态）\n2. Alice和Bob各持有一个光子\n3. 随机选择测量基底\n4. 使用CHSH不等式验证纠缠\n5. 通过纠缠关联生成密钥\n\n**特点**:\n✓ 不需要基底匹配\n✓ 可检测窃听（破坏纠缠）`;
        }
        
        return `## QKD协议对比\n\n| 协议 | 原理 | 效率 | 安全性 |\n|------|------|------|--------|\n| **BB84** | 单光子+随机基底 | ~50% | 无条件 |\n| **E91** | 纠缠+Bell测量 | ~25% | 无条件 |\n| **BB92** | 非正交态 | ~25% | 条件 |\n| **六态** | 三基底 | ~33% | 无条件 |`;
    }
    
    executeQuickAction(action) {
        let response = '';
        
        switch (action) {
            case 'analyze-topology':
                response = this.analyzeTopology();
                break;
            case 'analyze-result':
                response = this.analyzeResults();
                break;
            case 'optimize':
                response = this.getOptimizationTips();
                break;
            case 'explain-attack':
                response = this.explainAttack('overview');
                break;
        }
        
        this.addMessage('ai', response);
    }
    
    addMessage(role, content) {
        const container = document.getElementById('ai-chat-messages');
        if (!container) return;

        // 首次添加用户消息时，清除欢迎语
        if (role === 'user') {
            const welcome = container.querySelector('.ai-message-welcome');
            if (welcome) welcome.remove();
        }

        const msgDiv = document.createElement('div');
        msgDiv.className = `ai-message ai-message-${role}`;

        const lang = i18n.getLang();
        const localeTag = lang === 'zh' ? 'zh-CN'
            : lang === 'ja' ? 'ja-JP'
                : 'en-US';
        const time = new Date().toLocaleTimeString(localeTag, { hour: '2-digit', minute: '2-digit' });

        msgDiv.innerHTML = `
            <div class="ai-message-content">${this.formatMessage(content)}</div>
            <div class="ai-timestamp">${time}</div>
        `;

        container.appendChild(msgDiv);
        container.scrollTop = container.scrollHeight;

        // 保存到历史
        this.conversationHistory.push({ role, content });

        // 限制历史长度
        if (this.conversationHistory.length > 20) {
            this.conversationHistory = this.conversationHistory.slice(-20);
        }
    }
    
    formatMessage(content) {
        // Escape remote model output before applying the small safe formatting subset.
        const safeContent = String(content)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
        return safeContent
            .replace(/\n/g, '<br>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            .replace(/\|(.+)\|/g, (match) => {
                const cells = match.slice(1, -1).split('|');
                return '<div style="display:flex;gap:10px;">' + 
                    cells.map(c => `<span style="flex:1;">${c}</span>`).join('') + 
                    '</div>';
            });
    }
    
    showTypingIndicator() {
        const container = document.getElementById('ai-chat-messages');
        if (!container) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'ai-message ai-message-ai';
        indicator.id = 'ai-typing-indicator';
        indicator.innerHTML = `
            <div class="ai-typing">
                <span></span><span></span><span></span>
            </div>
        `;
        
        container.appendChild(indicator);
        container.scrollTop = container.scrollHeight;
    }
    
    hideTypingIndicator() {
        const indicator = document.getElementById('ai-typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }
    
    showSettings() {
        // 创建设置弹窗
        let modal = document.getElementById('ai-settings-modal');

        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'ai-settings-modal';
            modal.className = 'modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>${i18n.t('settings')} · AI</h3>
                        <button class="close-btn" id="close-ai-settings">×</button>
                    </div>
                    <div class="modal-body">
                        <div class="ai-settings-section">
                            <h4>${i18n.t('aiProvider')}</h4>
                            <div class="ai-settings-row">
                                <label>${i18n.t('aiProvider')}</label>
                                <select id="ai-provider"></select>
                            </div>
                            <div class="ai-settings-row">
                                <label>${i18n.t('aiApiEndpoint')}</label>
                                <input type="text" id="ai-endpoint" placeholder="https://api.example.com/v1/chat">
                            </div>
                            <div class="ai-settings-row">
                                <label>${i18n.t('aiApiKey')}</label>
                                <input type="password" id="ai-api-key" placeholder="sk-...">
                            </div>
                            <div class="ai-settings-row">
                                <label>${i18n.t('aiModel')}</label>
                                <select id="ai-model-select"></select>
                                <input type="text" id="ai-model-custom" placeholder="custom-model" style="display:none;margin-top:6px;">
                            </div>
                            <div class="ai-settings-row">
                                <label>${i18n.t('aiTemperature')} <span id="ai-temp-value">${this.temperature}</span></label>
                                <input type="range" id="ai-temperature" min="0" max="100" value="${Math.round(this.temperature * 100)}">
                            </div>
                            <div class="ai-settings-row">
                                <label>${i18n.t('aiMaxTokens')}</label>
                                <input type="number" id="ai-max-tokens" min="64" max="8000" step="64" value="${this.maxTokens}">
                            </div>
                        </div>
                        <div class="ai-settings-section">
                            <h4>${i18n.t('aiProvider')}</h4>
                            <p style="font-size:12px;color:var(--text-muted);">
                                ${i18n.t('aiNotConfigured') ? '' : ''}
                                如果不配置 API，将使用本地模拟响应。支持 OpenAI 兼容、DeepSeek、智谱AI (GLM)、硅基流动 (Qwen/DeepSeek/Llama) 等服务。
                            </p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn-small" id="ai-settings-cancel">${i18n.t('cancel')}</button>
                        <button class="btn-primary" id="ai-settings-save">${i18n.t('save')}</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            const close = () => modal.classList.remove('open');
            document.getElementById('close-ai-settings').addEventListener('click', close);
            document.getElementById('ai-settings-cancel').addEventListener('click', close);

            const providerSelect = document.getElementById('ai-provider');
            const endpointInput = document.getElementById('ai-endpoint');
            const modelSelect = document.getElementById('ai-model-select');
            const modelCustom = document.getElementById('ai-model-custom');
            const tempSlider = document.getElementById('ai-temperature');
            const tempLabel = document.getElementById('ai-temp-value');
            const maxTokensInput = document.getElementById('ai-max-tokens');

            const populateProviders = () => {
                providerSelect.innerHTML = '';
                this.getProviderList().forEach(p => {
                    const opt = document.createElement('option');
                    opt.value = p.id;
                    opt.textContent = p.label;
                    providerSelect.appendChild(opt);
                });
            };

            const populateModels = (providerId, selectModel) => {
                const cfg = this.getProviderConfig(providerId);
                modelSelect.innerHTML = '';
                cfg.models.forEach(m => {
                    const opt = document.createElement('option');
                    opt.value = m.id;
                    opt.textContent = m.label;
                    modelSelect.appendChild(opt);
                });
                const customOpt = document.createElement('option');
                customOpt.value = '__custom__';
                customOpt.textContent = '— Custom —';
                modelSelect.appendChild(customOpt);
                if (selectModel) {
                    const exists = cfg.models.some(m => m.id === selectModel);
                    if (exists) {
                        modelSelect.value = selectModel;
                        modelCustom.style.display = 'none';
                    } else {
                        modelSelect.value = '__custom__';
                        modelCustom.style.display = '';
                        modelCustom.value = selectModel;
                    }
                } else {
                    modelCustom.style.display = 'none';
                }
            };

            providerSelect.addEventListener('change', () => {
                const cfg = this.getProviderConfig(providerSelect.value);
                if (cfg.endpoint) endpointInput.value = cfg.endpoint;
                populateModels(providerSelect.value, this.model);
            });

            modelSelect.addEventListener('change', () => {
                if (modelSelect.value === '__custom__') {
                    modelCustom.style.display = '';
                } else {
                    modelCustom.style.display = 'none';
                }
            });

            tempSlider.addEventListener('input', () => {
                tempLabel.textContent = (tempSlider.value / 100).toFixed(2);
            });

            // 保存
            document.getElementById('ai-settings-save').addEventListener('click', () => {
                this.provider = providerSelect.value;
                this.apiEndpoint = endpointInput.value.trim();
                this.apiKey = document.getElementById('ai-api-key').value.trim();
                this.model = modelSelect.value === '__custom__'
                    ? modelCustom.value.trim()
                    : modelSelect.value;
                this.temperature = parseFloat(tempSlider.value) / 100;
                this.maxTokens = parseInt(maxTokensInput.value, 10) || 1000;
                this.saveSettings();
                close();
            });

            // 缓存引用以在 open 时刷新
            modal._populateProviders = populateProviders;
            modal._populateModels = populateModels;
        }

        // 每次打开都重新填充当前值
        if (modal._populateProviders) {
            modal._populateProviders();
        }
        const providerSelect = document.getElementById('ai-provider');
        const endpointInput = document.getElementById('ai-endpoint');
        const apiKeyInput = document.getElementById('ai-api-key');
        const modelCustom = document.getElementById('ai-model-custom');
        const tempSlider = document.getElementById('ai-temperature');
        const tempLabel = document.getElementById('ai-temp-value');
        const maxTokensInput = document.getElementById('ai-max-tokens');

        providerSelect.value = this.provider;
        endpointInput.value = this.apiEndpoint;
        apiKeyInput.value = this.apiKey;
        tempSlider.value = String(Math.round(this.temperature * 100));
        tempLabel.textContent = this.temperature.toFixed(2);
        maxTokensInput.value = this.maxTokens;

        if (modal._populateModels) {
            modal._populateModels(this.provider, this.model);
            if (!this.providers[this.provider].models.some(m => m.id === this.model)) {
                modelCustom.style.display = '';
                modelCustom.value = this.model;
            }
        }

        modal.classList.add('open');
    }

    refreshWelcome() {
        const container = document.getElementById('ai-chat-messages');
        if (!container) return;
        // 仅在没有对话历史时刷新欢迎消息
        if (this.conversationHistory.length > 0) return;
        container.innerHTML = `
            <div class="ai-message ai-message-welcome">
                <div class="ai-message-content">
                    <p>👋 ${i18n.t('aiWelcomeTitle')}</p>
                    <ul>
                        <li>${i18n.t('aiWelcomeTopology')}</li>
                        <li>${i18n.t('aiWelcomeResult')}</li>
                        <li>${i18n.t('aiWelcomeOptimize')}</li>
                        <li>${i18n.t('aiWelcomeAttack')}</li>
                    </ul>
                    <p>${i18n.t('aiWelcomePrompt')}</p>
                </div>
            </div>
        `;
    }
    
    updateConnectionStatus() {
        const status = document.getElementById('ai-api-status');
        if (status) {
            if (this.apiEndpoint && this.apiKey) {
                const providerLabel = (this.getProviderList().find(p => p.id === this.provider) || {}).label
                    || i18n.t('aiProviderUnknown');
                const modelPart = this.model ? ` · ${this.model}` : '';
                status.textContent = `${providerLabel}${modelPart}`;
                status.title = `${i18n.t('aiConfigured')}\nEndpoint: ${this.apiEndpoint}`;
                status.classList.add('connected');
            } else {
                status.textContent = i18n.t('aiLocalMode') || '本地模式';
                status.title = i18n.t('aiNotConfigured') || 'API未配置';
                status.classList.remove('connected');
            }
        }
    }
    
    // 获取当前上下文用于AI分析
    getContext() {
        return {
            currentTab: window.appState?.currentTab || 'protocol',
            topology: window.topologyEditor?.exportData() || { nodes: [], links: [] },
            simulation: window.appState?.lastSimulation || null
        };
    }
}

// 全局实例
let aiAssistant = null;

// 初始化AI助手
document.addEventListener('DOMContentLoaded', () => {
    aiAssistant = new AIAssistant();
});
