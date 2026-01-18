
/**
 * BACKEND PARA SISTEMA DE GESTIÓN DE INCIDENCIAS (SGI)
 * Instrucciones: Implementar como App Web, acceso: "Cualquier persona".
 */

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  
  const result = rows.map(row => {
    let obj = {};
    headers.forEach((header, i) => {
      let val = row[i];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM-dd");
      }
      obj[header] = val;
    });
    return obj;
  });
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  let params;
  try {
    params = JSON.parse(e.postData.contents);
  } catch (err) {
    return createJsonResponse({status: 'error', message: 'JSON malformado'});
  }

  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const fullData = sheet.getDataRange().getValues();
  const headers = fullData[0];
  
  if (params.action === 'create') {
    const newRow = headers.map(h => {
      if (h === 'Terminada') return (params.data[h] === true || params.data[h] === "SÍ") ? "SÍ" : "NO";
      return params.data[h] || "";
    });
    sheet.appendRow(newRow);
    return createJsonResponse({status: 'success'});
  }
  
  if (params.action === 'update') {
    const idToUpdate = params.data.IDIncidencia.toString();
    const rowIndex = fullData.findIndex((row, index) => index > 0 && row[0].toString() === idToUpdate);
    
    if (rowIndex !== -1) {
      const updatedRow = headers.map(h => {
        let val = params.data[h];
        if (h === 'Terminada') return (val === true || val === "SÍ") ? "SÍ" : "NO";
        return val || "";
      });
      sheet.getRange(rowIndex + 1, 1, 1, headers.length).setValues([updatedRow]);
      return createJsonResponse({status: 'success'});
    }
    return createJsonResponse({status: 'error', message: 'ID no encontrado'});
  }

  if (params.action === 'delete') {
    const idToDelete = params.id.toString();
    const rowIndex = fullData.findIndex((row, index) => index > 0 && row[0].toString() === idToDelete);
    
    if (rowIndex !== -1) {
      sheet.deleteRow(rowIndex + 1);
      return createJsonResponse({status: 'success'});
    }
    return createJsonResponse({status: 'error', message: 'ID no encontrado'});
  }

  return createJsonResponse({status: 'error', message: 'Acción no reconocida'});
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Necesario para evitar errores de preflight CORS en ciertos navegadores
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT);
}
