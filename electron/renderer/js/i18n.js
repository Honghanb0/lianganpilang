/**
 * 量安辟浪 - 国际化系统
 * 支持中文和英文
 */

const i18n = {
    currentLang: 'zh',
    
    translations: {
        zh: {
            // 应用信息
            appName: '量安辟浪',
            appTitle: '量安辟浪 - 量子加密通信仿真平台',
            version: '版本',
            
            // 导航标签
            navProtocol: '协议仿真',
            navTopology: '拓扑编辑',
            navAttack: '攻击模拟',
            navVisualization: '可视化',
            
            // 协议仿真面板
            protocolPanelTitle: '量子密钥分发协议仿真',
            protocolType: '协议类型',
            keyLength: '密钥长度',
            noiseProb: '噪声概率',
            attackScenario: '攻击场景',
            runSimulation: '运行仿真',
            
            // 协议名称
            bb84Protocol: 'BB84 协议',
            e91Protocol: 'E91 协议',
            bb92Protocol: 'BB92 协议',
            b92Protocol: 'B92 协议',
            sixStateProtocol: '六态协议',
            
            // 攻击场景
            noAttack: '无攻击',
            pnsAttack: '光子数分离(PNS)攻击',
            mitmAttack: '中间人(MITM)攻击',
            trojanAttack: '特洛伊木马攻击',
            
            // 结果标签
            simulationParams: '仿真参数',
            simulationResults: '仿真结果',
            generatedKey: '生成的密钥',
            protocol: '协议',
            keyLengthLabel: '密钥长度',
            noiseProbability: '噪声概率',
            siftedKeyLength: '筛选后密钥长度',
            finalKeyLength: '最终密钥长度',
            quantumErrorRate: '量子误码率(QBER)',
            securityLevel: '安全等级',
            waitingForSimulation: '等待仿真...',
            
            // 安全等级
            securityHigh: '高安全',
            securityMedium: '中安全',
            securityLow: '不安全',
            
            // 拓扑编辑面板
            topologyPanelTitle: '量子通信拓扑编辑器',
            newTopology: '新建',
            openTopology: '打开',
            saveTopology: '保存',
            exportTopology: '导出',
            runTopology: '运行',
            clearCanvas: '清空',
            
            // 元件类别
            quantumPrep: '量子制备',
            quantumControl: '量子控制',
            quantumMeasure: '量子测量',
            quantumTrans: '量子传输',
            classicDevices: '经典设备',
            
            // 元件名称
            singlePhotonSource: '单光子源',
            entangledSource: '纠缠态源',
            laserSource: '激光源',
            decoySource: '诱饵态源',
            polarizationController: '偏振控制器',
            phaseModulator: '相位调制器',
            attenuator: '衰减器',
            wdm: '波分复用器',
            beamSplitter: '分束器',
            singlePhotonDetector: '单光子探测器',
            polarizationAnalyzer: '偏振分析器',
            bellMeasurement: 'Bell态测量',
            homodyneDetector: '平衡零差探测器',
            fiberChannel: '光纤信道',
            freeSpaceChannel: '自由空间信道',
            quantumMemory: '量子存储器',
            quantumRepeater: '量子中继器',
            trustedRelay: '可信中继',
            aliceSender: 'Alice (发送方)',
            bobReceiver: 'Bob (接收方)',
            eveEavesdropper: 'Eve (窃听者)',
            dataProcessor: '数据处理中心',
            
            // 工具
            selectTool: '选择工具',
            connectTool: '连接工具',
            deleteTool: '删除工具',
            zoomIn: '放大',
            zoomOut: '缩小',
            fitCanvas: '适应画布',
            toggleGrid: '显示/隐藏网格',
            
            // 属性面板
            properties: '属性',
            selectComponent: '请选择一个元件查看属性',
            
            // 攻击模拟面板
            attackPanelTitle: '量子攻击模拟',
            shorAttack: 'Shor算法攻击',
            shorAttackDesc: '分解大整数，威胁RSA加密',
            groverAttack: 'Grover算法攻击',
            groverAttackDesc: '加速对称密钥搜索',
            pnsAttackPanel: 'PNS攻击',
            pnsAttackDesc: '光子数分离攻击',
            mitmAttackPanel: '中间人攻击',
            mitmAttackDesc: '协议层攻击',
            executeAttack: '执行攻击',
            attackResults: '攻击结果',
            selectAttackType: '请选择攻击类型执行仿真',
            
            // 攻击结果标签
            successRate: '成功率',
            estimatedTime: '预计时间',
            keySpace: '密钥空间',
            quantumSpeedup: '量子加速',
            intercepted: '是否拦截',
            detected: '是否被发现',
            keyLeaked: '密钥泄露',
            
            // 可视化面板
            vizPanelTitle: '量子态可视化',
            blochSphere: '布洛赫球',
            probabilityDist: '概率分布',
            quantumCircuit: '量子电路',
            rotateView: '旋转视角',
            resetView: '重置',
            vizDescription: '布洛赫球表示单个量子比特的状态，球面上的每个点对应一个纯量子态。',
            
            // 状态栏
            ready: '就绪',
            simulationComplete: '仿真完成',
            simulationFailed: '仿真失败',
            simTime: '仿真时间',
            
            // 加载
            loadingSimulation: '正在仿真...',
            runningQuantumSimulation: '正在运行量子密钥分发仿真...',
            
            // 设置
            settings: '设置',
            language: '语言',
            theme: '主题',
            darkMode: '暗色模式',
            lightMode: '亮色模式',
            eyeCareMode: '护眼模式',
            chinese: '中文',
            english: 'English',
            japanese: '日本語',
            save: '保存',
            cancel: '取消',
            close: '关闭',
            
            // 拓扑配置弹窗
            topologyConfig: '拓扑配置',
            confirm: '确定',
            
            // 其他
            nodes: '节点',
            links: '链路',
            zoomLevel: '缩放',

            // 2D / 3D 可视化
            '2dVisualization': '2D可视化',
            '3dVisualization': '3D可视化',

            // AI
            aiProvider: '服务商',
            aiApiEndpoint: 'API地址',
            aiApiKey: 'API密钥',
            aiModel: '模型',
            aiTemperature: '温度',
            aiMaxTokens: '最大长度',
            aiConfigured: 'API已配置',
            aiLocalMode: '本地模式',
            aiProviderOpenAI: 'OpenAI 兼容',
            aiProviderDeepSeek: 'DeepSeek',
            aiProviderZhipu: '智谱AI',
            aiProviderSiliconFlow: '硅基流动',
            aiProviderCustom: '自定义',
            aiProviderUnknown: '未配置',
            aiWelcomeTitle: '您好！我是AI分析助手，可以帮助您：',
            aiWelcomeTopology: '分析量子网络拓扑结构',
            aiWelcomeResult: '解读仿真结果',
            aiWelcomeOptimize: '提供安全优化建议',
            aiWelcomeAttack: '解释攻击原理',
            aiWelcomePrompt: '请选择左侧的操作或输入您的问题。',
            aiQuickTopology: '分析拓扑',
            aiQuickResult: '分析结果',
            aiQuickOptimize: '优化建议',
            aiQuickAttack: '攻击解释',
            aiInputPlaceholder: '输入您的问题...',
            aiStop: '停止',
            aiRotate: '旋转',
            aiNotConfigured: 'API未配置',
            aiAssistantTitle: 'AI 分析助手',
            aiSettingsTitle: 'AI助手设置',
            apiConfiguration: 'API配置',
            aiHint: '如果不配置 API，将使用本地模拟响应。支持 OpenAI、DeepSeek、智谱AI、硅基流动及自定义兼容接口。',

            // 拓扑与可视化补充
            componentLibrary: '元件库',
            searchComponents: '搜索元件...',
            importPreset: '导入预设',
            presetBb84: 'BB84 基础',
            presetSatellite: '卫星量子网络',
            presetE91: '纠缠分发 (E91)',
            presetDecoy: '诱饵态协议',
            presetRepeater: '量子中继器',
            presetMultiUser: '多用户网络',
            presetAttack: '攻击场景',
            visualizationInfo: '可视化说明',
            viz3dReady: 'WebGL已就绪',
            viz3dRunning: 'WebGL运行中',
            syncTopology: '同步拓扑',
            start3d: '启动3D',
            start3dVisualization: '启动3D可视化',
            fullscreen: '全屏',
            viz3dTitle: '3D量子网络可视化',
            viz3dDescription: '通过Three.js实现量子网络的3D可视化展示',
            viewControl: '视角控制',
            scenePresets: '场景预设',
            perspectiveView: '透视图',
            topView: '俯视图',
            frontView: '正视图',
            sideView: '侧视图',
            attackScene: '攻击场景',
            customScene: '自定义',
            displayOptions: '显示选项',
            animationParameters: '动画参数',
            speed: '速度',
            keyRate: '密钥速率',
            settingsPreview: '预览',

            // 动态结果
            yes: '是',
            no: '否',
            noValidKey: '无有效密钥',
            attackResultSuffix: '结果',
            attackSucceeded: '攻击成功',
            attackTypeLabel: '攻击类型',
            keySize: '密钥位数',
            note: '说明',
            error: '错误',
            executingAttack: '正在执行攻击...',
            unknownAttackType: '未知攻击类型',

            // 攻击结果字段
            resultLabel: '结果',
            successLabel: '成功',
            successRateLabel: '成功率',
            timeLabel: '预计时间',
            keySpaceLabel: '密钥空间',
            keySizeLabel: '密钥位数',
            keyLeakLabel: '密钥泄露',
            noteLabel: '说明',
            quantumSpeedupLabel: '量子加速',
            interceptedLabel: '是否拦截',
            detectedLabel: '是否被发现',
            classicalTimeLabel: '经典时间',
            quantumTimeLabel: '量子时间',

            settingsSaved: '设置已保存',
            topologySynced: '拓扑已同步到3D视图',
            settingsSavedZh: '设置已保存',
            settingsSavedEn: 'Settings saved',

            // 运行时辅助键（来自 app.js）
            runningTopologySimulation: '正在运行拓扑仿真...',
            addComponentsFirst: '请先在拓扑编辑器中添加元件',
            topologyEmpty: '请先添加元件',
            noResultsToSave: '没有可保存的结果',
            resultsSaved: '结果已保存至',
            saveFailed: '保存失败',
            pythonConnected: 'Python已连接',
            pythonDisconnected: 'Python未连接',
            success: '成功',
            classicalTimeValue: '数年',
            quantumTimeValue: '数小时',
            shorNote: '需要数千个逻辑量子比特',
            queriesLabel: '次查询',
            squareRootSpeedup: '平方根加速'
        },

        en: {
            // 应用信息
            appName: 'Quantum Shield',
            appTitle: 'Quantum Shield - Quantum Encryption Communication Simulation Platform',
            version: 'Version',
            
            // 导航标签
            navProtocol: 'Protocol Simulation',
            navTopology: 'Topology Editor',
            navAttack: 'Attack Simulation',
            navVisualization: 'Visualization',
            
            // 协议仿真面板
            protocolPanelTitle: 'Quantum Key Distribution Protocol Simulation',
            protocolType: 'Protocol Type',
            keyLength: 'Key Length',
            noiseProb: 'Noise Probability',
            attackScenario: 'Attack Scenario',
            runSimulation: 'Run Simulation',
            
            // 协议名称
            bb84Protocol: 'BB84 Protocol',
            e91Protocol: 'E91 Protocol',
            bb92Protocol: 'BB92 Protocol',
            b92Protocol: 'B92 Protocol',
            sixStateProtocol: 'Six-State Protocol',
            
            // 攻击场景
            noAttack: 'No Attack',
            pnsAttack: 'Photon Number Splitting (PNS) Attack',
            mitmAttack: 'Man-in-the-Middle (MITM) Attack',
            trojanAttack: 'Trojan Horse Attack',
            
            // 结果标签
            simulationParams: 'Simulation Parameters',
            simulationResults: 'Simulation Results',
            generatedKey: 'Generated Key',
            protocol: 'Protocol',
            keyLengthLabel: 'Key Length',
            noiseProbability: 'Noise Probability',
            siftedKeyLength: 'Sifted Key Length',
            finalKeyLength: 'Final Key Length',
            quantumErrorRate: 'Quantum Bit Error Rate (QBER)',
            securityLevel: 'Security Level',
            waitingForSimulation: 'Waiting for simulation...',
            
            // 安全等级
            securityHigh: 'High Security',
            securityMedium: 'Medium Security',
            securityLow: 'Insecure',
            
            // 拓扑编辑面板
            topologyPanelTitle: 'Quantum Communication Topology Editor',
            newTopology: 'New',
            openTopology: 'Open',
            saveTopology: 'Save',
            exportTopology: 'Export',
            runTopology: 'Run',
            clearCanvas: 'Clear',
            
            // 元件类别
            quantumPrep: 'Quantum Preparation',
            quantumControl: 'Quantum Control',
            quantumMeasure: 'Quantum Measurement',
            quantumTrans: 'Quantum Transmission',
            classicDevices: 'Classic Devices',
            
            // 元件名称
            singlePhotonSource: 'Single Photon Source',
            entangledSource: 'Entangled State Source',
            laserSource: 'Laser Source',
            decoySource: 'Decoy State Source',
            polarizationController: 'Polarization Controller',
            phaseModulator: 'Phase Modulator',
            attenuator: 'Attenuator',
            wdm: 'WDM Multiplexer',
            beamSplitter: 'Beam Splitter',
            singlePhotonDetector: 'Single Photon Detector',
            polarizationAnalyzer: 'Polarization Analyzer',
            bellMeasurement: 'Bell State Measurement',
            homodyneDetector: 'Homodyne Detector',
            fiberChannel: 'Fiber Channel',
            freeSpaceChannel: 'Free Space Channel',
            quantumMemory: 'Quantum Memory',
            quantumRepeater: 'Quantum Repeater',
            trustedRelay: 'Trusted Relay',
            aliceSender: 'Alice (Sender)',
            bobReceiver: 'Bob (Receiver)',
            eveEavesdropper: 'Eve (Eavesdropper)',
            dataProcessor: 'Data Processing Center',
            
            // 工具
            selectTool: 'Select Tool',
            connectTool: 'Connect Tool',
            deleteTool: 'Delete Tool',
            zoomIn: 'Zoom In',
            zoomOut: 'Zoom Out',
            fitCanvas: 'Fit Canvas',
            toggleGrid: 'Toggle Grid',
            
            // 属性面板
            properties: 'Properties',
            selectComponent: 'Select a component to view properties',
            
            // 攻击模拟面板
            attackPanelTitle: 'Quantum Attack Simulation',
            shorAttack: 'Shor Algorithm Attack',
            shorAttackDesc: 'Integer factorization, threatens RSA encryption',
            groverAttack: 'Grover Algorithm Attack',
            groverAttackDesc: 'Accelerates symmetric key search',
            pnsAttackPanel: 'PNS Attack',
            pnsAttackDesc: 'Photon Number Splitting Attack',
            mitmAttackPanel: 'MITM Attack',
            mitmAttackDesc: 'Protocol-level attack',
            executeAttack: 'Execute Attack',
            attackResults: 'Attack Results',
            selectAttackType: 'Select an attack type to simulate',
            
            // 攻击结果标签
            successRate: 'Success Rate',
            estimatedTime: 'Estimated Time',
            keySpace: 'Key Space',
            quantumSpeedup: 'Quantum Speedup',
            intercepted: 'Intercepted',
            detected: 'Detected',
            keyLeaked: 'Key Leaked',
            
            // 可视化面板
            vizPanelTitle: 'Quantum State Visualization',
            blochSphere: 'Bloch Sphere',
            probabilityDist: 'Probability Distribution',
            quantumCircuit: 'Quantum Circuit',
            rotateView: 'Rotate View',
            resetView: 'Reset',
            vizDescription: 'The Bloch sphere represents the state of a single qubit, with each point on the sphere corresponding to a pure quantum state.',
            
            // 状态栏
            ready: 'Ready',
            simulationComplete: 'Simulation Complete',
            simulationFailed: 'Simulation Failed',
            simTime: 'Simulation Time',
            
            // 加载
            loadingSimulation: 'Simulating...',
            runningQuantumSimulation: 'Running quantum key distribution simulation...',
            
            // 设置
            settings: 'Settings',
            language: 'Language',
            theme: 'Theme',
            darkMode: 'Dark Mode',
            lightMode: 'Light Mode',
            eyeCareMode: 'Eye-care Mode',
            chinese: '中文',
            english: 'English',
            japanese: '日本語',
            save: 'Save',
            cancel: 'Cancel',
            close: 'Close',
            
            // 拓扑配置弹窗
            topologyConfig: 'Topology Configuration',
            confirm: 'Confirm',
            
            // 其他
            nodes: 'Nodes',
            links: 'Links',
            zoomLevel: 'Zoom',

            // 2D / 3D visualization
            '2dVisualization': '2D Visualization',
            '3dVisualization': '3D Visualization',

            // AI
            aiProvider: 'Provider',
            aiApiEndpoint: 'API Endpoint',
            aiApiKey: 'API Key',
            aiModel: 'Model',
            aiTemperature: 'Temperature',
            aiMaxTokens: 'Max Tokens',
            aiConfigured: 'API configured',
            aiLocalMode: 'Local mode',
            aiProviderOpenAI: 'OpenAI Compatible',
            aiProviderDeepSeek: 'DeepSeek',
            aiProviderZhipu: 'ZhipuAI',
            aiProviderSiliconFlow: 'SiliconFlow',
            aiProviderCustom: 'Custom',
            aiProviderUnknown: 'Not configured',
            aiWelcomeTitle: 'Hello! I am the AI analysis assistant. I can help you with:',
            aiWelcomeTopology: 'Analyzing quantum network topology',
            aiWelcomeResult: 'Interpreting simulation results',
            aiWelcomeOptimize: 'Providing security optimization advice',
            aiWelcomeAttack: 'Explaining attack principles',
            aiWelcomePrompt: 'Please select an action on the left or type your question.',
            aiQuickTopology: 'Topology',
            aiQuickResult: 'Result',
            aiQuickOptimize: 'Optimize',
            aiQuickAttack: 'Attacks',
            aiInputPlaceholder: 'Type your question...',
            aiStop: 'Stop',
            aiRotate: 'Rotate',
            aiNotConfigured: 'API not configured',
            aiAssistantTitle: 'AI Analysis Assistant',
            aiSettingsTitle: 'AI Assistant Settings',
            apiConfiguration: 'API Configuration',
            aiHint: 'Without an API configuration, local simulated responses are used. OpenAI, DeepSeek, ZhipuAI, SiliconFlow, and custom compatible endpoints are supported.',

            // Topology and visualization additions
            componentLibrary: 'Component Library',
            searchComponents: 'Search components...',
            importPreset: 'Import Preset',
            presetBb84: 'BB84 Basic',
            presetSatellite: 'Satellite Quantum Network',
            presetE91: 'Entanglement Distribution (E91)',
            presetDecoy: 'Decoy-State Protocol',
            presetRepeater: 'Quantum Repeater',
            presetMultiUser: 'Multi-user Network',
            presetAttack: 'Attack Scenario',
            visualizationInfo: 'Visualization Guide',
            viz3dReady: 'WebGL Ready',
            viz3dRunning: 'WebGL Running',
            syncTopology: 'Sync Topology',
            start3d: 'Start 3D',
            start3dVisualization: 'Start 3D Visualization',
            fullscreen: 'Fullscreen',
            viz3dTitle: '3D Quantum Network Visualization',
            viz3dDescription: 'Three.js-powered 3D visualization of the quantum network',
            viewControl: 'View Control',
            scenePresets: 'Scene Presets',
            perspectiveView: 'Perspective',
            topView: 'Top',
            frontView: 'Front',
            sideView: 'Side',
            attackScene: 'Attack Scenario',
            customScene: 'Custom',
            displayOptions: 'Display Options',
            animationParameters: 'Animation Parameters',
            speed: 'Speed',
            keyRate: 'Key Rate',
            settingsPreview: 'Preview',

            // Dynamic results
            yes: 'Yes',
            no: 'No',
            noValidKey: 'No valid key',
            attackResultSuffix: 'Results',
            attackSucceeded: 'Attack Succeeded',
            attackTypeLabel: 'Attack Type',
            keySize: 'Key Size',
            note: 'Note',
            error: 'Error',
            executingAttack: 'Executing attack...',
            unknownAttackType: 'Unknown attack type',

            // Attack result fields
            resultLabel: 'Result',
            successLabel: 'Success',
            successRateLabel: 'Success Rate',
            timeLabel: 'Estimated Time',
            keySpaceLabel: 'Key Space',
            keySizeLabel: 'Key Size',
            keyLeakLabel: 'Key Leaked',
            noteLabel: 'Note',
            quantumSpeedupLabel: 'Quantum Speedup',
            interceptedLabel: 'Intercepted',
            detectedLabel: 'Detected',
            classicalTimeLabel: 'Classical Time',
            quantumTimeLabel: 'Quantum Time',

            settingsSaved: 'Settings saved',
            topologySynced: 'Topology synced to the 3D view',
            settingsSavedZh: '设置已保存',
            settingsSavedEn: 'Settings saved',

            // Runtime helper keys (from app.js)
            runningTopologySimulation: 'Running topology simulation...',
            addComponentsFirst: 'Add components first in the topology editor',
            topologyEmpty: 'Topology is empty',
            noResultsToSave: 'No results to save',
            resultsSaved: 'Results saved to',
            saveFailed: 'Save failed',
            pythonConnected: 'Python connected',
            pythonDisconnected: 'Python disconnected',
            success: 'Success',
            classicalTimeValue: 'Years',
            quantumTimeValue: 'Hours',
            shorNote: 'Requires thousands of logical qubits',
            queriesLabel: 'queries',
            squareRootSpeedup: 'Quadratic speedup'
        }
    },
    
    // 获取翻译
    t(key) {
        if (this.translations[this.currentLang] && Object.prototype.hasOwnProperty.call(this.translations[this.currentLang], key)) {
            return this.translations[this.currentLang][key];
        }
        if (Object.prototype.hasOwnProperty.call(this.translations.en, key)) {
            return this.translations.en[key];
        }
        return key;
    },
    
    // 设置语言
    setLang(lang) {
        if (this.translations[lang]) {
            const previous = this.currentLang;
            this.currentLang = lang;
            this.saveSettings();
            this.updateUI();
            if (previous !== lang) {
                try {
                    window.dispatchEvent(new CustomEvent('language-changed', {
                        detail: { from: previous, to: lang }
                    }));
                } catch (e) {
                    // 忽略事件总线错误
                }
            }
            return true;
        }
        return false;
    },
    
    // 获取当前语言
    getLang() {
        return this.currentLang;
    },
    
    // 保存设置到 localStorage
    saveSettings() {
        localStorage.setItem('i18n_settings', JSON.stringify({
            lang: this.currentLang
        }));
    },
    
    // 从 localStorage 加载设置
    loadSettings() {
        try {
            const saved = localStorage.getItem('i18n_settings');
            if (saved) {
                const settings = JSON.parse(saved);
                if (settings.lang && this.translations[settings.lang]) {
                    this.currentLang = settings.lang;
                }
            }
        } catch (e) {
            console.log('Failed to load i18n settings:', e);
        }
    },
    
    // 更新所有 UI 文本
    updateUI() {
        // 更新文档标题和语言
        document.title = this.t('appTitle');
        document.documentElement.lang = this.currentLang === 'zh' ? 'zh-CN' : this.currentLang === 'ja' ? 'ja' : 'en';
        
        // 更新 logo
        const logoText = document.querySelector('.logo-text');
        if (logoText) logoText.textContent = this.t('appName');
        
        // 更新版本显示
        const versionEl = document.getElementById('version');
        if (versionEl) versionEl.textContent = 'v' + (window.appInfo?.version || '2.3.0');
        
        // 更新导航标签
        this.updateNavTabs();
        
        // 更新协议仿真面板
        this.updateProtocolPanel();
        
        // 更新拓扑编辑面板
        this.updateTopologyPanel();
        
        // 更新攻击模拟面板
        this.updateAttackPanel();
        
        // 更新可视化面板
        this.updateVisualizationPanel();
        
        // 更新状态栏
        this.updateStatusBar();
        
        // 更新设置弹窗
        this.updateSettingsModal();
        
        // 更新弹窗文本
        this.updateModals();
    },
    
    updateNavTabs() {
        const tabMap = {
            'navProtocol': '.nav-tab[data-tab="protocol"]',
            'navTopology': '.nav-tab[data-tab="topology"]',
            'navAttack': '.nav-tab[data-tab="attack"]',
            'navVisualization': '.nav-tab[data-tab="visualization"]'
        };
        
        for (const [key, selector] of Object.entries(tabMap)) {
            const el = document.querySelector(selector);
            if (el) el.textContent = this.t(key);
        }
    },
    
    updateProtocolPanel() {
        // 面板标题
        const panelTitle = document.querySelector('#panel-protocol .panel-header h2');
        if (panelTitle) panelTitle.textContent = this.t('protocolPanelTitle');
        
        // 控制面板标签
        const labels = {
            'protocol-select': 'protocolType',
            'key-length': 'keyLength',
            'noise-prob': 'noiseProb',
            'attack-scenario': 'attackScenario'
        };
        
        for (const [id, key] of Object.entries(labels)) {
            const el = document.getElementById(id)?.previousElementSibling;
            if (el) el.textContent = this.t(key);
        }
        
        // 协议选项
        const protocolSelect = document.getElementById('protocol-select');
        if (protocolSelect) {
            const options = protocolSelect.options;
            const protocolKeys = ['bb84Protocol', 'e91Protocol', 'bb92Protocol', 'b92Protocol', 'sixStateProtocol'];
            Array.from(options).forEach((option, index) => {
                if (protocolKeys[index]) option.text = this.t(protocolKeys[index]);
            });
        }
        
        // 攻击场景选项
        const attackScenario = document.getElementById('attack-scenario');
        if (attackScenario) {
            const options = attackScenario.options;
            const attackKeys = ['noAttack', 'pnsAttack', 'mitmAttack', 'trojanAttack'];
            Array.from(options).forEach((option, index) => {
                if (attackKeys[index]) option.text = this.t(attackKeys[index]);
            });
        }
        
        // 运行按钮
        const runBtn = document.getElementById('run-simulation');
        if (runBtn) runBtn.innerHTML = `<span class="btn-icon">▶</span> ${this.t('runSimulation')}`;
        
        // 结果卡片标题
        const resultCards = document.querySelectorAll('#panel-protocol .result-card h3');
        if (resultCards[0]) resultCards[0].textContent = this.t('simulationParams');
        if (resultCards[1]) resultCards[1].textContent = this.t('simulationResults');
        if (resultCards[2]) resultCards[2].textContent = this.t('generatedKey');
        
        // 结果标签（按固定结构更新，避免语言切换后无法再匹配原文本）
        const statLabels = document.querySelectorAll('#panel-protocol .stat-label');
        const statKeys = ['siftedKeyLength', 'finalKeyLength', 'quantumErrorRate', 'securityLevel'];
        statLabels.forEach((label, index) => {
            if (statKeys[index]) label.textContent = this.t(statKeys[index]);
        });

        // 参数标签
        const paramLabels = document.querySelectorAll('#params-result .param-label');
        const paramKeys = ['protocol', 'keyLengthLabel', 'noiseProbability'];
        paramLabels.forEach((label, index) => {
            if (paramKeys[index]) label.textContent = `${this.t(paramKeys[index])}:`;
        });

        // 等待文本
        const finalKey = document.getElementById('final-key');
        const waitingTexts = Object.values(this.translations).map(translations => translations.waitingForSimulation);
        if (finalKey && (waitingTexts.includes(finalKey.textContent) || finalKey.textContent === '等待仿真...')) {
            finalKey.textContent = this.t('waitingForSimulation');
        }
    },
    
    updateTopologyPanel() {
        // 面板标题
        const panelTitle = document.querySelector('#panel-topology .panel-header h2');
        if (panelTitle) panelTitle.textContent = this.t('topologyPanelTitle');
        
        // 按钮
        const btnMap = {
            'topology-new': 'newTopology',
            'topology-open': 'openTopology',
            'topology-save': 'saveTopology',
            'topology-export': 'exportTopology',
            'topology-run': 'runTopology',
            'clear-topology': 'clearCanvas'
        };
        
        for (const [id, key] of Object.entries(btnMap)) {
            const btn = document.getElementById(id);
            if (btn) {
                const icon = btn.querySelector('.btn-icon');
                btn.innerHTML = `${icon?.outerHTML || ''} ${this.t(key)}`;
            }
        }
        
        // 元件类别
        const categories = document.querySelectorAll('.component-category');
        categories.forEach(cat => {
            const category = cat.dataset.category;
            const header = cat.querySelector('.category-header span:nth-child(2)');
            if (header) {
                const categoryMap = {
                    'prep': 'quantumPrep',
                    'control': 'quantumControl',
                    'measure': 'quantumMeasure',
                    'trans': 'quantumTrans',
                    'classic': 'classicDevices'
                };
                if (categoryMap[category]) {
                    header.textContent = this.t(categoryMap[category]);
                }
            }
        });
        
        // 元件名称（按 data-type 更新，语言切换不依赖当前文本）
        const componentMap = {
            'single-photon-source': 'singlePhotonSource',
            'entangled-source': 'entangledSource',
            'laser-source': 'laserSource',
            'decoy-source': 'decoySource',
            'polarization-controller': 'polarizationController',
            'phase-modulator': 'phaseModulator',
            'attenuator': 'attenuator',
            'wdm': 'wdm',
            'beam-splitter': 'beamSplitter',
            'single-photon-detector': 'singlePhotonDetector',
            'polarization-analyzer': 'polarizationAnalyzer',
            'bell-measurement': 'bellMeasurement',
            'homodyne-detector': 'homodyneDetector',
            'fiber-channel': 'fiberChannel',
            'free-space-channel': 'freeSpaceChannel',
            'quantum-memory': 'quantumMemory',
            'quantum-repeater': 'quantumRepeater',
            'trusted-relay': 'trustedRelay',
            'alice': 'aliceSender',
            'bob': 'bobReceiver',
            'eve': 'eveEavesdropper',
            'data-processor': 'dataProcessor'
        };

        document.querySelectorAll('.component-item').forEach(item => {
            const name = item.querySelector('span');
            const key = componentMap[item.dataset.type];
            if (name && key) name.textContent = this.t(key);
        });
        
        // 属性面板
        const propHeader = document.querySelector('#property-panel .property-header span');
        if (propHeader) propHeader.textContent = this.t('properties');
        
        const noSelection = document.querySelector('#property-content .no-selection p');
        if (noSelection) noSelection.textContent = this.t('selectComponent');
        
        // 画布信息
        const nodeCount = document.getElementById('node-count-display');
        const linkCount = document.getElementById('link-count-display');
        if (nodeCount) {
            const count = nodeCount.textContent.match(/\d+/)?.[0] || '0';
            nodeCount.textContent = `${this.t('nodes')}: ${count}`;
        }
        if (linkCount) {
            const count = linkCount.textContent.match(/\d+/)?.[0] || '0';
            linkCount.textContent = `${this.t('links')}: ${count}`;
        }

        // 元件库、搜索和预设
        const paletteTitle = document.querySelector('.palette-header span');
        const search = document.getElementById('component-search');
        const preset = document.getElementById('topology-preset-select');
        if (paletteTitle) paletteTitle.textContent = this.t('componentLibrary');
        if (search) search.placeholder = this.t('searchComponents');
        if (preset) {
            const keys = ['importPreset', 'presetBb84', 'presetSatellite', 'presetE91', 'presetDecoy', 'presetRepeater', 'presetMultiUser', 'presetAttack'];
            Array.from(preset.options).forEach((option, index) => {
                if (keys[index]) option.textContent = this.t(keys[index]);
            });
        }

        // 工具提示
        const toolTitles = {
            'tool-select': 'selectTool',
            'tool-connect': 'connectTool',
            'tool-delete': 'deleteTool',
            'tool-zoom-in': 'zoomIn',
            'tool-zoom-out': 'zoomOut',
            'tool-fit': 'fitCanvas',
            'tool-grid': 'toggleGrid'
        };
        Object.entries(toolTitles).forEach(([id, key]) => {
            const tool = document.getElementById(id);
            if (tool) tool.title = this.t(key);
        });
    },
    
    updateAttackPanel() {
        // 面板标题
        const panelTitle = document.querySelector('#panel-attack .panel-header h2');
        if (panelTitle) panelTitle.textContent = this.t('attackPanelTitle');
        
        // 攻击卡片
        const attacks = {
            'shor': { title: 'shorAttack', desc: 'shorAttackDesc' },
            'grover': { title: 'groverAttack', desc: 'groverAttackDesc' },
            'pns': { title: 'pnsAttackPanel', desc: 'pnsAttackDesc' },
            'mitm': { title: 'mitmAttackPanel', desc: 'mitmAttackDesc' }
        };
        
        document.querySelectorAll('.attack-card').forEach(card => {
            const attackType = card.dataset.attack;
            if (attacks[attackType]) {
                const title = card.querySelector('h3');
                const desc = card.querySelector('p');
                const btn = card.querySelector('.btn-attack');
                if (title) title.textContent = this.t(attacks[attackType].title);
                if (desc) desc.textContent = this.t(attacks[attackType].desc);
                if (btn) btn.textContent = this.t('executeAttack');
            }
        });
        
        // 结果区域
        const resultsTitle = document.querySelector('#attack-results h3');
        if (resultsTitle) resultsTitle.textContent = this.t('attackResults');
        
        const placeholder = document.querySelector('#attack-results .result-placeholder');
        if (placeholder) placeholder.textContent = this.t('selectAttackType');
    },
    
    updateVisualizationPanel() {
        // 面板标题
        const panelTitle = document.querySelector('#panel-visualization .panel-header h2');
        if (panelTitle) panelTitle.textContent = this.t('vizPanelTitle');
        
        // 2D/3D可视化标签
        const vizTabs = document.querySelectorAll('.viz-tab');
        if (vizTabs[0]) vizTabs[0].textContent = this.t('2dVisualization');
        if (vizTabs[1]) vizTabs[1].textContent = this.t('3dVisualization');

        // 2D子标签
        const viz2dTabs = document.querySelectorAll('.viz-2d-tab');
        if (viz2dTabs[0]) viz2dTabs[0].textContent = this.t('blochSphere');
        if (viz2dTabs[1]) viz2dTabs[1].textContent = this.t('probabilityDist');
        if (viz2dTabs[2]) viz2dTabs[2].textContent = this.t('quantumCircuit');
        
        // 按钮
        const rotateBtn = document.getElementById('rotate-view');
        const resetBtn = document.getElementById('reset-view');
        if (rotateBtn) rotateBtn.textContent = this.t('rotateView');
        if (resetBtn) resetBtn.textContent = this.t('resetView');
        
        // 说明
        const vizDesc = document.getElementById('viz-description');
        if (vizDesc) vizDesc.textContent = this.t('vizDescription');
    },
    
    updateStatusBar() {
        const statusText = document.getElementById('status-text');
        if (statusText && statusText.textContent !== this.t('simulationComplete') && 
            !statusText.textContent.includes('仿真失败')) {
            statusText.textContent = this.t('ready');
        }
        
        const simTime = document.getElementById('sim-time');
        if (simTime) {
            const text = simTime.textContent;
            if (text.includes('仿真时间')) {
                simTime.textContent = `${this.t('simTime')}: ${text.split(':')[1]?.trim() || '-'}`.replace('仿真时间', this.t('simTime') + ':');
            }
        }
    },
    
    updateSettingsModal() {
        const modalTitle = document.querySelector('#settings-modal .modal-header h3');
        if (modalTitle) modalTitle.textContent = this.t('settings');

        // 语言标签
        const langLabel = document.querySelector('#settings-modal label[for="lang-select"]');
        if (langLabel) langLabel.textContent = this.t('language');

        // 主题标签
        const themeLabel = document.querySelector('#settings-modal label[for="theme-select"]');
        if (themeLabel) themeLabel.textContent = this.t('theme');

        // 按钮
        const cancelBtn = document.getElementById('settings-cancel');
        const saveBtn = document.getElementById('settings-save');
        if (cancelBtn) cancelBtn.textContent = this.t('cancel');
        if (saveBtn) saveBtn.textContent = this.t('save');

        // 主题选项
        const darkOpt = document.getElementById('theme-dark-option');
        const lightOpt = document.getElementById('theme-light-option');
        const eyeOpt = document.getElementById('theme-eye-care-option');
        if (darkOpt) darkOpt.textContent = this.t('darkMode');
        if (lightOpt) lightOpt.textContent = this.t('lightMode');
        if (eyeOpt) eyeOpt.textContent = this.t('eyeCareMode');
    },
    
    updateModals() {
        // 拓扑配置弹窗
        const modalTitle = document.getElementById('modal-title');
        if (modalTitle) modalTitle.textContent = this.t('topologyConfig');
        
        const modalCancel = document.getElementById('modal-cancel');
        const modalConfirm = document.getElementById('modal-confirm');
        if (modalCancel) modalCancel.textContent = this.t('cancel');
        if (modalConfirm) modalConfirm.textContent = this.t('confirm');
        
        // 加载文本
        const loadingText = document.getElementById('loading-text');
        if (loadingText) loadingText.textContent = this.t('loadingSimulation');
    }
};

// 日本語訳 — i18n.translations.en を雛形に全キーを上書きし、appName は中国語を維持します。
i18n.translations.ja = Object.assign({}, i18n.translations.en, {
    appName: '量安辟浪',
    appTitle: '量安辟浪 - 量子暗号通信シミュレーター',
    version: 'バージョン',

    // ナビゲーション
    navProtocol: 'プロトコル',
    navTopology: 'トポロジー',
    navAttack: '攻撃シミュレーション',
    navVisualization: '可視化',

    // プロトコル
    protocolPanelTitle: '量子鍵配送プロトコルシミュレーション',
    protocolType: 'プロトコル種別',
    keyLength: '鍵長',
    noiseProb: 'ノイズ確率',
    attackScenario: '攻撃シナリオ',
    runSimulation: 'シミュレーション実行',

    bb84Protocol: 'BB84 プロトコル',
    e91Protocol: 'E91 プロトコル',
    bb92Protocol: 'BB92 プロトコル',
    b92Protocol: 'B92 プロトコル',
    sixStateProtocol: '六状態プロトコル',

    noAttack: '攻撃なし',
    pnsAttack: '光子数分離 (PNS) 攻撃',
    mitmAttack: '中間者 (MITM) 攻撃',
    trojanAttack: 'トロイの木馬攻撃',

    simulationParams: 'シミュレーションパラメータ',
    simulationResults: 'シミュレーション結果',
    generatedKey: '生成された鍵',
    protocol: 'プロトコル',
    keyLengthLabel: '鍵長',
    noiseProbability: 'ノイズ確率',
    siftedKeyLength: 'ふるい分け後の鍵長',
    finalKeyLength: '最終鍵長',
    quantumErrorRate: '量子誤り率 (QBER)',
    securityLevel: 'セキュリティレベル',
    waitingForSimulation: 'シミュレーション待機中...',

    securityHigh: '高セキュリティ',
    securityMedium: '中セキュリティ',
    securityLow: '不安全',

    // トポロジー
    topologyPanelTitle: '量子通信トポロジーエディター',
    newTopology: '新規',
    openTopology: '開く',
    saveTopology: '保存',
    exportTopology: 'エクスポート',
    runTopology: '実行',
    clearCanvas: 'クリア',

    quantumPrep: '量子生成',
    quantumControl: '量子制御',
    quantumMeasure: '量子測定',
    quantumTrans: '量子伝送',
    classicDevices: '古典デバイス',

    singlePhotonSource: '単一光子源',
    entangledSource: 'もつれ光源',
    laserSource: 'レーザー源',
    decoySource: 'デコイ状態源',
    polarizationController: '偏光制御器',
    phaseModulator: '位相変調器',
    attenuator: '減衰器',
    wdm: '波長分割多重',
    beamSplitter: 'ビームスプリッター',
    singlePhotonDetector: '単一光子検出器',
    polarizationAnalyzer: '偏光分析器',
    bellMeasurement: 'ベル状態測定',
    homodyneDetector: 'ホモダイン検出器',
    fiberChannel: '光ファイバー回線',
    freeSpaceChannel: '自由空間回線',
    quantumMemory: '量子メモリ',
    quantumRepeater: '量子中継器',
    trustedRelay: '信頼中継',
    aliceSender: 'Alice (送信者)',
    bobReceiver: 'Bob (受信者)',
    eveEavesdropper: 'Eve (盗聴者)',
    dataProcessor: 'データ処理センター',

    selectTool: '選択ツール',
    connectTool: '接続ツール',
    deleteTool: '削除ツール',
    zoomIn: '拡大',
    zoomOut: '縮小',
    fitCanvas: 'キャンバスに合わせる',
    toggleGrid: 'グリッド表示切替',

    properties: 'プロパティ',
    selectComponent: 'コンポーネントを選択してプロパティを表示',

    // 攻撃
    attackPanelTitle: '量子攻撃シミュレーション',
    shorAttack: 'ショアアルゴリズム攻撃',
    shorAttackDesc: '大きな整数を因数分解しRSA暗号を脅かす',
    groverAttack: 'グローバーアルゴリズム攻撃',
    groverAttackDesc: '対称鍵探索を加速する',
    pnsAttackPanel: 'PNS攻撃',
    pnsAttackDesc: '光子数分離攻撃',
    mitmAttackPanel: 'MITM攻撃',
    mitmAttackDesc: 'プロトコル層への攻撃',
    executeAttack: '攻撃を実行',
    attackResults: '攻撃結果',
    selectAttackType: '実行する攻撃種別を選択してください',

    successRate: '成功率',
    estimatedTime: '予想時間',
    keySpace: '鍵空間',
    quantumSpeedup: '量子加速',
    intercepted: '傍受されたか',
    detected: '検出されたか',
    keyLeaked: '鍵漏洩',

    // 可視化
    vizPanelTitle: '量子状態可視化',
    blochSphere: 'ブロッホ球',
    probabilityDist: '確率分布',
    quantumCircuit: '量子回路',
    rotateView: '視点回転',
    resetView: 'リセット',
    vizDescription: 'ブロッホ球は単一量子ビットの状態を表現し、球面上の各点が純粋な量子状態に対応します。',
    '2dVisualization': '2D可視化',
    '3dVisualization': '3D可視化',

    // ステータス
    ready: '準備完了',
    simulationComplete: 'シミュレーション完了',
    simulationFailed: 'シミュレーション失敗',
    simTime: 'シミュレーション時間',

    loadingSimulation: 'シミュレーション中...',
    runningQuantumSimulation: '量子鍵配送シミュレーションを実行中...',

    // 設定
    settings: '設定',
    language: '言語',
    theme: 'テーマ',
    darkMode: 'ダーク',
    lightMode: 'ライト',
    eyeCareMode: '目に優しい',
    chinese: '中文',
    english: 'English',
    japanese: '日本語',
    save: '保存',
    cancel: 'キャンセル',
    close: '閉じる',

    topologyConfig: 'トポロジー設定',
    confirm: '確定',

    nodes: 'ノード',
    links: 'リンク',
    zoomLevel: 'ズーム',

    // AI
    aiProvider: 'プロバイダー',
    aiApiEndpoint: 'API エンドポイント',
    aiApiKey: 'API キー',
    aiModel: 'モデル',
    aiTemperature: '温度',
    aiMaxTokens: '最大トークン数',
    aiConfigured: 'API設定済み',
    aiLocalMode: 'ローカルモード',
    aiProviderOpenAI: 'OpenAI 互換',
    aiProviderDeepSeek: 'DeepSeek',
    aiProviderZhipu: '智谱AI',
    aiProviderSiliconFlow: 'シリコンフロー',
    aiProviderCustom: 'カスタム',
    aiProviderUnknown: '未設定',
    aiWelcomeTitle: 'こんにちは！私はAI分析アシスタントです。次のお手伝いができます：',
    aiWelcomeTopology: '量子ネットワークトポロジーの分析',
    aiWelcomeResult: 'シミュレーション結果の解説',
    aiWelcomeOptimize: 'セキュリティ最適化の提案',
    aiWelcomeAttack: '攻撃原理の解説',
    aiWelcomePrompt: '左側の操作を選択するか、質問を入力してください。',
    aiQuickTopology: 'トポロジー分析',
    aiQuickResult: '結果分析',
    aiQuickOptimize: '最適化提案',
    aiQuickAttack: '攻撃解説',
    aiInputPlaceholder: '質問を入力...',
    aiStop: '停止',
    aiRotate: '回転',
    aiNotConfigured: 'API未設定',
    aiAssistantTitle: 'AI 分析アシスタント',
    aiSettingsTitle: 'AIアシスタント設定',
    apiConfiguration: 'API設定',
    aiHint: 'APIを設定しない場合は、ローカルの模擬応答を使用します。OpenAI、DeepSeek、智谱AI、シリコンフロー、およびカスタム互換エンドポイントに対応しています。',

    // トポロジーと可視化の追加項目
    componentLibrary: 'コンポーネントライブラリ',
    searchComponents: 'コンポーネントを検索...',
    importPreset: 'プリセットをインポート',
    presetBb84: 'BB84 基本',
    presetSatellite: '衛星量子ネットワーク',
    presetE91: 'もつれ配送 (E91)',
    presetDecoy: 'デコイ状態プロトコル',
    presetRepeater: '量子中継器',
    presetMultiUser: 'マルチユーザーネットワーク',
    presetAttack: '攻撃シナリオ',
    visualizationInfo: '可視化ガイド',
    viz3dReady: 'WebGL準備完了',
    viz3dRunning: 'WebGL実行中',
    syncTopology: 'トポロジー同期',
    start3d: '3Dを開始',
    start3dVisualization: '3D可視化を開始',
    fullscreen: '全画面',
    viz3dTitle: '3D量子ネットワーク可視化',
    viz3dDescription: 'Three.jsによる量子ネットワークの3D可視化',
    viewControl: '視点制御',
    scenePresets: 'シーンプリセット',
    perspectiveView: '透視図',
    topView: '上面図',
    frontView: '正面図',
    sideView: '側面図',
    attackScene: '攻撃シナリオ',
    customScene: 'カスタム',
    displayOptions: '表示オプション',
    animationParameters: 'アニメーション設定',
    speed: '速度',
    keyRate: '鍵レート',
    settingsPreview: 'プレビュー',

            // 動的な結果
            yes: 'はい',
            no: 'いいえ',
            noValidKey: '有効な鍵がありません',
            attackResultSuffix: '結果',
            attackSucceeded: '攻撃成功',
            attackTypeLabel: '攻撃種別',
            keySize: '鍵サイズ',
            note: '注記',
            error: 'エラー',
            executingAttack: '攻撃を実行中...',
            unknownAttackType: '未知の攻撃種別',

            // 攻撃結果のフィールド
            resultLabel: '結果',
            successLabel: '成功',
            successRateLabel: '成功率',
            timeLabel: '推定時間',
            keySpaceLabel: '鍵空間',
            keySizeLabel: '鍵サイズ',
            keyLeakLabel: '鍵漏洩',
            noteLabel: '注記',
            quantumSpeedupLabel: '量子加速',
            interceptedLabel: '傍受',
            detectedLabel: '検出',
            classicalTimeLabel: '古典時間',
            quantumTimeLabel: '量子時間',

            settingsSaved: '設定を保存しました',
            topologySynced: 'トポロジーを3Dビューに同期しました',
            settingsSavedZh: '设置已保存',
            settingsSavedEn: '設定を保存しました',

            // ランタイム補助キー (app.js から)
            runningTopologySimulation: 'トポロジーシミュレーションを実行中...',
            addComponentsFirst: '先にトポロジーエディターでコンポーネントを追加してください',
            topologyEmpty: 'トポロジーが空です',
            noResultsToSave: '保存する結果がありません',
            resultsSaved: '結果を保存しました',
            saveFailed: '保存に失敗しました',
            pythonConnected: 'Pythonに接続済み',
            pythonDisconnected: 'Python未接続',
            success: '成功',
            classicalTimeValue: '数年',
            quantumTimeValue: '数時間',
            shorNote: '数千個の論理量子ビットが必要です',
            queriesLabel: '回クエリ',
            squareRootSpeedup: '平方根加速'
        });

// 初始化时加载保存的设置
i18n.loadSettings();
