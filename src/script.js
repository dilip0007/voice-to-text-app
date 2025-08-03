document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('startBtn');
    const clearBtn = document.getElementById('clearBtn');
    const copyBtn = document.getElementById('copyBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const outputDiv = document.getElementById('output');
    const languageSelect = document.getElementById('languageSelect');
    
    let recognition;
    let isRecording = false;
    let finalTranscript = '';

    // Check for browser support
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = languageSelect.value;

        recognition.onresult = (event) => {
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += transcript + ' ';
                } else {
                    interimTranscript += transcript;
                }
            }

            outputDiv.innerHTML = `<p>${finalTranscript}</p><p style="color: #666;">${interimTranscript}</p>`;
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error', event.error);
            stopRecording();
            outputDiv.innerHTML = `<p style="color: red;">Error: ${event.error}</p>`;
        };

        recognition.onend = () => {
            if (isRecording) {
                recognition.start(); // Restart if still recording
            }
        };
    } else {
        outputDiv.textContent = 'Speech recognition not supported in your browser.';
        startBtn.disabled = true;
    }

    // Event listeners
    startBtn.addEventListener('click', () => {
        if (!isRecording) {
            startRecording();
        } else {
            stopRecording();
        }
    });

    languageSelect.addEventListener('change', () => {
        if (recognition) {
            recognition.lang = languageSelect.value;
        }
    });

    clearBtn.addEventListener('click', () => {
        finalTranscript = '';
        outputDiv.innerHTML = '';
    });

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(finalTranscript)
            .then(() => {
                const originalText = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => {
                    copyBtn.textContent = originalText;
                }, 2000);
            })
            .catch(err => {
                console.error('Failed to copy text: ', err);
            });
    });

    downloadBtn.addEventListener('click', () => {
        const blob = new Blob([finalTranscript], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'transcript.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    function startRecording() {
        recognition.start();
        isRecording = true;
        startBtn.textContent = 'Stop Recording';
        startBtn.classList.add('recording');
    }

    function stopRecording() {
        recognition.stop();
        isRecording = false;
        startBtn.textContent = 'Start Recording';
        startBtn.classList.remove('recording');
    }
});