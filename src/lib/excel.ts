import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

export async function exportToProfessionalExcel({
  filename,
  sheetName = 'Sheet 1',
  headers,
  data,
}: {
  filename: string;
  sheetName?: string;
  headers: { header: string; key: string; width?: number }[];
  data: any[];
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'System';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet(sheetName, {
    views: [{ rightToLeft: true }], // Enable RTL for Arabic
  });

  worksheet.columns = headers.map((h) => ({
    header: h.header,
    key: h.key,
    width: h.width || 20,
  }));

  // Add data rows
  worksheet.addRows(data);

  // Style header row
  const headerRow = worksheet.getRow(1);
  headerRow.font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4F46E5' }, // Indigo-600 background
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 30;

  // Style data rows
  worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
    if (rowNumber > 1) {
      row.font = { name: 'Arial', size: 11, color: { argb: 'FF333333' } };
      row.alignment = { vertical: 'middle', horizontal: 'center' };
      row.height = 25;
      
      // Alternate row colors
      if (rowNumber % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF9FAFB' }, // Gray-50
        };
      }
    }

    // Add borders to all cells
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
        right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
      };
    });
  });

  // Generate Excel file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  saveAs(blob, `${filename}.xlsx`);
}
