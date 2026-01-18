
import { Incidencia } from '../types';
import { APPS_SCRIPT_URL } from '../constants';

export const fetchIncidencias = async (): Promise<Incidencia[]> => {
  if (!APPS_SCRIPT_URL || APPS_SCRIPT_URL.includes("TU_URL")) {
    console.warn("APPS_SCRIPT_URL no configurada.");
    return [];
  }

  try {
    const response = await fetch(APPS_SCRIPT_URL);
    if (!response.ok) throw new Error('Error en la red');
    const data = await response.json();
    
    return data.map((inc: any) => ({
      ...inc,
      Terminada: inc.Terminada === "SÍ" || inc.Terminada === true
    }));
  } catch (error) {
    console.error("Error fetching data:", error);
    return [];
  }
};

const sendAction = async (payload: any): Promise<boolean> => {
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'cors', // Cambiado a cors para permitir lectura de respuesta
      headers: {
        'Content-Type': 'text/plain;charset=utf-8', // Apps Script maneja mejor text/plain para evitar preflight de CORS complejo
      },
      body: JSON.stringify(payload)
    });
    
    if (!response.ok) return false;
    const result = await response.json();
    return result.status === 'success';
  } catch (error) {
    console.error("Error en la acción:", error);
    return false;
  }
};

export const createIncidencia = async (data: Incidencia): Promise<boolean> => {
  return sendAction({
    action: 'create',
    data: {
      ...data,
      Terminada: data.Terminada ? "SÍ" : "NO"
    }
  });
};

export const updateIncidencia = async (data: Incidencia): Promise<boolean> => {
  return sendAction({
    action: 'update',
    data: {
      ...data,
      Terminada: data.Terminada ? "SÍ" : "NO"
    }
  });
};

export const deleteIncidencia = async (id: string): Promise<boolean> => {
  return sendAction({
    action: 'delete',
    id: id
  });
};
