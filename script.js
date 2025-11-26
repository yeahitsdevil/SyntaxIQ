document.addEventListener('DOMContentLoaded', function() {
  // Create bubbles background
  const bubblesContainer = document.createElement('div');
  bubblesContainer.className = 'bubbles';
  document.body.prepend(bubblesContainer);

  // Adding 8 bubbles with different properties
  for (let i = 0; i < 8; i++) {
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubblesContainer.appendChild(bubble);
  }

  // Elements
  const input = document.getElementById('input');
  const previewBtn = document.getElementById('previewBtn');
  const exportPdfBtn = document.getElementById('exportPdfBtn');
  const preview = document.getElementById('preview');
  const statusEl = document.getElementById('status');
  
  // Toolbar elements
  const fontFamily = document.getElementById('fontFamily');
  const fontSize = document.getElementById('fontSize');
  const boldBtn = document.getElementById('boldBtn');
  const italicBtn = document.getElementById('italicBtn');
  const underlineBtn = document.getElementById('underlineBtn');
  const strikeBtn = document.getElementById('strikeBtn');
  const textColor = document.getElementById('textColor');
  const highlightColor = document.getElementById('highlightColor');
  const alignLeftBtn = document.getElementById('alignLeftBtn');
  const alignCenterBtn = document.getElementById('alignCenterBtn');
  const alignRightBtn = document.getElementById('alignRightBtn');
  const insertLinkBtn = document.getElementById('insertLinkBtn');
  const insertImageBtn = document.getElementById('insertImageBtn');
  const clearFormatBtn = document.getElementById('clearFormatBtn');

  // Set default font
  input.style.fontFamily = fontFamily.value;
  input.style.fontSize = fontSize.value;
  
  // Selection tracking
  let lastSelection = null;
  
  input.addEventListener('select', saveSelection);
  input.addEventListener('click', saveSelection);
  input.addEventListener('keyup', saveSelection);
  
  function saveSelection() {
    lastSelection = {
      start: input.selectionStart,
      end: input.selectionEnd,
      text: input.value.substring(input.selectionStart, input.selectionEnd)
    };
  }
  
  // Formatting functions
  function applyFormatting(prefix, suffix = '', wrapOnlyIfSelected = true) {
    if (!lastSelection) return;
    
    const { start, end, text } = lastSelection;
    let newText = '';
    
    if (text && wrapOnlyIfSelected) {
      newText = prefix + text + suffix;
    } else if (!wrapOnlyIfSelected) {
      newText = prefix;
    } else {
      newText = prefix + suffix;
    }
    
    // Update value
    const before = input.value.substring(0, start);
    const after = input.value.substring(end);
    input.value = before + newText + after;
    
    // Animate button
    animateButton(document.activeElement);
    
    // Restore selection
    input.focus();
    if (text && wrapOnlyIfSelected) {
      input.setSelectionRange(start + prefix.length, start + prefix.length + text.length);
    } else {
      input.setSelectionRange(start + prefix.length, start + prefix.length);
    }
    
    // Update preview
    if (preview.style.display === 'block') showPreview();
  }
  
  function animateButton(btn) {
    if (!btn || btn.tagName !== 'BUTTON') return;
    
    btn.classList.add('active');
    setTimeout(() => btn.classList.remove('active'), 300);
  }
  
  // Event listeners for formatting
  boldBtn.addEventListener('click', () => applyFormatting('**', '**'));
  italicBtn.addEventListener('click', () => applyFormatting('*', '*'));
  underlineBtn.addEventListener('click', () => applyFormatting('<u>', '</u>'));
  strikeBtn.addEventListener('click', () => applyFormatting('~~', '~~'));
  
  // Link insertion
  insertLinkBtn.addEventListener('click', () => {
    const linkText = prompt('Link text:', lastSelection?.text || '');
    if (linkText === null) return;
    
    const url = prompt('URL:', 'https://');
    if (url) {
      applyFormatting(`[${linkText}](${url})`, '', false);
    }
  });
  
  // Image insertion
  insertImageBtn.addEventListener('click', () => {
    const altText = prompt('Alt text:', lastSelection?.text || '');
    if (altText === null) return;
    
    const url = prompt('Image URL:', 'https://');
    if (url) {
      applyFormatting(`![${altText}](${url})`, '', false);
    }
  });
  
  // Clear formatting
  clearFormatBtn.addEventListener('click', () => {
    if (!lastSelection) return;
    const { start, end, text } = lastSelection;
    
    // Remove formatting
    let cleanedText = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/~~(.*?)~~/g, '$1')
      .replace(/<u>(.*?)<\/u>/g, '$1');
      
    const before = input.value.substring(0, start);
    const after = input.value.substring(end);
    input.value = before + cleanedText + after;
    
    animateButton(clearFormatBtn);
    input.focus();
    input.setSelectionRange(start, start + cleanedText.length);
    if (preview.style.display === 'block') showPreview();
  });
  
  // Font changes
  fontFamily.addEventListener('change', () => {
    input.style.fontFamily = fontFamily.value;
    animateCSS(input, 'pulse');
    if (preview.style.display === 'block') showPreview();
  });
  
  fontSize.addEventListener('change', () => {
    input.style.fontSize = fontSize.value;
    animateCSS(input, 'pulse');
    if (preview.style.display === 'block') showPreview();
  });
  
  // Color changes
  textColor.addEventListener('change', () => {
    applyFormatting(`<span style="color:${textColor.value}">`, '</span>');
    animateCSS(textColor, 'pulse');
  });
  
  highlightColor.addEventListener('change', () => {
    applyFormatting(`<span style="background-color:${highlightColor.value}">`, '</span>');
    animateCSS(highlightColor, 'pulse');
  });
  
  // Alignment
  alignLeftBtn.addEventListener('click', () => {
    applyFormatting('<div style="text-align:left">\n', '\n</div>', false);
  });
  
  alignCenterBtn.addEventListener('click', () => {
    applyFormatting('<div style="text-align:center">\n', '\n</div>', false);
  });
  
  alignRightBtn.addEventListener('click', () => {
    applyFormatting('<div style="text-align:right">\n', '\n</div>', false);
  });
  
  // Animation helper
  function animateCSS(element, animation) {
    element.classList.add('animate');
    element.style.animation = `${animation} 0.4s ease`;
    setTimeout(() => {
      element.classList.remove('animate');
      element.style.animation = '';
    }, 400);
  }
  
  // Marked.js config
  marked.setOptions({
    breaks: true,
    gfm: true,
    highlight: function(code) {
      return code;
    }
  });
  
  // Preview function
  function showPreview() {
    if (!input.value.trim()) {
      showStatus('Please enter some markdown content', true);
      if (preview.style.display === 'block') {
        animateCSS(preview, 'fadeOut');
        setTimeout(() => preview.style.display = 'none', 400);
      }
      return;
    }
    
    preview.innerHTML = marked.parse(input.value);
    preview.style.display = 'block';
    animateCSS(preview, 'fadeIn');
    
    // Render math
    renderMathInElement(preview, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '$', right: '$', display: false}
      ],
      throwOnError: false
    });
    
    // Make links open in new tab
    preview.querySelectorAll('a').forEach(link => {
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
    
    // Scroll to top when preview is shown
    preview.scrollTop = 0;
  }
  
  // PDF export
  async function exportToPDF() {
    try {
      if (!input.value.trim()) {
        throw new Error('Please enter some markdown content');
      }
      
      // Loading state
      const originalContent = exportPdfBtn.innerHTML;
      exportPdfBtn.innerHTML = `<span class="loading"></span> Generating PDF...`;
      exportPdfBtn.disabled = true;
      
      // Create temp div for PDF
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.width = '794px';
      tempDiv.style.padding = '20mm';
      tempDiv.style.fontFamily = fontFamily.value || 'Inter, sans-serif';
      tempDiv.style.fontSize = fontSize.value || '16px';
      tempDiv.style.lineHeight = '1.6';
      tempDiv.style.backgroundColor = 'white';
      
      // Parse markdown and make links clickable in PDF
      let htmlContent = marked.parse(input.value);
      htmlContent = htmlContent.replace(/<a href="(.*?)">(.*?)<\/a>/g, 
          '<a href="$1" style="color: #4F46E5; text-decoration: none;">$2</a>');
      
      tempDiv.innerHTML = htmlContent;
      document.body.appendChild(tempDiv);
      
      // Render math
      renderMathInElement(tempDiv, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false}
        ],
        throwOnError: false
      });
      
      // Wait for rendering
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Generate PDF
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
        compress: true
      });
      
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        logging: false,
        useCORS: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pageHeight = pdf.internal.pageSize.getHeight();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgHeight = (canvas.height * pageWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position -= pageHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pageWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save('markdown-export.pdf');
      showStatus('PDF exported successfully!');
      animateCSS(exportPdfBtn, 'pulse');
      
    } catch (err) {
      showStatus(`Error: ${err.message}`, true);
      console.error('PDF generation error:', err);
    } finally {
      exportPdfBtn.innerHTML = originalContent;
      exportPdfBtn.disabled = false;
      const tempDiv = document.querySelector('div[style*="-9999px"]');
      if (tempDiv) document.body.removeChild(tempDiv);
    }
  }
  
  // Status messages
  function showStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.className = `status ${isError ? 'error' : 'success'}`;
    statusEl.style.display = 'block';
    animateCSS(statusEl, 'fadeIn');
    
    setTimeout(() => {
      animateCSS(statusEl, 'fadeOut');
      setTimeout(() => statusEl.style.display = 'none', 400);
    }, 3000);
  }
  
  // Event listeners
  previewBtn.addEventListener('click', () => {
    animateCSS(previewBtn, 'pulse');
    showPreview();
  });
  
  exportPdfBtn.addEventListener('click', () => {
    animateCSS(exportPdfBtn, 'pulse');
    exportToPDF();
  });
  
  // Initial animation
  setTimeout(() => animateCSS(input, 'pulse'), 500);
});