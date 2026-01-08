// Modified client app.js (only the generate-report fetch part and a small helper were updated).
// Keep the rest of your app.js unchanged — drop these changes into your existing app.js.

(function () {
  // Determine the backend base URL:
  // - If running from file:// (local open), default to http://localhost:5200
  // - If a global API_BASE_URL is set (window.API_BASE_URL), use it
  // - Otherwise use same-origin relative path
  const API_BASE_URL = (function () {
    if (window.API_BASE_URL) return window.API_BASE_URL;
    if (location.protocol === 'file:') return 'http://localhost:5200';
    // default to same origin (relative)
    return '';
  })();

  // Replace your existing generateBtn click handler with this version (or update the fetch URL)
  const generateBtn = document.getElementById('generate-report');
  generateBtn.addEventListener('click', async () => {
    if (!selectedId) return alert('Select a student first.');
    const s = students.find(x => x.id === selectedId);
    if (!s) return alert('Selected student not found (try reloading).');
    const teacherNote = teacherNotes.value.trim();

    reportOutput.textContent = 'Generating report...';
    toggleDownloadButtons(false);

    // DEBUG: log the payload we're about to send
    const payload = { student: s, notes: teacherNote };
    console.debug('Sending report request to backend:', { API_BASE_URL, payload });

    try {
      // Use absolute URL if API_BASE_URL provided, otherwise relative path
      const url = API_BASE_URL ? `${API_BASE_URL.replace(/\/$/, '')}/api/generate-report` : '/api/generate-report';

      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Debug incoming response for easier troubleshooting
      const textOrJson = await resp.text();
      let data;
      try { data = JSON.parse(textOrJson); } catch (e) { data = { raw: textOrJson }; }

      if (!resp.ok) {
        console.error('Server returned error', resp.status, data);
        // show server-provided details when available
        const details = data && (data.error || data.details || JSON.stringify(data));
        throw new Error(details || resp.statusText || 'Server error');
      }

      // success path
      if (data && data.report) {
        reportOutput.textContent = data.report;
        s.notes = data.report;
        saveStudents();
        toggleDownloadButtons(true);
      } else {
        throw new Error('No report returned from the API.');
      }
    } catch (err) {
      console.warn('AI backend error, falling back to local generator:', err);
      const local = generateLocalReport(s, teacherNote);
      reportOutput.textContent = local;
      s.notes = local;
      saveStudents();
      toggleDownloadButtons(true);
    }
  });

  // Expose API_BASE_URL for debugging if needed
  window.__API_BASE_URL__ = API_BASE_URL;
})();