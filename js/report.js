// js/report.js

// --- Embedded Assets ---
// These are the base64 strings of the logo and signature images
const LOGO_IMG_DATA = '''data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA+gAAAHYCAYAAAC9i2DMAAAAAXNSR0IArs4c6QAA... (base64 data omitted for brevity)''';
const SIGNATURE_IMG_DATA = '''data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAABQCAYAAAB/ORC9AAAAAXNSR0IArs4c6QAA... (base64 data omitted for brevity)''';


/**
 * Cleans basic HTML tags from a string to prepare it for PDF rendering.
 * @param {string} html - The HTML string from a Quill editor.
 * @returns {string} The cleaned text.
 */
function cleanHtmlForPdf(html) {
    if (!html) return '';
    // A simple regex to strip tags. More complex parsing might be needed for lists, etc.
    return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
}

/**
 * Generates a PDF report for a given patient and saves it to Google Drive.
 * @param {object} patientData - The patient data object.
 */
async function generateAndSavePdf(patientData) {
    if (!patientData) {
        alert('No hay datos de paciente para generar el informe.');
        return;
    }

    alert('Iniciando la generación del PDF. Esto puede tardar un momento...');

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4'
        });

        // --- Document Constants ---
        const MARGIN = 15;
        const DOC_WIDTH = doc.internal.pageSize.getWidth();
        const DOC_HEIGHT = doc.internal.pageSize.getHeight();
        const FONT_SIZE_NORMAL = 10;
        const FONT_SIZE_SMALL = 9;
        const FONT_SIZE_TITLE = 18;
        const LINE_HEIGHT = 5;

        // --- Header ---
        doc.addImage(LOGO_IMG_DATA, 'PNG', MARGIN, MARGIN, 35, 15);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(FONT_SIZE_TITLE);
        doc.text('JOSEHP CASTILLO CUENCA', DOC_WIDTH / 2, MARGIN + 8, { align: 'center' });
        doc.setFontSize(FONT_SIZE_NORMAL);
        doc.setFont('helvetica', 'normal');
        doc.text('MÉDICO ANATOMOPATÓLOGO | CMP: 56435 RNE: 029091', DOC_WIDTH / 2, MARGIN + 14, { align: 'center' });
        doc.line(MARGIN, MARGIN + 25, DOC_WIDTH - MARGIN, MARGIN + 25);

        // --- Patient Info ---
        let currentY = MARGIN + 35;
        doc.setFont('helvetica', 'bold');
        doc.text('DATOS DEL PACIENTE', MARGIN, currentY);
        currentY += LINE_HEIGHT;

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(FONT_SIZE_SMALL);
        doc.text(`APELLIDOS Y NOMBRES: ${patientData.last_name || ''} ${patientData.first_name || ''}`, MARGIN, currentY);
        doc.text(`FECHA EMISIÓN: ${new Date().toLocaleDateString('es-ES')}`, DOC_WIDTH - MARGIN, currentY, { align: 'right' });
        currentY += LINE_HEIGHT;
        doc.text(`SEXO: ${patientData.gender || ''}`, MARGIN, currentY);
        doc.text(`CLÍNICA: ${patientData.clinic || ''}`, DOC_WIDTH - MARGIN, currentY, { align: 'right' });
        currentY += LINE_HEIGHT;
        doc.text(`FECHA RECEPCIÓN: ${patientData.registration_date || ''}`, MARGIN, currentY);
        doc.text(`MÉDICO: ${patientData.requesting_doctor || ''}`, DOC_WIDTH - MARGIN, currentY, { align: 'right' });
        currentY += LINE_HEIGHT;
        doc.rect(DOC_WIDTH - MARGIN - 30, currentY - (LINE_HEIGHT * 3.5), 30, 15);
        doc.setFontSize(14);
        doc.text(patientData.attention_code || '', DOC_WIDTH - MARGIN - 15, currentY - (LINE_HEIGHT * 1.5), { align: 'center' });


        // --- Report Sections ---
        currentY += LINE_HEIGHT * 2;
        const addSection = (title, htmlContent) => {
            if (currentY > DOC_HEIGHT - 40) { // Check for page break
                doc.addPage();
                currentY = MARGIN;
            }
            doc.setFontSize(FONT_SIZE_NORMAL);
            doc.setFont('helvetica', 'bold');
            doc.text(title, MARGIN, currentY);
            doc.line(MARGIN, currentY + 1, DOC_WIDTH - MARGIN, currentY + 1);
            currentY += LINE_HEIGHT * 1.5;
            
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(FONT_SIZE_SMALL);
            const cleanedText = cleanHtmlForPdf(htmlContent);
            const splitText = doc.splitTextToSize(cleanedText, DOC_WIDTH - (MARGIN * 2));
            doc.text(splitText, MARGIN, currentY);
            currentY += (splitText.length * (LINE_HEIGHT - 1.5)); // Adjust line height for multiline text
            currentY += LINE_HEIGHT * 2;
        };

        // These fields might not exist yet, we are preparing for the future
        addSection('DESCRIPCIÓN MACROSCÓPICA', patientData.macro_description || 'No disponible.');
        addSection('DESCRIPCIÓN MICROSCÓPICA', patientData.micro_description || 'No disponible.');
        addSection('DIAGNÓSTICO HISTOLÓGICO:', patientData.diagnosis || 'No disponible.');

        // --- Footer & Signature ---
        if (currentY > DOC_HEIGHT - 60) { // Check for page break before signature
            doc.addPage();
            currentY = MARGIN;
        }
        const signatureY = DOC_HEIGHT - 60;
        doc.addImage(SIGNATURE_IMG_DATA, 'PNG', (DOC_WIDTH / 2) - 40, signatureY, 80, 25);

        // --- Save to Google Drive ---
        const pdfBlob = doc.output('blob');
        const today = new Date();
        const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        const fileName = `${patientData.attention_code}_informe_${dateString}.pdf`;

        const informesFolderId = await window.googleDriveApi.getOrCreateFolder('informes', window.googleDriveApi.appFolderId());
        const metadata = {
            name: fileName,
            mimeType: 'application/pdf',
            parents: [informesFolderId]
        };

        await window.googleDriveApi.createFile(metadata, pdfBlob);
        alert(`Informe "${fileName}" guardado correctamente en Google Drive.`);

    } catch (error) {
        console.error('Error al generar o guardar el PDF:', error);
        alert('Hubo un error al generar o guardar el PDF. Revise la consola.');
    }
}

// Expose the function to the global window object
window.reportGenerator = {
    generateAndSavePdf
};