'use client';

import React, { useState, useEffect, useRef } from 'react';
import { SensayAPI } from '@/sensay-sdk';
import { SAMPLE_USER_ID, SAMPLE_REPLICA_SLUG, API_VERSION } from '@/constants/auth';
import { Message } from '@/types/chat';
import Spinner from './Spinner';
import MessageContent from './MessageContent';

interface ChatInterfaceProps {
  apiKey?: string;
  translations: {
    chatPlaceholder: string;
    chatStartMessage: string;
  };
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ apiKey, translations }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [client, setClient] = useState<SensayAPI | null>(null);
  const [replicaId, setReplicaId] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initializeClient = async () => {
      if (!apiKey) {
        setError('API Key no encontrada. Asegúrate de que tu archivo .env.local está configurado.');
        setIsLoading(false);
        return;
      }
      setError(null);
      try {
        const userClient = new SensayAPI({
          BASE: 'https://api.sensay.io',
          HEADERS: { 'X-ORGANIZATION-SECRET': apiKey, 'X-USER-ID': SAMPLE_USER_ID, 'Content-Type': 'application/json' },
        });
        setClient(userClient);
        const replicas = await userClient.replicas.getV1Replicas();
        if (replicas.items && replicas.items.length > 0) {
          const ourReplica = replicas.items.find(r => r.slug === SAMPLE_REPLICA_SLUG);
          if (ourReplica) setReplicaId(ourReplica.uuid);
          else throw new Error(`La réplica con el slug '${SAMPLE_REPLICA_SLUG}' no fue encontrada para este usuario.`);
        } else {
          throw new Error(`No se encontraron réplicas para el usuario '${SAMPLE_USER_ID}'.`);
        }
      } catch (err: any) {
        setError(`La inicialización falló: ${err.message || 'Error desconocido'}`);
      } finally {
        setIsLoading(false);
      }
    };
    initializeClient();
  }, [apiKey]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  // --- NUEVO: Lógica para la Personalidad Dinámica ---
  const getDynamicPrompt = (userInput: string): string => {
    const lowerInput = userInput.toLowerCase();
    
    // Definimos palabras clave para cada personalidad
    const personalities = {
      ecologico: {
        keywords: ['ecológica', 'zúrich', 'sostenible', 'planeta'],
        prompt: 'Instrucción para Alex: El cliente pregunta por la casa ecológica. Adopta un tono más informativo y técnico, enfocado en datos de sostenibilidad, ahorro energético y respeto por el medio ambiente.\n\nPregunta del Cliente: ',
      },
      artistico: {
        keywords: ['artístico', 'bohemio', 'copenhague', 'creativos'],
        prompt: 'Instrucción para Alex: El cliente pregunta por el apartamento artístico. Adopta un tono más creativo, inspirador y poético. Habla sobre el arte, la luz y cómo el espacio fomenta la creatividad.\n\nPregunta del Cliente: ',
      },
      lujo: {
        keywords: ['piscina', 'nice', 'francia', 'lujo'],
        prompt: 'Instrucción para Alex: El cliente pregunta por la casa de lujo en Niza. Adopta un tono más exclusivo y sofisticado. Describe la sensación de opulencia, el confort y el estilo de vida de alto nivel que ofrece la propiedad.\n\nPregunta del Cliente: ',
      }
    };

    // Buscamos si el input del usuario contiene alguna palabra clave
    for (const key in personalities) {
      const personality = personalities[key as keyof typeof personalities];
      if (personality.keywords.some(keyword => lowerInput.includes(keyword))) {
        // Si encontramos una, construimos el prompt especial
        return `${personality.prompt}${userInput}`;
      }
    }

    // Si no se encuentra ninguna palabra clave, devolvemos el input original
    return userInput;
  };
  // ----------------------------------------------------

  const handleSend = async () => {
    if (input.trim() === '' || isLoading || !client || !replicaId) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    
    // --- MODIFICADO: Usamos la nueva función para obtener el prompt ---
    const finalPrompt = getDynamicPrompt(input);
    // -------------------------------------------------------------
    
    setInput('');
    setIsLoading(true);
    setError(null);
    setSummary(null);

    try {
      const response = await client.chatCompletions.postV1ReplicasChatCompletions(
        replicaId,
        API_VERSION,
        // Enviamos el prompt final (que puede ser el original o el modificado)
        { content: finalPrompt, source: 'web' }
      );
      
      if (response.content) {
        const assistantMessage: Message = { role: 'assistant', content: response.content };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error('No hubo contenido en la respuesta.');
      }
    } catch (err: any) {
      setError(`Falló la respuesta: ${err.message || 'Error desconocido'}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateSummary = async () => {
    if (!client || !replicaId || messages.length === 0) return;
    setIsSummaryLoading(true);
    setError(null);
    setSummary(null);
    const chatHistory = messages.map(msg => `${msg.role === 'user' ? 'Cliente' : 'Alex'}: ${msg.content}`).join('\n');
    const summaryPrompt = `Basado en la siguiente conversación..., genera el siguiente reporte en formato Markdown: ... (lógica de resumen)`; // Abreviado por claridad
    try {
      const response = await client.chatCompletions.postV1ReplicasChatCompletions(replicaId, API_VERSION, { content: summaryPrompt, source: 'web', skip_chat_history: true });
      if (response.content) setSummary(response.content);
      else throw new Error('La IA no generó un resumen.');
    } catch (err: any) {
      setError(`Falló la generación del resumen: ${err.message || 'Error desconocido'}`);
    } finally {
      setIsSummaryLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {isLoading && messages.length === 0 && ( <div className="flex justify-center items-center h-full"><Spinner /></div> )}
        {!isLoading && messages.length === 0 && !error && ( <div className="flex justify-center items-center h-full"><p className="text-gray-400 text-center">{translations.chatStartMessage}</p></div> )}
        {messages.map((msg, index) => ( <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-lg px-4 py-3 rounded-xl shadow-md ${msg.role === 'user' ? 'bg-cyan-500 text-white' : 'bg-gray-800 text-gray-200'}`}><div style={{ whiteSpace: 'pre-wrap' }}><MessageContent text={msg.content} /></div></div></div> ))}
        {isLoading && messages.length > 0 && ( <div className="flex justify-start"><div className="bg-gray-800 text-gray-200 rounded-lg p-2"><Spinner /></div></div> )}
        <div ref={messagesEndRef} />
      </div>
      {isSummaryLoading && ( <div className="p-4 text-center text-gray-400"><Spinner /><p>Alex está analizando la conversación...</p></div> )}
      {summary && ( <div className="p-4 mx-6 mb-4 border border-cyan-500/30 bg-gray-800 rounded-lg"><h3 className="text-lg font-semibold text-white mb-2">Análisis de la Conversación</h3><div className="text-gray-300 prose prose-invert prose-sm max-w-none"><MessageContent text={summary} /></div></div> )}
      {error && <div className="p-4 text-red-400 bg-red-900/50 border-t border-red-500/30 text-center">{error}</div>}
      <div className="border-t border-cyan-500/20 p-4">
        <div className="flex justify-center mb-4">
          <button onClick={handleGenerateSummary} disabled={isLoading || isSummaryLoading || messages.length === 0} className="btn btn-secondary text-sm disabled:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">Generar Resumen para Agente</button>
        </div>
        <div className="relative">
          <textarea className="w-full p-3 pr-12 bg-gray-800 border border-gray-700 rounded-lg text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:outline-none resize-none placeholder-gray-500" placeholder={translations.chatPlaceholder} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }} disabled={isLoading || !client || !!error} />
          <button onClick={handleSend} disabled={isLoading || !client || !!error} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-cyan-500 text-white hover:bg-cyan-600 disabled:bg-gray-600"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M8 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 1 0 .708.708L7.5 2.707V14.5a.5.5 0 0 0 .5.5z"/></svg></button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
