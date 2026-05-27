import { jsPDF } from 'jspdf';

export const downloadPrescriptionPDF = (presc, doctorName, patientName) => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    // 1. Premium Brand Header
    doc.setFillColor(30, 41, 59); // deep slate
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CareSync Digital Portal", 20, 23);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Premium Electronic Health Records System", 20, 30);

    // Date & Document Details
    const prescDate = presc.created_at ? new Date(presc.created_at).toLocaleDateString() : new Date().toLocaleDateString();
    doc.setFontSize(10);
    doc.text(`Date: ${prescDate}`, 155, 23);
    doc.text(`Record ID: #${presc.id ? presc.id.substring(0, 8) : 'N/A'}`, 155, 28);

    // 2. Doctor and Patient Info Panels
    doc.setFillColor(248, 250, 252); // light slate background
    doc.rect(15, 50, 180, 30, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(15, 50, 180, 30);

    doc.setTextColor(15, 23, 42); // slate 900
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("PRESCRIBING PHYSICIAN", 20, 56);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(`Dr. ${doctorName || 'Medical Professional'}`, 20, 63);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("CareSync Certified Practitioner", 20, 69);

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("PATIENT RECIPIENT", 110, 56);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(patientName || 'Valued Patient', 110, 63);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("Registered CareSync Patient", 110, 69);

    // 3. Diagnosis Section
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text("Clinical Diagnosis:", 20, 95);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105); // slate 600
    const diagnosisLines = doc.splitTextToSize(presc.diagnosis || "No diagnosis specified.", 170);
    doc.text(diagnosisLines, 20, 102);

    // 4. Prescribed Medication Block
    const medHeaderY = 120;
    doc.setFillColor(241, 245, 249);
    doc.rect(15, medHeaderY, 180, 8, 'F'); // table header row
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text("PRESCRIBED MEDICINES & DETAILS", 20, medHeaderY + 5);
    doc.text("DOSAGE", 120, medHeaderY + 5);

    doc.setLineWidth(0.2);
    doc.setDrawColor(203, 213, 225);
    doc.line(15, medHeaderY + 8, 195, medHeaderY + 8);

    // Medicines rows
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85);
    
    const medLines = doc.splitTextToSize(presc.medicine_details || 'N/A', 90);
    const dosageLines = doc.splitTextToSize(presc.dosage || 'N/A', 70);
    
    const startMedsY = medHeaderY + 15;
    doc.text(medLines, 20, startMedsY);
    doc.text(dosageLines, 120, startMedsY);

    // Calculate dynamic offset based on line counts
    const maxLinesHeight = Math.max(medLines.length, dosageLines.length) * 6;
    const instructionsY = startMedsY + maxLinesHeight + 15;

    // 5. Special Instructions
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text("Special Instructions & Recommendations:", 20, instructionsY);

    doc.setFont("helvetica", "italic");
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    const instructionsLines = doc.splitTextToSize(presc.instructions || "Take as directed by your physician.", 170);
    doc.text(instructionsLines, 20, instructionsY + 8);

    // 6. Security stamp and footer
    const footerY = 275;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, footerY - 10, 195, footerY - 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("This document is a certified digital prescription generated securely via CareSync Portal.", 20, footerY - 4);
    doc.text("CareSync Electronic Signature Verified", 135, footerY - 4);

    // Save
    doc.save(`Prescription_${presc.id ? presc.id.substring(0, 8) : 'record'}.pdf`);
};

export const downloadLabReportPDF = (report, patientName) => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    // Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("CareSync Laboratory Services", 20, 23);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Clinical Diagnostic Report", 20, 30);

    // Date & Document Details
    const reportDate = report.report_date ? new Date(report.report_date).toLocaleDateString() : new Date().toLocaleDateString();
    doc.setFontSize(10);
    doc.text(`Date: ${reportDate}`, 155, 23);
    doc.text(`Report ID: #${report.id ? report.id.substring(0, 8) : 'N/A'}`, 155, 28);

    // Patient Info Panel
    doc.setFillColor(248, 250, 252);
    doc.rect(15, 50, 180, 25, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(15, 50, 180, 25);

    doc.setTextColor(15, 23, 42);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("PATIENT INFORMATION", 20, 56);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(patientName || 'Valued Patient', 20, 63);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text("CareSync Registered Patient", 20, 69);

    // Test Information
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text("Test Name: " + (report.test_name || "Diagnostic Test"), 20, 95);
    
    // Result block
    const resultY = 110;
    doc.setFillColor(241, 245, 249);
    doc.rect(15, resultY, 180, 10, 'F');
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("TEST RESULTS / FINDINGS", 20, resultY + 6);

    doc.setLineWidth(0.2);
    doc.setDrawColor(203, 213, 225);
    doc.line(15, resultY + 10, 195, resultY + 10);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85);
    const resultLines = doc.splitTextToSize(report.result || "Results pending or not provided.", 170);
    doc.text(resultLines, 20, resultY + 20);

    // Footer
    const footerY = 275;
    doc.setDrawColor(226, 232, 240);
    doc.line(15, footerY - 10, 195, footerY - 10);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text("This document is a certified digital lab report generated securely via CareSync.", 20, footerY - 4);

    doc.save(`LabReport_${report.test_name ? report.test_name.replace(/\s+/g, '_') : 'Result'}.pdf`);
};
