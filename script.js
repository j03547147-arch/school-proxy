class WebProxy {
    constructor() {
        this.init();
        this.setupEventListeners();
    }

    init() {
        this.urlInput = document.getElementById('urlInput');
        this.goButton = document.getElementById('goButton');
        this.cloakButton = document.getElementById('cloakButton');
        this.fullscreenButton = document.getElementById('fullscreenButton');
        this.quickButtons = document.querySelectorAll('.quick-btn');
        
        this.proxyWindow = null;
        this.isCloaked = false;
    }

    setupEventListeners() {
        // Go button click
        this.goButton.addEventListener('click', () => this.handleGo());
        
        // Enter key in URL input
        this.urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleGo();
            }
        });

        // Cloak as Google Docs
        this.cloakButton.addEventListener('click', () => this.handleCloak());
        
        // Fullscreen button
        this.fullscreenButton.addEventListener('click', () => this.handleFullscreen());

        // Quick access buttons
        this.quickButtons.forEach(button => {
            button.addEventListener('click', () => {
                const url = button.getAttribute('data-url');
                this.urlInput.value = url;
                this.handleGo();
            });
        });

        // URL input validation
        this.urlInput.addEventListener('input', () => {
            this.validateUrl();
        });
    }

    validateUrl() {
        const url = this.urlInput.value.trim();
        if (url && !this.isValidUrl(url)) {
            this.urlInput.classList.add('error-shake');
            setTimeout(() => {
                this.urlInput.classList.remove('error-shake');
            }, 500);
        }
    }

    isValidUrl(string) {
        try {
            const url = new URL(string);
            return url.protocol === 'http:' || url.protocol === 'https:';
        } catch (_) {
            return false;
        }
    }

    normalizeUrl(url) {
        url = url.trim();
        
        // Add protocol if missing
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            url = 'https://' + url;
        }
        
        try {
            new URL(url);
            return url;
        } catch {
            return null;
        }
    }

    handleGo() {
        const rawUrl = this.urlInput.value.trim();
        
        if (!rawUrl) {
            this.showError('Please enter a URL');
            return;
        }

        const url = this.normalizeUrl(rawUrl);
        
        if (!url) {
            this.showError('Please enter a valid URL');
            return;
        }

        this.openProxy(url);
    }

    openProxy(targetUrl) {
        // Add loading state
        this.goButton.classList.add('loading');
        this.goButton.innerHTML = '<span class="go-text">Loading...</span>';

        // Create new about:blank window
        this.proxyWindow = window.open('about:blank', '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');

        if (!this.proxyWindow) {
            this.showError('Popup blocked! Please allow popups for this site.');
            this.resetGoButton();
            return;
        }

        // Write the proxy page HTML
        const proxyHtml = this.generateProxyHtml(targetUrl);
        
        try {
            this.proxyWindow.document.open();
            this.proxyWindow.document.write(proxyHtml);
            this.proxyWindow.document.close();
            
            // Update window title after a short delay
            setTimeout(() => {
                this.proxyWindow.document.title = 'Web Proxy';
            }, 100);
            
        } catch (error) {
            this.showError('Failed to open proxy window');
            this.resetGoButton();
        }

        // Reset button after delay
        setTimeout(() => {
            this.resetGoButton();
        }, 1500);
    }

    generateProxyHtml(targetUrl) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Web Proxy</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            overflow: hidden;
            background: #f0f0f0;
        }
        
        .proxy-container {
            width: 100vw;
            height: 100vh;
            display: flex;
            flex-direction: column;
        }
        
        .proxy-header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 10px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            z-index: 1000;
        }
        
        .proxy-info {
            display: flex;
            align-items: center;
            gap: 15px;
        }
        
        .proxy-title {
            font-size: 1.2rem;
            font-weight: 600;
        }
        
        .proxy-url {
            font-size: 0.9rem;
            opacity: 0.9;
            background: rgba(255,255,255,0.1);
            padding: 5px 10px;
            border-radius: 5px;
        }
        
        .proxy-controls {
            display: flex;
            gap: 10px;
        }
        
        .proxy-btn {
            background: rgba(255,255,255,0.2);
            border: 1px solid rgba(255,255,255,0.3);
            color: white;
            padding: 8px 15px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 0.9rem;
            transition: all 0.3s ease;
        }
        
        .proxy-btn:hover {
            background: rgba(255,255,255,0.3);
            transform: translateY(-1px);
        }
        
        .iframe-container {
            flex: 1;
            position: relative;
            background: white;
        }
        
        .proxy-iframe {
            width: 100%;
            height: 100%;
            border: none;
            display: block;
        }
        
        .loading-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 100;
            transition: opacity 0.5s ease;
        }
        
        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 5px solid #f3f3f3;
            border-top: 5px solid #667eea;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .error-message {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 5px 20px rgba(0,0,0,0.2);
            text-align: center;
            display: none;
        }
        
        .error-icon {
            font-size: 3rem;
            margin-bottom: 15px;
        }
        
        .error-text {
            color: #666;
            margin-bottom: 20px;
        }
        
        .retry-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 10px 25px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 1rem;
        }
    </style>
</head>
<body>
    <div class="proxy-container">
        <div class="proxy-header">
            <div class="proxy-info">
                <div class="proxy-title">🌐 Web Proxy</div>
                <div class="proxy-url">Loading...</div>
            </div>
            <div class="proxy-controls">
                <button class="proxy-btn" onclick="window.history.back()">← Back</button>
                <button class="proxy-btn" onclick="window.location.reload()">↻ Refresh</button>
                <button class="proxy-btn" onclick="toggleFullscreen()">⛶ Fullscreen</button>
                <button class="proxy-btn" onclick="window.close()">✕ Close</button>
            </div>
        </div>
        
        <div class="iframe-container">
            <div class="loading-overlay" id="loadingOverlay">
                <div class="loading-spinner"></div>
            </div>
            
            <iframe 
                src="${targetUrl}" 
                class="proxy-iframe"
                onload="hideLoading()"
                onerror="showError()"
                sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
                referrerpolicy="no-referrer"
            ></iframe>
            
            <div class="error-message" id="errorMessage">
                <div class="error-icon">⚠️</div>
                <div class="error-text">Failed to load the website. This might be due to security restrictions.</div>
                <button class="retry-btn" onclick="window.location.reload()">Try Again</button>
            </div>
        </div>
    </div>

    <script>
        function hideLoading() {
            const loadingOverlay = document.getElementById('loadingOverlay');
            const urlDisplay = document.querySelector('.proxy-url');
            
            loadingOverlay.style.opacity = '0';
            setTimeout(() => {
                loadingOverlay.style.display = 'none';
            }, 500);
            
            urlDisplay.textContent = '${targetUrl}';
        }
        
        function showError() {
            document.getElementById('loadingOverlay').style.display = 'none';
            document.getElementById('errorMessage').style.display = 'block';
            document.querySelector('.proxy-url').textContent = 'Error loading: ${targetUrl}';
        }
        
        function toggleFullscreen() {
            const iframe = document.querySelector('.proxy-iframe');
            const header = document.querySelector('.proxy-header');
            
            if (!document.fullscreenElement) {
                header.style.display = 'none';
                iframe.requestFullscreen().catch(err => {
                    console.log('Fullscreen failed:', err);
                    header.style.display = 'flex';
                });
            } else {
                document.exitFullscreen();
            }
        }
        
        // Handle fullscreen changes
        document.addEventListener('fullscreenchange', () => {
            const header = document.querySelector('.proxy-header');
            if (!document.fullscreenElement) {
                header.style.display = 'flex';
            }
        });
        
        // Prevent right-click context menu
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            return false;
        });
        
        // Hide loading after timeout
        setTimeout(() => {
            hideLoading();
        }, 10000);
    </script>
</body>
</html>`;
    }

    handleCloak() {
        const rawUrl = this.urlInput.value.trim();
        
        if (!rawUrl) {
            this.showError('Please enter a URL first');
            return;
        }

        const url = this.normalizeUrl(rawUrl);
        
        if (!url) {
            this.showError('Please enter a valid URL');
            return;
        }

        this.openCloakedProxy(url);
    }

    openCloakedProxy(targetUrl) {
        // Add loading state
        this.cloakButton.classList.add('loading');
        this.cloakButton.innerHTML = '<span class="cloak-icon">📄</span> Cloaking...';

        // Create new about:blank window for cloaking
        this.proxyWindow = window.open('about:blank', '_blank', 'width=1200,height=800,scrollbars=yes,resizable=yes');

        if (!this.proxyWindow) {
            this.showError('Popup blocked! Please allow popups for this site.');
            this.resetCloakButton();
            return;
        }

        // Generate Google Docs cloaked proxy HTML
        const cloakedHtml = this.generateCloakedProxyHtml(targetUrl);
        
        try {
            this.proxyWindow.document.open();
            this.proxyWindow.document.write(cloakedHtml);
            this.proxyWindow.document.close();
            
        } catch (error) {
            this.showError('Failed to open cloaked proxy window');
            this.resetCloakButton();
        }

        // Reset button after delay
        setTimeout(() => {
            this.resetCloakButton();
        }, 1500);
    }

    generateCloakedProxyHtml(targetUrl) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Google Docs</title>
    <link rel="icon" href="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9IjAgMCAxNiAxNiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEuNSAzLjVWMTIuNUMxLjUgMTMuMDUyMyAxLjk0NzcyIDEzLjUgMi41IDEzLjVIMTMuNUMxNC4wNTIzIDEzLjUgMTQuNSAxMy4wNTIzIDE0LjUgMTIuNVY1LjVIMTAuNUMxMC4yMjM5IDUuNSAxMCA1LjI3NjE0IDEwIDVWMS41SDIuNUMxLjk0NzcyIDEuNSAxLjUgMS45NDc3MiAxLjUgMi41VjMuNVpNMS4yNSAyLjVDMTEuMjUgMS45NDc3MiAxLjcwMzI4IDEuNSAyLjI1IDEuNUgxMFY1SDE0LjVWMTIuNUMxNC41IDEzLjMyODQgMTMuMzI4NCAxNC41IDEyLjUgMTQuNUgyLjVDMS42NzE1NyAxNC41IDAuNSAxMy4zMjg0IDAuNSAxMi41VjIuNUMwLjUgMS42NzE1NyAxLjY3MTU3IDAuNSAyLjUgMC41SDEwLjVWMS41WiIgZmlsbD0iIzQyODVGNCIvPgo8cGF0aCBkPSJNMTAuNSAxLjVWNUgxNC41TDEwLjUgMS41WiIgZmlsbD0iIzQyODVGNCIvPgo8L3N2Zz4K" type="image/svg+xml">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'Google Sans', Roboto, Arial, sans-serif;
            overflow: hidden;
            background: #f8f9fa;
        }
        
        .docs-container {
            width: 100vw;
            height: 100vh;
            display: flex;
            flex-direction: column;
        }
        
        .docs-header {
            background: white;
            border-bottom: 1px solid #e0e0e0;
            height: 56px;
            display: flex;
            align-items: center;
            padding: 0 16px;
            position: relative;
            z-index: 1000;
        }
        
        .docs-logo {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-right: 24px;
        }
        
        .docs-logo-icon {
            width: 40px;
            height: 40px;
            background: #4285F4;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 18px;
        }
        
        .docs-logo-text {
            font-size: 22px;
            color: #5f6368;
            font-weight: 400;
        }
        
        .docs-title {
            flex: 1;
            border: none;
            outline: none;
            font-size: 18px;
            padding: 8px 12px;
            border-radius: 4px;
            background: transparent;
            color: #202124;
            max-width: 600px;
        }
        
        .docs-title:hover {
            background: #f1f3f4;
        }
        
        .docs-controls {
            display: flex;
            gap: 8px;
            margin-left: auto;
        }
        
        .docs-btn {
            background: transparent;
            border: none;
            padding: 8px 16px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            color: #5f6368;
            display: flex;
            align-items: center;
            gap: 4px;
            transition: background 0.2s;
        }
        
        .docs-btn:hover {
            background: #f1f3f4;
        }
        
        .docs-btn-primary {
            background: #1a73e8;
            color: white;
        }
        
        .docs-btn-primary:hover {
            background: #2b7de9;
        }
        
        .docs-toolbar {
            background: white;
            border-bottom: 1px solid #e0e0e0;
            height: 48px;
            display: flex;
            align-items: center;
            padding: 0 16px;
            gap: 16px;
        }
        
        .docs-content {
            flex: 1;
            position: relative;
            background: white;
            display: flex;
            flex-direction: column;
        }
        
        .docs-editor {
            flex: 1;
            position: relative;
            overflow: hidden;
        }
        
        .proxy-iframe {
            width: 100%;
            height: 100%;
            border: none;
            display: block;
            background: white;
        }
        
        .docs-ruler {
            height: 1px;
            background: #e0e0e0;
            position: relative;
        }
        
        .loading-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: white;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 100;
            transition: opacity 0.5s ease;
        }
        
        .loading-spinner {
            width: 32px;
            height: 32px;
            border: 3px solid #f3f3f3;
            border-top: 3px solid #1a73e8;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
        
        .error-message {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
            display: none;
            border: 1px solid #e0e0e0;
        }
        
        .error-icon {
            font-size: 2.5rem;
            margin-bottom: 15px;
        }
        
        .error-text {
            color: #5f6368;
            margin-bottom: 20px;
            font-size: 16px;
        }
        
        .retry-btn {
            background: #1a73e8;
            color: white;
            border: none;
            padding: 10px 24px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
            font-weight: 500;
        }
        
        .docs-menu {
            position: absolute;
            top: 56px;
            right: 16px;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            display: none;
            z-index: 2000;
            min-width: 200px;
        }
        
        .docs-menu-item {
            padding: 12px 16px;
            cursor: pointer;
            border-bottom: 1px solid #f1f3f4;
            font-size: 14px;
            color: #202124;
        }
        
        .docs-menu-item:hover {
            background: #f1f3f4;
        }
        
        .docs-menu-item:last-child {
            border-bottom: none;
        }
    </style>
</head>
<body>
    <div class="docs-container">
        <div class="docs-header">
            <div class="docs-logo">
                <div class="docs-logo-icon">D</div>
                <div class="docs-logo-text">Docs</div>
            </div>
            
            <input type="text" class="docs-title" value="Untitled document" readonly>
            
            <div class="docs-controls">
                <button class="docs-btn" onclick="toggleFullscreen()">
                    ⛶ Fullscreen
                </button>
                <button class="docs-btn docs-btn-primary" onclick="window.close()">
                    ✕ Close
                </button>
            </div>
        </div>
        
        <div class="docs-toolbar">
            <button class="docs-btn">File</button>
            <button class="docs-btn">Edit</button>
            <button class="docs-btn">View</button>
            <button class="docs-btn">Insert</button>
            <button class="docs-btn">Format</button>
            <button class="docs-btn">Tools</button>
            <button class="docs-btn">Help</button>
        </div>
        
        <div class="docs-content">
            <div class="docs-ruler"></div>
            
            <div class="docs-editor">
                <div class="loading-overlay" id="loadingOverlay">
                    <div class="loading-spinner"></div>
                </div>
                
                <iframe 
                    src="${targetUrl}" 
                    class="proxy-iframe"
                    onload="hideLoading()"
                    onerror="showError()"
                    sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
                    referrerpolicy="no-referrer"
                ></iframe>
                
                <div class="error-message" id="errorMessage">
                    <div class="error-icon">⚠️</div>
                    <div class="error-text">Unable to load document. Please try again.</div>
                    <button class="retry-btn" onclick="window.location.reload()">Try Again</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        let isFullscreen = false;
        
        function hideLoading() {
            const loadingOverlay = document.getElementById('loadingOverlay');
            loadingOverlay.style.opacity = '0';
            setTimeout(() => {
                loadingOverlay.style.display = 'none';
            }, 500);
        }
        
        function showError() {
            document.getElementById('loadingOverlay').style.display = 'none';
            document.getElementById('errorMessage').style.display = 'block';
        }
        
        function toggleFullscreen() {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(err => {
                    console.log('Fullscreen failed:', err);
                });
                isFullscreen = true;
            } else {
                document.exitFullscreen();
                isFullscreen = false;
            }
        }
        
        // Handle fullscreen changes
        document.addEventListener('fullscreenchange', () => {
            const header = document.querySelector('.docs-header');
            const toolbar = document.querySelector('.docs-toolbar');
            
            if (!document.fullscreenElement) {
                header.style.display = 'flex';
                toolbar.style.display = 'flex';
            } else {
                // Keep UI visible in fullscreen
                header.style.display = 'flex';
                toolbar.style.display = 'flex';
            }
        });
        
        // Prevent right-click context menu
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            return false;
        });
        
        // Hide loading after timeout
        setTimeout(() => {
            hideLoading();
        }, 10000);
        
        // Update page title to match Google Docs
        document.title = 'Google Docs - Untitled document';
        
        // Handle toolbar clicks (placeholder functionality)
        document.querySelectorAll('.docs-toolbar .docs-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                // Placeholder for toolbar functionality
                console.log('Toolbar button clicked:', btn.textContent);
            });
        });
    </script>
</body>
</html>`;
    }

    handleFullscreen() {
        const rawUrl = this.urlInput.value.trim();
        
        if (!rawUrl) {
            this.showError('Please enter a URL first');
            return;
        }

        const url = this.normalizeUrl(rawUrl);
        
        if (!url) {
            this.showError('Please enter a valid URL');
            return;
        }

        // Open in fullscreen mode
        const fullscreenUrl = this.generateFullscreenHtml(url);
        const fullscreenWindow = window.open('about:blank', '_blank', 'fullscreen=yes,scrollbars=yes,resizable=yes');
        
        if (fullscreenWindow) {
            fullscreenWindow.document.open();
            fullscreenWindow.document.write(fullscreenUrl);
            fullscreenWindow.document.close();
        } else {
            this.showError('Could not open fullscreen window');
        }
    }

    generateFullscreenHtml(targetUrl) {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fullscreen Proxy</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            overflow: hidden;
            background: #000;
        }
        
        .fullscreen-container {
            width: 100vw;
            height: 100vh;
            position: relative;
        }
        
        .fullscreen-iframe {
            width: 100%;
            height: 100%;
            border: none;
            display: block;
        }
        
        .fullscreen-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
            display: flex;
            gap: 10px;
            opacity: 0;
            transition: opacity 0.3s ease;
        }
        
        .fullscreen-container:hover .fullscreen-controls {
            opacity: 1;
        }
        
        .control-btn {
            background: rgba(0, 0, 0, 0.7);
            color: white;
            border: none;
            padding: 10px 15px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            backdrop-filter: blur(5px);
        }
        
        .control-btn:hover {
            background: rgba(0, 0, 0, 0.9);
        }
        
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #000;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 100;
            transition: opacity 0.5s ease;
        }
        
        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 5px solid #333;
            border-top: 5px solid #fff;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    </style>
</head>
<body>
    <div class="fullscreen-container">
        <div class="loading-overlay" id="loadingOverlay">
            <div class="loading-spinner"></div>
        </div>
        
        <div class="fullscreen-controls">
            <button class="control-btn" onclick="window.history.back()">← Back</button>
            <button class="control-btn" onclick="window.location.reload()">↻ Refresh</button>
            <button class="control-btn" onclick="document.exitFullscreen()">⛶ Exit</button>
            <button class="control-btn" onclick="window.close()">✕ Close</button>
        </div>
        
        <iframe 
            src="${targetUrl}" 
            class="fullscreen-iframe"
            onload="hideLoading()"
            onerror="showError()"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-top-navigation"
            referrerpolicy="no-referrer"
        ></iframe>
    </div>

    <script>
        function hideLoading() {
            const loadingOverlay = document.getElementById('loadingOverlay');
            loadingOverlay.style.opacity = '0';
            setTimeout(() => {
                loadingOverlay.style.display = 'none';
            }, 500);
        }
        
        function showError() {
            alert('Failed to load the website. Please check the URL and try again.');
            window.close();
        }
        
        // Request fullscreen automatically
        document.addEventListener('DOMContentLoaded', () => {
            document.documentElement.requestFullscreen().catch(err => {
                console.log('Auto fullscreen failed:', err);
            });
        });
        
        // Hide loading after timeout
        setTimeout(() => {
            hideLoading();
        }, 10000);
        
        // Prevent right-click
        document.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            return false;
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                } else {
                    window.close();
                }
            }
        });
    </script>
</body>
</html>`;
    }

    showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f44336;
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 10000;
            font-size: 14px;
            font-weight: 500;
            max-width: 300px;
            animation: slideIn 0.3s ease;
        `;
        errorDiv.textContent = message;
        
        document.body.appendChild(errorDiv);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            errorDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (errorDiv.parentNode) {
                    errorDiv.parentNode.removeChild(errorDiv);
                }
            }, 300);
        }, 5000);
    }

    resetGoButton() {
        this.goButton.classList.remove('loading');
        this.goButton.innerHTML = '<span class="go-text">GO</span><span class="go-icon">→</span>';
    }

    resetCloakButton() {
        this.cloakButton.classList.remove('loading');
        this.cloakButton.innerHTML = '<span class="cloak-icon">📄</span> Cloak as Google Docs';
    }

    // Utility function to add CSS animations dynamically
    addAnimations() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Initialize the proxy when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new WebProxy();
});

// Add some utility functions for enhanced functionality
function isValidUrl(string) {
    try {
        const url = new URL(string);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
        return false;
    }
}

function extractHostname(url) {
    try {
        return new URL(url).hostname;
    } catch {
        return url;
    }
}