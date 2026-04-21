document.addEventListener('DOMContentLoaded', () => {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const loadingOverlay = document.getElementById('loadingOverlay');
    const resultCard = document.getElementById('resultCard');
    const analysisText = document.getElementById('analysisText');
    const downloadBtn = document.querySelector('.icon-btn'); // The download button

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
                // Display results (Render Markdown)
                analysisText.innerHTML = marked.parse(data.analysis);
                resultCard.style.display = 'block';
                // Scroll to results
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
