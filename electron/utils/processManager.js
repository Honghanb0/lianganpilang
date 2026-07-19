/**
 * 量安辟浪 - Python进程管理器
 * =========================================
 * 管理Python Flask后端服务的生命周期
 */

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const net = require('net');

class ProcessManager {
    constructor(options = {}) {
        this.scriptPath = options.scriptPath || 'main.py';
        this.port = options.port || 5000;
        this.log = options.log || console;
        this.isPackaged = options.isPackaged || false;
        this.process = null;
        this.status = 'stopped';
        this.startupTimeout = 60000;
        this.maxRetries = 3;
        this.retryCount = 0;
    }

    getPort() {
        return this.port;
    }

    getStatus() {
        return {
            running: this.status === 'running',
            status: this.status,
            port: this.port,
            url: `http://localhost:${this.port}`,
            pid: this.process?.pid || null
        };
    }

    checkPort(port) {
        return new Promise((resolve) => {
            const server = net.createServer();
            server.once('error', () => resolve(false));
            server.once('listening', () => {
                server.close();
                resolve(true);
            });
            server.listen(port, '127.0.0.1');
        });
    }

    async findAvailablePort(startPort) {
        for (let i = 0; i < 10; i++) {
            const port = startPort + i;
            if (await this.checkPort(port)) {
                return port;
            }
        }
        return null;
    }

    findPythonInterpreter() {
        const pythonPaths = [
            'python',
            'python3',
            'py',
            'python.exe',
            'python3.exe'
        ];

        if (process.platform === 'win32') {
            // 用户 Python core 安装 (必须放在最前面，避免被 WindowsApps 存根干扰)
            const userLocalPython = process.env.LOCALAPPDATA ? 
                `${process.env.LOCALAPPDATA}\\Python` : 
                `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Python`;
            
            pythonPaths.unshift(
                // Python core 3.14 (用户实际安装的版本)
                `${userLocalPython}\\pythoncore-3.14-64\\python.exe`,
                `${userLocalPython}\\pythoncore-3.14-64\\pythonw.exe`,
                // Python core 其他版本
                `${userLocalPython}\\pythoncore-3.13-64\\python.exe`,
                `${userLocalPython}\\pythoncore-3.12-64\\python.exe`,
                `${userLocalPython}\\pythoncore-3.11-64\\python.exe`,
                // bin 目录下的 python
                `${userLocalPython}\\bin\\python.exe`,
                `${userLocalPython}\\bin\\python3.exe`,
                // 用户 Programs 目录
                `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Programs\\Python\\Python314\\python.exe`,
                `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Programs\\Python\\Python313\\python.exe`,
                `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Programs\\Python\\Python312\\python.exe`,
                `C:\\Users\\${process.env.USERNAME}\\AppData\\Local\\Programs\\Python\\Python311\\python.exe`,
                // 系统 Python
                'C:\\Python314\\python.exe',
                'C:\\Python313\\python.exe',
                'C:\\Python312\\python.exe',
                'C:\\Python311\\python.exe',
                'C:\\Python310\\python.exe',
                'C:\\Program Files\\Python314\\python.exe',
                'C:\\Program Files\\Python313\\python.exe',
                'C:\\Program Files\\Python312\\python.exe',
                'C:\\Program Files\\Python311\\python.exe'
            );
        }

        for (const pyPath of pythonPaths) {
            try {
                // 使用 -c "import sys; print(sys.version)" 来验证 Python 是否真正可用
                // 而不是仅检查文件是否存在
                const result = exec.execSync(`"${pyPath}" -c "import sys; print(sys.version_info.major)"`, { 
                    encoding: 'utf8', 
                    windowsHide: true,
                    timeout: 5000  // 5秒超时，避免卡住
                });
                if (result && result.toString().trim()) {
                    const majorVersion = result.toString().trim();
                    if (['3', '2', '1'].includes(majorVersion)) {
                        this.log.info(`找到可用Python: ${pyPath}`);
                        return pyPath;
                    }
                }
            } catch (e) {
                // 尝试下一个
            }
        }

        this.log.warn('未找到Python解释器，使用默认: python');
        return 'python';
    }

    async start() {
        if (this.status === 'running') {
            this.log.info('Python后端已在运行中');
            return { success: true, message: '后端已在运行', ...this.getStatus() };
        }

        if (this.status === 'starting') {
            return { success: false, message: '后端正在启动' };
        }

        this.status = 'starting';
        this.log.info('正在启动Python后端服务...');

        try {
            // 检查并查找可用端口
            if (!await this.checkPort(this.port)) {
                this.log.info(`端口 ${this.port} 已被占用，查找可用端口...`);
                const newPort = await this.findAvailablePort(this.port + 1);
                if (newPort) {
                    this.port = newPort;
                    this.log.info(`使用新端口: ${this.port}`);
                } else {
                    throw new Error('无法找到可用端口');
                }
            }

            // 确定Python解释器
            const pythonPath = this.findPythonInterpreter();
            this.log.info(`使用Python: ${pythonPath}`);

            // 验证脚本路径
            let scriptAbsolutePath = this.scriptPath;
            if (!path.isAbsolute(scriptAbsolutePath)) {
                scriptAbsolutePath = path.resolve(scriptAbsolutePath);
            }
            
            // The main process supplies the fully resolved script path in both development and packaged modes.
            if (!fs.existsSync(scriptAbsolutePath)) {
                throw new Error(`脚本文件不存在: ${scriptAbsolutePath}`);
            }

            // 确定工作目录
            const workDir = path.dirname(scriptAbsolutePath);
            
            this.log.info(`工作目录: ${workDir}`);
            this.log.info(`脚本路径: ${scriptAbsolutePath}`);

            // 启动进程
            const env = {
                ...process.env,
                PORT: this.port.toString(),
                ELECTRON_MODE: 'true'
            };

            this.process = spawn(pythonPath, [scriptAbsolutePath], {
                env,
                cwd: workDir,
                stdio: ['pipe', 'pipe', 'pipe'],
                detached: false,
                windowsHide: true
            });

            // 收集输出
            let stderrOutput = '';
            this.process.stdout.on('data', (data) => {
                const text = data.toString();
                this.log.info(`[Python] ${text.trim()}`);
            });

            this.process.stderr.on('data', (data) => {
                const text = data.toString();
                stderrOutput += text;
                this.log.warn(`[Python Error] ${text.trim()}`);
            });

            this.process.on('error', (error) => {
                this.log.error('Python进程启动失败:', error);
                this.status = 'stopped';
            });

            this.process.on('exit', (code, signal) => {
                this.log.info(`Python进程退出: code=${code}, signal=${signal}`);
                this.status = 'stopped';
                this.process = null;

                // 非正常退出时尝试重启
                if (code !== 0 && code !== null && this.retryCount < this.maxRetries) {
                    this.retryCount++;
                    this.log.info(`尝试重启 (${this.retryCount}/${this.maxRetries})...`);
                    setTimeout(() => this.start(), 3000);
                }
            });

            // 等待服务启动
            await this.waitForService();

            this.status = 'running';
            this.retryCount = 0;
            this.log.info(`Python后端服务已启动，端口: ${this.port}`);

            return { success: true, port: this.port, url: `http://localhost:${this.port}` };

        } catch (error) {
            this.status = 'stopped';
            this.log.error('启动Python后端失败:', error.message);
            return { success: false, error: error.message };
        }
    }

    async waitForService(timeout = 60000) {
        const startTime = Date.now();
        const checkInterval = 500;

        return new Promise((resolve, reject) => {
            const check = async () => {
                try {
                    // 检查端口是否被占用（服务已启动）
                    const portInUse = !(await this.checkPort(this.port));
                    
                    if (portInUse) {
                        this.log.info(`端口 ${this.port} 已被占用，服务可能已启动`);
                        resolve(true);
                        return;
                    }

                    if (Date.now() - startTime > timeout) {
                        reject(new Error('服务启动超时'));
                        return;
                    }

                    setTimeout(check, checkInterval);
                } catch (error) {
                    if (Date.now() - startTime > timeout) {
                        reject(error);
                    } else {
                        setTimeout(check, checkInterval);
                    }
                }
            };

            check();
        });
    }

    async stop() {
        if (this.status === 'stopped') {
            return { success: true, message: '后端已停止' };
        }

        this.status = 'stopping';
        this.log.info('正在停止Python后端服务...');

        return new Promise((resolve) => {
            if (!this.process) {
                this.status = 'stopped';
                resolve({ success: true, message: '后端已停止' });
                return;
            }

            this.process.once('exit', () => {
                this.status = 'stopped';
                this.log.info('Python后端服务已停止');
                resolve({ success: true });
            });

            if (process.platform === 'win32') {
                exec(`taskkill /pid ${this.process.pid} /T /F`, () => {});
            } else {
                this.process.kill('SIGTERM');
            }

            setTimeout(() => {
                if (this.status === 'stopping') {
                    this.log.warn('关闭超时，强制终止进程');
                    if (this.process) {
                        this.process.kill('SIGKILL');
                    }
                    this.status = 'stopped';
                    resolve({ success: true, forceKilled: true });
                }
            }, 5000);
        });
    }

    async restart() {
        this.log.info('正在重启Python后端服务...');
        await this.stop();
        await new Promise(r => setTimeout(r, 1000));
        return await this.start();
    }
}

module.exports = ProcessManager;
