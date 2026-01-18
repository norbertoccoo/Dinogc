
export interface Incidencia {
  IDIncidencia: string;
  Nombre: string;
  Registro: string;
  Centro: string;
  Operador: string;
  Responsable: string;
  Incidencia: string;
  Terminada: boolean;
  Archivo: string;
}

export type ViewMode = 'list' | 'create' | 'detail';

export interface AppState {
  incidencias: Incidencia[];
  loading: boolean;
  error: string | null;
  selectedIncidencia: Incidencia | null;
  view: ViewMode;
}
