
import React, { useState } from 'react';
import { Incidencia } from '../types';
import { openDrivePicker } from '../services/drivePicker';
import RichTextEditor from './RichTextEditor';
import SearchableSelect from './SearchableSelect';

interface Props {
  onClose: () => void;
  onSubmit: (data: Incidencia) => void;
  centros: string[];
}

const FormModal: React.FC<Props> = ({ onClose, onSubmit, centros }) => {
  const [formData, setFormData] = useState<Incidencia>({
    IDIncidencia: `INC-${Math.floor(1000 + Math.random() * 9000)}`,
    Nombre: "",
    Registro: new Date().toISOString().split('T')[0],
    Centro: "",
    Operador: "",
    Responsable: "",
    Incidencia: "",
    Terminada: false,
    Archivo: ""
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleAttachDrive = () => {
    openDrivePicker((url) => {
      setFormData(prev => ({ ...prev, Archivo: url }));
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[100] flex items-end md:items-center justify-center p-0 md:p-4 text-slate-800">
      <div className="bg-white rounded-t-3xl md:rounded-3xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-full max-h-[92vh] md:max-h-[90vh] animate-in slide-in-from-bottom-20 duration-300">
        <div className="p-6 bg-primary text-white flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-xl font-black uppercase tracking-tight">Nueva Incidencia</h2>
            <p className="text-[10px] font-mono opacity-80 uppercase font-bold tracking-widest italic">Apertura de Ticket Completa</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center hover:bg-white/10 rounded-full">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
          <div className="p-6 md:p-8 overflow-y-auto flex-grow flex flex-col gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">ID Generado</label>
                <input type="text" name="IDIncidencia" value={formData.IDIncidencia} readOnly className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl font-mono font-bold text-primary cursor-not-allowed outline-none" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Fecha Registro</label>
                <input type="date" name="Registro" value={formData.Registro} onChange={handleChange} required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-primary" />
              </div>
              
              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre / Título de la Incidencia</label>
                <input type="text" name="Nombre" value={formData.Nombre} onChange={handleChange} required placeholder="Describa brevemente el problema" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-primary" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Centro</label>
                <SearchableSelect 
                  options={centros}
                  value={formData.Centro}
                  onChange={(val) => setFormData(prev => ({...prev, Centro: val}))}
                  placeholder="Escriba para filtrar centros..."
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operador</label>
                <input type="text" name="Operador" value={formData.Operador} onChange={handleChange} required placeholder="Su nombre" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Responsable</label>
                <input type="text" name="Responsable" value={formData.Responsable} onChange={handleChange} required placeholder="Asignado a" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold outline-none focus:border-primary" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Archivo de Respaldo</label>
                <div className="flex gap-2">
                  <input type="text" name="Archivo" value={formData.Archivo} onChange={handleChange} placeholder="URL de Google Drive" className="flex-grow px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none" />
                  <button type="button" onClick={handleAttachDrive} className="px-4 bg-primary/10 text-primary rounded-xl border border-primary/20"><i className="fab fa-google-drive"></i></button>
                </div>
              </div>
            </div>
            
            <div className="space-y-1 min-h-[400px] flex flex-col mb-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descripción Detallada (Procesador de Texto)</label>
              <div className="flex-grow">
                <RichTextEditor 
                  value={formData.Incidencia} 
                  onChange={(html) => setFormData(prev => ({ ...prev, Incidencia: html }))} 
                  placeholder="Explique la incidencia con detalle aquí..."
                />
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col md:flex-row space-y-3 md:space-y-0 md:space-x-4 shrink-0">
            <button type="button" onClick={onClose} className="flex-1 px-6 py-4 bg-slate-200 text-slate-500 font-black rounded-2xl hover:bg-slate-300 uppercase tracking-widest text-xs transition-all">Descartar</button>
            <button type="submit" className="flex-1 px-6 py-4 bg-primary text-white font-black rounded-2xl hover:bg-primary-dark shadow-lg shadow-primary/20 uppercase tracking-widest text-xs transition-all">Crear Ticket</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormModal;
