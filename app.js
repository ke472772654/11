const CONFIG = {
    API_URL: '/api/run'
};

document.addEventListener('DOMContentLoaded', () => {
    const runBtn = document.getElementById('run-btn');
    const resultTableBody = document.querySelector('#result-table tbody');
    const resultCount = document.getElementById('result-count');
    const systemStatus = document.getElementById('system-status');
    const statusDot = document.querySelector('.status-dot');
    const errorMsg = document.getElementById('error-msg');
    const filePath = document.getElementById('file-path');

    runBtn.addEventListener('click', async () => {
        // UI State: Loading
        setLoading(true);
        clearResults();
        
        // Collect Config
        const config = {
            min_rise_pct: parseFloat(document.getElementById('min-rise').value),
            max_pe: parseFloat(document.getElementById('max-pe').value),
            time_window_start: document.getElementById('start-time').value,
            time_window_end: document.getElementById('end-time').value
        };

        try {
            const response = await fetch(CONFIG.API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            if (!response.ok) throw new Error('Network response was not ok');
            
            const data = await response.json();
            renderResults(data.results);
            
            if (data.filepath) {
                filePath.textContent = `已生成文件: ${data.filepath}`;
            }

        } catch (error) {
            showError(`运行失败: ${error.message}`);
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        if (isLoading) {
            runBtn.disabled = true;
            runBtn.classList.add('loading');
            systemStatus.textContent = "运行中...";
            statusDot.classList.add('busy');
            statusDot.classList.remove('ready');
            errorMsg.classList.add('hidden');
            filePath.textContent = '';
        } else {
            runBtn.disabled = false;
            runBtn.classList.remove('loading');
            systemStatus.textContent = "系统就绪";
            statusDot.classList.remove('busy');
            statusDot.classList.add('ready');
        }
    }

    function clearResults() {
        resultTableBody.innerHTML = '<tr class="empty-state"><td colspan="7">处理中...</td></tr>';
        resultCount.textContent = '0';
    }

    function renderResults(results) {
        resultTableBody.innerHTML = '';
        resultCount.textContent = results.length;

        if (results.length === 0) {
            resultTableBody.innerHTML = '<tr class="empty-state"><td colspan="7">未检索到符合条件的股票</td></tr>';
            return;
        }

        results.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.code}</td>
                <td>${item.name}</td>
                <td>${item.industry}</td>
                <td class="text-right">${item.price.toFixed(2)}</td>
                <td class="text-right ${item.change_pct >= 0 ? 'text-green' : 'text-red'}">${item.change_pct >= 0 ? '+' : ''}${item.change_pct}%</td>
                <td class="text-right">${item.pe_ttm}</td>
                <td>${item.reason}</td>
            `;
            resultTableBody.appendChild(row);
        });
    }

    function showError(msg) {
        errorMsg.textContent = msg;
        errorMsg.classList.remove('hidden');
    }
});
