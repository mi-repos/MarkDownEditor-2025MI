class MarkdownEditor {
    constructor() {
        this.markdownInput = document.getElementById('markdownInput');
        this.markdownPreview = document.getElementById('markdownPreview');
        this.toggleViewBtn = document.getElementById('toggleView');
        this.fullscreenBtn = document.getElementById('fullscreenBtn');
        this.copyHtmlBtn = document.getElementById('copyHtml');
        this.wordCountElement = document.getElementById('wordCount');
        
        this.isMobileView = window.innerWidth <= 768;
        this.isEditorVisible = true;
        this.isPreviewVisible = true;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updatePreview();
        this.updateWordCount();
        
        // Handle initial mobile view
        if (this.isMobileView) {
            this.showMobileView();
        }
    }

    bindEvents() {
        // Input events
        this.markdownInput.addEventListener('input', () => {
            this.updatePreview();
            this.updateWordCount();
        });

        // Button events
        this.toggleViewBtn.addEventListener('click', () => this.toggleView());
        this.fullscreenBtn.addEventListener('click', () => this.toggleFullscreen());
        this.copyHtmlBtn.addEventListener('click', () => this.copyHtml());

        // Window resize event
        window.addEventListener('resize', () => this.handleResize());
    }

    handleResize() {
        const wasMobile = this.isMobileView;
        this.isMobileView = window.innerWidth <= 768;

        if (wasMobile !== this.isMobileView) {
            if (this.isMobileView) {
                this.showMobileView();
            } else {
                this.showDesktopView();
            }
        }
    }

    showMobileView() {
        const editorPane = document.querySelector('.editor-pane');
        const previewPane = document.querySelector('.preview-pane');
        
        if (this.isEditorVisible) {
            editorPane.classList.add('visible');
            previewPane.classList.add('hidden');
        } else {
            editorPane.classList.add('hidden');
            previewPane.classList.add('visible');
        }
    }

    showDesktopView() {
        const editorPane = document.querySelector('.editor-pane');
        const previewPane = document.querySelector('.preview-pane');
        
        editorPane.classList.remove('hidden', 'visible');
        previewPane.classList.remove('hidden', 'visible');
        
        this.isEditorVisible = true;
        this.isPreviewVisible = true;
    }

    toggleView() {
        if (!this.isMobileView) return;

        this.isEditorVisible = !this.isEditorVisible;
        this.isPreviewVisible = !this.isPreviewVisible;

        const editorPane = document.querySelector('.editor-pane');
        const previewPane = document.querySelector('.preview-pane');

        if (this.isEditorVisible) {
            editorPane.classList.remove('hidden');
            editorPane.classList.add('visible');
            previewPane.classList.remove('visible');
            previewPane.classList.add('hidden');
        } else {
            editorPane.classList.remove('visible');
            editorPane.classList.add('hidden');
            previewPane.classList.remove('hidden');
            previewPane.classList.add('visible');
        }
    }

    toggleFullscreen() {
        const appContainer = document.querySelector('.app-container');
        
        if (!document.fullscreenElement) {
            if (appContainer.requestFullscreen) {
                appContainer.requestFullscreen();
            } else if (appContainer.webkitRequestFullscreen) {
                appContainer.webkitRequestFullscreen();
            } else if (appContainer.msRequestFullscreen) {
                appContainer.msRequestFullscreen();
            }
            appContainer.classList.add('fullscreen');
            this.fullscreenBtn.textContent = 'Exit Fullscreen';
        } else {
            if (document.exitFullscreen) {
                document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
            appContainer.classList.remove('fullscreen');
            this.fullscreenBtn.textContent = 'Fullscreen';
        }
    }

    updatePreview() {
        const markdownText = this.markdownInput.value;
        const html = this.parseMarkdown(markdownText);
        this.markdownPreview.innerHTML = html;
    }

    parseMarkdown(text) {
        // Basic markdown parsing
        return text
            // Headers
            .replace(/^# (.*$)/gim, '<h1>$1</h1>')
            .replace(/^## (.*$)/gim, '<h2>$1</h2>')
            .replace(/^### (.*$)/gim, '<h3>$1</h3>')
            // Bold and italic
            .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/gim, '<em>$1</em>')
            .replace(/_(.*?)_/gim, '<em>$1</em>')
            // Links
            .replace(/\[([^\[]+)\]\(([^\)]+)\)/gim, '<a href="$2">$1</a>')
            // Images
            .replace(/!\[([^\[]+)\]\(([^\)]+)\)/gim, '<img src="$2" alt="$1">')
            // Line breaks
            .replace(/\n/gim, '<br>')
            // Code blocks
            .replace(/```([\s\S]*?)```/gim, '<pre><code>$1</code></pre>')
            .replace(/`(.*?)`/gim, '<code>$1</code>')
            // Blockquotes
            .replace(/^> (.*$)/gim, '<blockquote>$1</blockquote>')
            // Horizontal rules
            .replace(/^\-\-\-$/gim, '<hr>')
            // Lists
            .replace(/^\s*\- (.*$)/gim, '<ul><li>$1</li></ul>')
            .replace(/^\s*\* (.*$)/gim, '<ul><li>$1</li></ul>')
            .replace(/^\s*\d+\. (.*$)/gim, '<ol><li>$1</li></ol>')
            // Fix nested lists
            .replace(/<\/ul>\s*<ul>/gim, '')
            .replace(/<\/ol>\s*<ol>/gim, '')
            // Paragraphs (handle remaining text)
            .replace(/<br><br>(.*?)<br><br>/gim, '<p>$1</p>')
            // Clean up empty paragraphs
            .replace(/<p><\/p>/gim, '')
            // Tables (basic support)
            .replace(/^\|(.+)\|$/gim, (match, content) => {
                const rows = content.split('|').map(cell => cell.trim());
                return `<tr>${rows.map(cell => `<td>${cell}</td>`).join('')}</tr>`;
            });
    }

    updateWordCount() {
        const text = this.markdownInput.value;
        const words = text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
        this.wordCountElement.textContent = words;
    }

    async copyHtml() {
        const html = this.markdownPreview.innerHTML;
        
        try {
            await navigator.clipboard.writeText(html);
            this.showNotification('HTML copied to clipboard!');
        } catch (err) {
            console.error('Failed to copy HTML: ', err);
            this.showNotification('Failed to copy HTML');
        }
    }

    showNotification(message) {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }

        // Create new notification
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 0.75rem 1.5rem;
            border-radius: var(--border-radius);
            box-shadow: var(--shadow);
            z-index: 1001;
            font-size: 0.875rem;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Add animation styles if not already present
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `;
            document.head.appendChild(style);
        }

        // Remove notification after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
}

// Initialize the editor when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new MarkdownEditor();
});

// Handle fullscreen change events
document.addEventListener('fullscreenchange', handleFullscreenChange);
document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
document.addEventListener('msfullscreenchange', handleFullscreenChange);

function handleFullscreenChange() {
    const appContainer = document.querySelector('.app-container');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    
    if (!document.fullscreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
        appContainer.classList.remove('fullscreen');
        fullscreenBtn.textContent = 'Fullscreen';
    }
}