import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { X, CheckCircle2, AlertCircle, Info, Zap } from 'lucide-react';

type NotificationType = 'success' | 'error' | 'info' | 'milestone';

interface Notification {
    id: string;
    message: string;
    type: NotificationType;
}

interface NotificationContextType {
    showNotification: (message: string, type: NotificationType) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const showNotification = useCallback((message: string, type: NotificationType) => {
        const id = Date.now().toString();
        setNotifications(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 5000);
    }, []);

    const removeNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    return (
        <NotificationContext.Provider value={{ showNotification }}>
            {children}
            <div className="fixed bottom-8 right-8 z-[100] space-y-4 pointer-events-none">
                {notifications.map(n => (
                    <div
                        key={n.id}
                        className={`pointer-events-auto flex items-center gap-4 p-4 rounded-xl border shadow-2xl animate-in slide-in-from-right duration-300 min-w-[320px] ${n.type === 'success' ? 'bg-green-600 border-green-500 text-white' :
                            n.type === 'milestone' ? 'bg-black border-gray-800 text-white' :
                                n.type === 'error' ? 'bg-red-600 border-red-500 text-white' :
                                    'bg-white border-gray-100 text-black'
                            }`}
                    >
                        <div className="shrink-0">
                            {n.type === 'success' && <CheckCircle2 size={18} />}
                            {n.type === 'milestone' && <Zap size={18} className="text-yellow-400" />}
                            {n.type === 'error' && <AlertCircle size={18} />}
                            {n.type === 'info' && <Info size={18} className="text-indigo-600" />}
                        </div>
                        <p className="flex-1 text-sm font-bold">{n.message}</p>
                        <button onClick={() => removeNotification(n.id)} className="opacity-50 hover:opacity-100 transition-opacity">
                            <X size={14} />
                        </button>
                    </div>
                ))}
            </div>
        </NotificationContext.Provider>
    );
};

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) throw new Error('useNotifications must be used within NotificationProvider');
    return context;
};
