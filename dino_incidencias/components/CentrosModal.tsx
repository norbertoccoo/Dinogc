
import React, { useState, useEffect } from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (centros: string[]) => void;
}

const CentrosModal: React.FC<Props> = ({ isOpen, onClose, onSave }) => {
  const [text, setText] = useState("");

  useEffect(() => {
    if (isOpen) {
      const saved = localStorage.getItem('sgi_centros_config');
      if (saved) {
        const list = JSON.parse(saved);
        setText(list.join('\n'));
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const list = text.split('\n').map(c => c.trim()).filter(c => c.length > 0);
    localStorage.setItem('sgi_centros_config', JSON.stringify(list));
    onSave(list);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-[400] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 bg-primary text-white flex justify-between items-center">
          <h3 className="text-xl font-black uppercase tracking-tight">Gestionar Centros</h3>
          <button onClick={onClose} className="hover:opacity-70"><i className="fas fa-times"></i></button>
        </div>
        <div className="p-6">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Pega un nombre por línea:</label>
          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-sm outline-none focus:border-primary resize-none"
            placeholder="Centro Madrid&#10;Centro Barcelona&#10;Oficina Norte..."
          ></textarea>
        </div>
        <div className="bg-slate-50 p-6 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 text-slate-400 font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-slate-200">Cancelar</button>
          <button onClick={handleSave} className="flex-1 py-3 bg-primary text-white font-black uppercase tracking-widest text-[10px] rounded-xl shadow-lg hover:bg-primary-dark">Guardar Centros</button>
        </div>
      </div>
    </div>
  );
};

export default CentrosModal;
