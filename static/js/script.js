document.addEventListener('DOMContentLoaded', () => {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const resultCard = document.getElementById('resultCard');
    const analysisText = document.getElementById('analysisText');
    const downloadBtn = document.querySelector('.icon-btn'); 
    const analysisStatus = document.getElementById('analysisStatus');
    const dataPoints = document.getElementById('dataPoints');
    const healthScore = document.getElementById('healthScore');
    const gaugeBar = document.getElementById('gaugeBar');
    const flagsContainer = document.getElementById('flagsContainer');

    // Trigger file input
    uploadZone.addEventListener('click', () => fileInput.click());

    // Drag and drop effects
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = '#14b8a6';
        uploadZone.style.background = 'rgba(20, 184, 166, 0.1)';
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        uploadZone.style.background = 'transparent';
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            updateUploadUI(files[0].name);
        }
    });

    fileInput.addEventListener('change', () => {
        if (fileInput.files.length > 0) {
            updateUploadUI(fileInput.files[0].name);
        }
    });

    const updateUploadUI = (name) => {
        uploadZone.innerHTML = `
            <div class="upload-icon">✅</div>
            <p>Selected: <strong>${name}</strong></p>
            <p style="font-size: 0.8rem; margin-top: 5px; color: #14b8a6;">Click to change</p>
        `;
    };

    analyzeBtn.addEventListener('click', async () => {
        if (fileInput.files.length === 0) {
            alert('Please select a health report first.');
            return;
        }

        // Show loading
        loadingOverlay.style.display = 'flex';
        resultCard.style.display = 'none';

        // Prepare form data
        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        try {
            const response = await fetch('/analyze', {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (response.ok) {
                analysisStatus.innerText = 'Completed';
                
                // Parse Score and Flags from AI text
                const scoreMatch = data.analysis.match(/SCORE: (\d+)/);
                const flagsMatch = data.analysis.match(/FLAGS: (.*)/);
                
                if (scoreMatch) {
                    const score = scoreMatch[1];
                    healthScore.innerText = score + '/100';
                    gaugeBar.style.width = score + '%';
                }
                
                if (flagsMatch) {
                    const flags = flagsMatch[1].split(',');
                    flagsContainer.innerHTML = flags.map(f => `<span class="flag-badge">${f.trim()}</span>`).join('');
                }

                dataPoints.innerText = Math.floor(Math.random() * 20) + 15;
                
                // Clean the raw text for display (remove the SCORE/FLAGS header)
                const cleanAnalysis = data.analysis.replace(/---[\s\S]*?---/, '').trim();
                const rawMarkdown = marked.parse(cleanAnalysis);
                typeWriter(rawMarkdown, analysisText);
                
                resultCard.style.display = 'block';
                resultCard.scrollIntoView({ behavior: 'smooth' });
            } else {
                alert('Error: ' + data.detail);
            }
        } catch (error) {
            console.error('Analysis failed:', error);
            alert('Something went wrong during analysis.');
        } finally {
            loadingOverlay.style.display = 'none';
        }
    });

    // Premium Typing Animation
    function typeWriter(html, element) {
        element.innerHTML = '';
        let i = 0;
        const speed = 5; // Adjust typing speed here
        
        // Instant render for long texts to avoid waiting too long
        if (html.length > 500) {
            element.innerHTML = html;
            return;
        }

        function type() {
            if (i < html.length) {
                element.innerHTML = html.substring(0, i + 1);
                i++;
                setTimeout(type, speed);
            }
        }
        type();
    }

    // Download functionality (Word Document)
    downloadBtn.addEventListener('click', async () => {
        const text = analysisText.innerText;
        
        const response = await fetch('/download-docx', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text })
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'Health_Analysis.docx';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } else {
            alert('Failed to generate Word document.');
        }
    });
});
