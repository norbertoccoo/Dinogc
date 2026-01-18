import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Layout from './components/Layout';
import FormModal from './components/FormModal';
import ConfirmModal from './components/ConfirmModal';
import CentrosModal from './components/CentrosModal';
import RichTextEditor from './components/RichTextEditor';
import SearchableSelect from './components/SearchableSelect';
import { fetchIncidencias, createIncidencia, updateIncidencia, deleteIncidencia } from './services/sheetService';
import { Incidencia, AppState } from './types';
import { openDrivePicker } from './services/drivePicker';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    incidencias: [],
    loading: true,
    error: null,
    selectedIncidencia: null,
    view: 'list'
  });

  // Estados de Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [opFilter, setOpFilter] = useState('');
  const [respFilter, setRespFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showCentrosModal, setShowCentrosModal] = useState(false);
  const [centros, setCentros] = useState<string[]>([]);

  const loadData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchIncidencias();
      setState(prev => ({ ...prev, incidencias: data, loading: false }));
      
      const savedCentros = localStorage.getItem('sgi_centros_config');
      if (savedCentros) setCentros(JSON.parse(savedCentros));
    } catch (err: any) {
      setState(prev => ({ ...prev, error: "Error al cargar los datos.", loading: false }));
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const syncNewCentro = (nombre: string) => {
    if (!nombre || centros.includes(nombre)) return;
    const newCentros = [...centros, nombre];
    setCentros(newCentros);
    localStorage.setItem('sgi_centros_config', JSON.stringify(newCentros));
  };

  // Obtener listas únicas para los selectores de filtros
  const uniqueOperators = useMemo(() => 
    Array.from(new Set(state.incidencias.map(i => i.Operador).filter(Boolean))).sort(), 
    [state.incidencias]
  );
  
  const uniqueResponsibles = useMemo(() => 
    Array.from(new Set(state.incidencias.map(i => i.Responsable).filter(Boolean))).sort(), 
    [state.incidencias]
  );

  const filteredIncidencias = useMemo(() => {
    return state.incidencias.filter(inc => {
      // 1. Búsqueda por texto (ID, Nombre, Centro)
      const searchStr = `${inc.Nombre} ${inc.IDIncidencia} ${inc.Centro}`.toLowerCase();
      const matchesSearch = searchTerm === '' || searchStr.includes(searchTerm.toLowerCase());

      // 2. Filtro de Estado
      const matchesStatus = statusFilter === 'all' || 
                           (statusFilter === 'completed' && inc.Terminada) || 
                           (statusFilter === 'pending' && !inc.Terminada);

      // 3. Filtro de Rango de Fechas (Registro)
      const matchesDateFrom = !dateFrom || inc.Registro >= dateFrom;
      const matchesDateTo = !dateTo || inc.Registro <= dateTo;

      // 4. Filtro de Operador
      const matchesOp = !opFilter || inc.Operador === opFilter;

      // 5. Filtro de Responsable
      const matchesResp = !respFilter || inc.Responsable === respFilter;

      return matchesSearch && matchesStatus && matchesDateFrom && matchesDateTo && matchesOp && matchesResp;
    });
  }, [state.incidencias, searchTerm, statusFilter, dateFrom, dateTo, opFilter, respFilter]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFrom('');
    setDateTo('');
    setOpFilter('');
    setRespFilter('');
  };

  const handleCreate = async (data: Incidencia) => {
    setState(prev => ({ ...prev, loading: true }));
    syncNewCentro(data.Centro);
    const success = await createIncidencia(data);
    if (success) {
      await loadData();
      setState(prev => ({ ...prev, view: 'list' }));
    } else {
      alert("Error al guardar.");
      setState(prev => ({ ...prev, loading: false }));
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.selectedIncidencia) return;
    setIsUpdating(true);
    syncNewCentro(state.selectedIncidencia.Centro);
    const success = await updateIncidencia(state.selectedIncidencia);
    if (success) {
      await loadData();
      setIsUpdating(false);
      setState(prev => ({ ...prev, view: 'list', selectedIncidencia: null }));
    } else {
      alert("Error al actualizar.");
      setIsUpdating(false);
    }
  };

  const handleFinalDelete = async () => {
    const target = state.selectedIncidencia;
    if (!target) return;
    setIsUpdating(true);
    const success = await deleteIncidencia(target.IDIncidencia);
    if (success) {
      await loadData();
      setShowDeleteConfirm(false);
      setIsUpdating(false);
      setState(prev => ({ ...prev, view: 'list', selectedIncidencia: null }));
    }
  };

  const handleAttachDrive = () => {
    openDrivePicker((url) => {
      setState(prev => ({
        ...prev,
        selectedIncidencia: prev.selectedIncidencia ? { ...prev.selectedIncidencia, Archivo: url } : null
      }));
    });
  };

  const hasActiveFilters = searchTerm || statusFilter !== 'all' || dateFrom || dateTo || opFilter || respFilter;

  return (
    <div className="flex flex-col min-h-screen">
      <Layout title="Gestión de Incidencias" onAdd={() => setState(prev => ({ ...prev, view: 'create' }))} onRefresh={loadData}>
        
        {/* Barra de Búsqueda y Botones de Estado */}
        <div className="mb-4 bg-white p-3 md:p-4 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-grow">
              <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
              <input 
                type="text" 
                placeholder="Buscar por ID, nombre, centro..." 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary font-bold text-sm" 
              />
            </div>
            <div className="flex bg-slate-100 p-1 rounded-xl">
              {(['all', 'pending', 'completed'] as const).map((f) => (
                <button 
                  key={f} 
                  onClick={() => setStatusFilter(f)} 
                  className={`px-4 md:px-6 py-2 rounded-lg text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all ${statusFilter === f ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
                >
                  {f === 'all' ? 'Ver Todas' : f === 'pending' ? 'Pendientes' : 'Terminadas'}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center justify-center space-x-2 ${showFilters ? 'bg-primary text-white border-primary' : 'bg-white text-slate-500 border-slate-200 hover:border-primary'}`}
            >
              <i className="fas fa-filter"></i>
              <span>{showFilters ? 'Ocultar Filtros' : 'Más Filtros'}</span>
              {hasActiveFilters && !showFilters && <span className="w-2 h-2 bg-rose-500 rounded-full"></span>}
            </button>
          </div>

          {/* Panel de Filtros Expandible */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Desde Fecha</label>
                <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Hasta Fecha</label>
                <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Operador</label>
                <select value={opFilter} onChange={(e) => setOpFilter(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-primary">
                  <option value="">Cualquiera</option>
                  {uniqueOperators.map(op => <option key={op} value={op}>{op}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Responsable</label>
                <select value={respFilter} onChange={(e) => setRespFilter(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-bold outline-none focus:border-primary">
                  <option value="">Cualquiera</option>
                  {uniqueResponsibles.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-4 flex justify-end">
                <button onClick={resetFilters} className="text-[9px] font-black uppercase text-rose-500 hover:text-rose-700 tracking-widest flex items-center">
                  <i className="fas fa-times-circle mr-1"></i> Limpiar Filtros
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tabla Principal */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm min-w-[1000px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-5 font-black text-slate-400 uppercase tracking-widest text-[10px]">ID Incidencia</th>
                  <th className="px-6 py-5 font-black text-slate-400 uppercase tracking-widest text-[10px]">Título / Registro</th>
                  <th className="px-6 py-5 font-black text-slate-400 uppercase tracking-widest text-[10px]">Centro</th>
                  <th className="px-6 py-5 font-black text-slate-400 uppercase tracking-widest text-[10px]">Operador</th>
                  <th className="px-6 py-5 font-black text-slate-400 uppercase tracking-widest text-[10px] text-center">Archivo</th>
                  <th className="px-6 py-5 font-black text-slate-400 uppercase tracking-widest text-[10px] text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.loading && state.incidencias.length === 0 ? (
                  <tr><td colSpan={6} className="py-24 text-center"><i className="fas fa-spinner fa-spin text-primary text-3xl"></i></td></tr>
                ) : filteredIncidencias.length === 0 ? (
                  <tr><td colSpan={6} className="py-24 text-center text-slate-400 font-bold italic uppercase tracking-widest">No se hallaron resultados</td></tr>
                ) : filteredIncidencias.map((inc) => (
                  <tr key={inc.IDIncidencia} onClick={() => setState(prev => ({ ...prev, selectedIncidencia: { ...inc }, view: 'detail' }))} className="hover:bg-primary-soft cursor-pointer transition-all">
                    <td className="px-6 py-4 font-mono font-black text-primary text-xs">{inc.IDIncidencia}</td>
                    <td className="px-6 py-4">
                      <div className="font-black text-slate-800">{inc.Nombre}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">{inc.Registro}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-bold">{inc.Centro}</td>
                    <td className="px-6 py-4 text-slate-600 font-bold">{inc.Operador}</td>
                    <td className="px-6 py-4 text-center">
                      {inc.Archivo ? <i className="fab fa-google-drive text-primary text-lg"></i> : <span className="text-slate-200">-</span>}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-4 py-1.5 rounded-full text-[9px] font-black tracking-widest border ${inc.Terminada ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-amber-50 text-amber-600 border-amber-100'}`}>
                        {inc.Terminada ? 'TERMINADA' : 'PENDIENTE'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Detalle / Edición */}
        {state.view === 'detail' && state.selectedIncidencia && (
          <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-end md:items-center justify-center p-0 md:p-4 text-slate-800">
            <div className="bg-white rounded-t-3xl md:rounded-3xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col max-h-[95vh] animate-in slide-in-from-bottom-20 duration-500">
              <div className="p-6 bg-primary text-white flex justify-between items-center shadow-xl shrink-0">
                <div className="flex items-center space-x-4">
                  <i className="fas fa-edit text-2xl opacity-50"></i>
                  <h2 className="text-xl md:text-2xl font-black uppercase tracking-tight">Expediente: {state.selectedIncidencia.IDIncidencia}</h2>
                </div>
                <button onClick={() => setState(prev => ({ ...prev, view: 'list', selectedIncidencia: null }))} className="w-12 h-12 flex items-center justify-center rounded-2xl hover:bg-white/10 transition-all"><i className="fas fa-times text-2xl"></i></button>
              </div>
              
              <form onSubmit={handleUpdate} className="flex-grow flex flex-col overflow-hidden">
                <div className="p-6 md:p-10 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-8 flex-grow">
                  <div className="md:col-span-5 space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha Registro</label>
                        <input type="date" value={state.selectedIncidencia.Registro} onChange={(e) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Registro: e.target.value } }))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:border-primary outline-none" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Centro</label>
                        <SearchableSelect 
                          options={centros}
                          value={state.selectedIncidencia.Centro}
                          onChange={(val) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Centro: val } }))}
                          placeholder="Escriba centro..."
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre / Título</label>
                      <input type="text" value={state.selectedIncidencia.Nombre} onChange={(e) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Nombre: e.target.value } }))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:border-primary outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operador</label>
                        <input type="text" value={state.selectedIncidencia.Operador} onChange={(e) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Operador: e.target.value } }))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:border-primary outline-none" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Responsable</label>
                        <input type="text" value={state.selectedIncidencia.Responsable} onChange={(e) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Responsable: e.target.value } }))} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold focus:border-primary outline-none" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archivo de Respaldo</label>
                      <div className="flex gap-2">
                        <input type="text" value={state.selectedIncidencia.Archivo} onChange={(e) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Archivo: e.target.value } }))} placeholder="URL del archivo..." className="flex-grow px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-primary" />
                        <button type="button" onClick={handleAttachDrive} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl border border-slate-200 transition-colors"><i className="fab fa-google-drive"></i></button>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 bg-primary-soft p-5 rounded-2xl border border-primary/10">
                      <input type="checkbox" id="det-term" className="w-6 h-6 rounded-lg text-primary cursor-pointer" checked={state.selectedIncidencia.Terminada} onChange={(e) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Terminada: e.target.checked } }))} />
                      <label htmlFor="det-term" className="text-sm font-black text-slate-700 uppercase tracking-widest cursor-pointer select-none">Marcar como Finalizada</label>
                    </div>
                    <button type="button" onClick={() => setShowDeleteConfirm(true)} className="w-full py-3 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all">Eliminar Registro</button>
                  </div>

                  <div className="md:col-span-7 flex flex-col space-y-3 min-h-[400px]">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Detalles de la Incidencia</label>
                    <RichTextEditor 
                      value={state.selectedIncidencia.Incidencia} 
                      onChange={(html) => setState(prev => ({ ...prev, selectedIncidencia: { ...prev.selectedIncidencia!, Incidencia: html } }))} 
                    />
                  </div>
                </div>
                
                <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-4 shrink-0">
                  <button type="button" onClick={() => setState(prev => ({ ...prev, view: 'list', selectedIncidencia: null }))} className="px-8 py-4 text-slate-400 font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-slate-200 transition-all">Cerrar</button>
                  <button type="submit" disabled={isUpdating} className="px-10 py-4 bg-primary text-white font-black uppercase tracking-widest text-xs rounded-2xl hover:bg-primary-dark shadow-xl min-w-[200px] transition-all">
                    {isUpdating ? <i className="fas fa-circle-notch fa-spin mr-3"></i> : <i className="fas fa-save mr-3"></i>}
                    Sincronizar
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {state.view === 'create' && <FormModal centros={centros} onClose={() => setState(prev => ({ ...prev, view: 'list' }))} onSubmit={handleCreate} />}
        
        <ConfirmModal 
          isOpen={showDeleteConfirm}
          title="¿Confirmar Eliminación?"
          message="Esta acción es irreversible y eliminará el registro de la base de datos de Google Sheets."
          onConfirm={handleFinalDelete}
          onCancel={() => setShowDeleteConfirm(false)}
          isLoading={isUpdating}
        />

        <CentrosModal 
          isOpen={showCentrosModal} 
          onClose={() => setShowCentrosModal(false)} 
          onSave={(list) => setCentros(list)} 
        />
      </Layout>

      <footer className="bg-slate-900 text-slate-500 py-6 border-t border-white/5 shrink-0">
        <div className="w-[99%] mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Sistema Conectado</span>
          </div>
          <div className="flex space-x-6 text-[10px] font-black uppercase tracking-widest">
            <button onClick={() => setShowCentrosModal(true)} className="hover:text-white transition-colors cursor-pointer uppercase font-black">Centros</button>
            <span className="hover:text-white transition-colors cursor-pointer">Auditoría</span>
            <span className="text-slate-700">v1.3.3</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;