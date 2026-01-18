
import React, { useEffect, useRef } from 'react';

interface Props {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

declare const Quill: any;

const RichTextEditor: React.FC<Props> = ({ value, onChange, placeholder }) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const quillInstance = useRef<any>(null);

  useEffect(() => {
    if (editorRef.current && !quillInstance.current) {
      quillInstance.current = new Quill(editorRef.current, {
        theme: 'snow',
        placeholder: placeholder || 'Escriba los detalles aquí...',
        modules: {
          toolbar: [
            // Configuración de botones individuales para encabezados
            [{ 'header': '1' }, { 'header': '2' }, { 'header': '3' }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
            ['link', 'clean']
          ]
        }
      });

      quillInstance.current.on('text-change', () => {
        const html = quillInstance.current.root.innerHTML;
        onChange(html);
      });
    }

    // Actualizar contenido si cambia externamente (solo si es diferente para evitar loops)
    if (quillInstance.current && value !== quillInstance.current.root.innerHTML) {
      quillInstance.current.root.innerHTML = value || '';
    }
  }, [value]);

  return (
    <div className="flex flex-col h-full overflow-hidden rounded-3xl border border-slate-200 shadow-inner">
      <div ref={editorRef} />
    </div>
  );
};

export default RichTextEditor;
