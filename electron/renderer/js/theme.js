/**
 * 量安辟浪 - 主题系统
 * 支持亮色模式和暗色模式
 */

const themeManager = {
    currentTheme: 'dark',
    
    // 主题配置
    themes: {
        dark: {
            // 主色调
            primaryColor: '#667eea',
            primaryDark: '#5a67d8',
            secondaryColor: '#764ba2',
            
            // 背景色
            bgDark: '#1a1a2e',
            bgDarker: '#16213e',
            bgCard: '#0f3460',
            bgCardHover: '#1a4a7a',
            
            // 文字色
            textPrimary: '#ffffff',
            textSecondary: 'rgba(255, 255, 255, 0.7)',
            textMuted: 'rgba(255, 255, 255, 0.5)',
            
            // 边框色
            borderColor: 'rgba(255, 255, 255, 0.1)',
            
            // 状态色
            successColor: '#48bb78',
            warningColor: '#f6ad55',
            errorColor: '#fc8181',
            infoColor: '#63b3ed',
            
            // 组件色
            inputBg: 'rgba(0, 0, 0, 0.3)',
            headerBg: 'rgba(0, 0, 0, 0.3)',
            footerBg: 'rgba(0, 0, 0, 0.3)',
            
            // 拓扑编辑器
            canvasBg: 'rgba(0, 0, 0, 0.2)',
            gridColor: '#2a2a4a',
            
            // 按钮
            btnSmallBg: 'rgba(255, 255, 255, 0.1)',
            btnSmallHover: 'rgba(255, 255, 255, 0.2)',
            
            // 表格
            tableHeaderBg: 'rgba(255, 255, 255, 0.05)',
            tableRowBg: 'transparent',
            tableRowAltBg: 'rgba(255, 255, 255, 0.02)',
            tableHoverBg: 'rgba(255, 255, 255, 0.05)',
            
            // 滚动条
            scrollbarBg: '#1a1a2e',
            scrollbarThumb: '#3a3a5e',
            scrollbarThumbHover: '#4a4a6e'
        },
        
        light: {
            // 主色调
            primaryColor: '#5a67d8',
            primaryDark: '#4a56c6',
            secondaryColor: '#6c5ce7',
            
            // 背景色
            bgDark: '#f7fafc',
            bgDarker: '#edf2f7',
            bgCard: '#ffffff',
            bgCardHover: '#f0f4f8',
            
            // 文字色
            textPrimary: '#1a202c',
            textSecondary: 'rgba(26, 32, 44, 0.7)',
            textMuted: 'rgba(26, 32, 44, 0.5)',
            
            // 边框色
            borderColor: 'rgba(0, 0, 0, 0.1)',
            
            // 状态色
            successColor: '#38a169',
            warningColor: '#dd6b20',
            errorColor: '#e53e3e',
            infoColor: '#3182ce',
            
            // 组件色
            inputBg: 'rgba(0, 0, 0, 0.05)',
            headerBg: 'rgba(255, 255, 255, 0.9)',
            footerBg: 'rgba(255, 255, 255, 0.9)',
            
            // 拓扑编辑器
            canvasBg: 'rgba(0, 0, 0, 0.03)',
            gridColor: '#e2e8f0',
            
            // 按钮
            btnSmallBg: 'rgba(0, 0, 0, 0.05)',
            btnSmallHover: 'rgba(0, 0, 0, 0.1)',
            
            // 表格
            tableHeaderBg: 'rgba(0, 0, 0, 0.02)',
            tableRowBg: 'transparent',
            tableRowAltBg: 'rgba(0, 0, 0, 0.01)',
            tableHoverBg: 'rgba(0, 0, 0, 0.04)',
            
            // 滚动条
            scrollbarBg: '#f7fafc',
            scrollbarThumb: '#cbd5e0',
            scrollbarThumbHover: '#a0aec0'
        },
        'eye-care': {
            primaryColor: '#3d8b6d', primaryDark: '#2d6f57', secondaryColor: '#6ba886',
            bgDark: '#e8f5e9', bgDarker: '#d7edda', bgCard: '#f8fff8', bgCardHover: '#e2f3e5',
            textPrimary: '#19372a', textSecondary: 'rgba(25, 55, 42, 0.72)', textMuted: 'rgba(25, 55, 42, 0.55)',
            borderColor: 'rgba(42, 104, 75, 0.18)', successColor: '#34875a', warningColor: '#b7791f', errorColor: '#c53030', infoColor: '#2b7a78',
            inputBg: 'rgba(255, 255, 255, 0.72)', headerBg: 'rgba(239, 250, 240, 0.95)', footerBg: 'rgba(239, 250, 240, 0.95)',
            canvasBg: 'rgba(61, 139, 109, 0.06)', gridColor: '#b8d8bd', btnSmallBg: 'rgba(61, 139, 109, 0.1)', btnSmallHover: 'rgba(61, 139, 109, 0.18)',
            tableHeaderBg: 'rgba(61, 139, 109, 0.08)', tableRowBg: 'transparent', tableRowAltBg: 'rgba(61, 139, 109, 0.03)', tableHoverBg: 'rgba(61, 139, 109, 0.08)',
            scrollbarBg: '#e8f5e9', scrollbarThumb: '#91b99a', scrollbarThumbHover: '#6f9f7b'
        }
    },
    
    // 初始化主题
    init() {
        this.loadSettings();
        this.applyTheme(this.currentTheme);
    },
    
    // 设置主题
    setTheme(theme) {
        if (this.themes[theme]) {
            this.currentTheme = theme;
            this.saveSettings();
            this.applyTheme(theme);
            return true;
        }
        return false;
    },
    
    // 获取当前主题
    getTheme() {
        return this.currentTheme;
    },
    
    // 切换主题
    toggleTheme() {
        const newTheme = this.currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    },
    
    // 应用主题
    applyTheme(theme) {
        const config = this.themes[theme];
        if (!config) return;
        
        const root = document.documentElement;
        
        // 设置 CSS 变量
        root.style.setProperty('--primary-color', config.primaryColor);
        root.style.setProperty('--primary-dark', config.primaryDark);
        root.style.setProperty('--secondary-color', config.secondaryColor);
        root.style.setProperty('--bg-dark', config.bgDark);
        root.style.setProperty('--bg-darker', config.bgDarker);
        root.style.setProperty('--bg-card', config.bgCard);
        root.style.setProperty('--bg-card-hover', config.bgCardHover);
        root.style.setProperty('--text-primary', config.textPrimary);
        root.style.setProperty('--text-secondary', config.textSecondary);
        root.style.setProperty('--text-muted', config.textMuted);
        root.style.setProperty('--border-color', config.borderColor);
        root.style.setProperty('--success-color', config.successColor);
        root.style.setProperty('--warning-color', config.warningColor);
        root.style.setProperty('--error-color', config.errorColor);
        root.style.setProperty('--info-color', config.infoColor);
        root.style.setProperty('--input-bg', config.inputBg);
        root.style.setProperty('--header-bg', config.headerBg);
        root.style.setProperty('--footer-bg', config.footerBg);
        root.style.setProperty('--canvas-bg', config.canvasBg);
        root.style.setProperty('--grid-color', config.gridColor);
        root.style.setProperty('--btn-small-bg', config.btnSmallBg);
        root.style.setProperty('--btn-small-hover', config.btnSmallHover);
        root.style.setProperty('--table-header-bg', config.tableHeaderBg);
        root.style.setProperty('--table-row-bg', config.tableRowBg);
        root.style.setProperty('--table-row-alt-bg', config.tableRowAltBg);
        root.style.setProperty('--table-hover-bg', config.tableHoverBg);
        root.style.setProperty('--scrollbar-bg', config.scrollbarBg);
        root.style.setProperty('--scrollbar-thumb', config.scrollbarThumb);
        root.style.setProperty('--scrollbar-thumb-hover', config.scrollbarThumbHover);
        
        // 设置 data 属性用于 CSS 选择器
        root.setAttribute('data-theme', theme);
        
        // 更新 body 背景
        document.body.style.background = `linear-gradient(135deg, ${config.bgDark} 0%, ${config.bgDarker} 100%)`;
        
        // 更新拓扑编辑器网格颜色
        const gridPattern = document.querySelector('#grid-pattern path');
        if (gridPattern) {
            gridPattern.setAttribute('stroke', config.gridColor);
        }
        
        // 更新 SVG 箭头颜色
        this.updateSvgColors(config);
        
        // 更新状态指示器颜色
        this.updateStatusIndicator(config);
        
        // 更新加载动画
        this.updateLoadingOverlay(config);
        
        // 触发主题切换事件
        window.dispatchEvent(new CustomEvent('theme-changed', { detail: { theme } }));
    },
    
    // 更新 SVG 颜色
    updateSvgColors(config) {
        const arrows = [
            { id: 'arrowhead', color: config.primaryColor },
            { id: 'arrowhead-green', color: config.successColor },
            { id: 'arrowhead-red', color: config.errorColor }
        ];
        
        arrows.forEach(({ id, color }) => {
            const marker = document.getElementById(id);
            if (marker) {
                const polygon = marker.querySelector('polygon');
                if (polygon) {
                    polygon.setAttribute('fill', color);
                }
            }
        });
    },
    
    // 更新状态指示器
    updateStatusIndicator(config) {
        const indicator = document.querySelector('.status-indicator');
        if (indicator) {
            indicator.style.backgroundColor = config.successColor;
        }
    },
    
    // 更新加载动画
    updateLoadingOverlay(config) {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) {
            overlay.style.backgroundColor = `rgba(${this.hexToRgb(config.bgDarker)}, 0.9)`;
        }
    },
    
    // HEX 转 RGB
    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result 
            ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`
            : '0, 0, 0';
    },
    
    // 保存设置到 localStorage
    saveSettings() {
        localStorage.setItem('theme_settings', JSON.stringify({
            theme: this.currentTheme
        }));
    },
    
    // 从 localStorage 加载设置
    loadSettings() {
        try {
            const saved = localStorage.getItem('theme_settings');
            if (saved) {
                const settings = JSON.parse(saved);
                if (settings.theme && this.themes[settings.theme]) {
                    this.currentTheme = settings.theme;
                }
            }
        } catch (e) {
            console.log('Failed to load theme settings:', e);
        }
    }
};

// 初始化时加载保存的设置
themeManager.init();
