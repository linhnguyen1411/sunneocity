import { useState, useEffect, useCallback } from 'react';
import { adminFetch } from '../../lib/api';
import { ContactRequest } from '../../types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Trash2, Phone, Mail, Calendar, MessageSquare } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

function formatContactTime(createdAt: ContactRequest['createdAt']): string {
  if (createdAt && typeof createdAt === 'object' && 'seconds' in createdAt && typeof createdAt.seconds === 'number') {
    return format(new Date(createdAt.seconds * 1000), 'dd/MM/yyyy HH:mm');
  }
  if (typeof createdAt === 'string') {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) return format(d, 'dd/MM/yyyy HH:mm');
  }
  return 'Vừa xong';
}

export default function ContactManager() {
  const [contacts, setContacts] = useState<ContactRequest[]>([]);

  const loadContacts = useCallback(async () => {
    try {
      const list = (await adminFetch('/contacts')) as ContactRequest[];
      setContacts(list);
    } catch (error) {
      console.error(error);
      toast.error('Không tải được danh sách liên hệ');
    }
  }, []);

  useEffect(() => {
    void loadContacts();
  }, [loadContacts]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Xóa yêu cầu liên hệ này?')) {
      try {
        await adminFetch(`/contacts/${id}`, { method: 'DELETE' });
        toast.success('Đã xóa yêu cầu');
        await loadContacts();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Lỗi khi xóa');
      }
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Yêu cầu tư vấn ({contacts.length})</h2>
      
      <div className="grid grid-cols-1 gap-4">
        {contacts.length > 0 ? (
          contacts.map((contact) => (
            <Card key={contact.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <h3 className="font-bold text-lg">{contact.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatContactTime(contact.createdAt)}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                      <a href={`tel:${contact.phone}`} className="flex items-center gap-1 hover:text-sky-600">
                        <Phone className="w-4 h-4" /> {contact.phone}
                      </a>
                      {contact.email && (
                        <a href={`mailto:${contact.email}`} className="flex items-center gap-1 hover:text-sky-600">
                          <Mail className="w-4 h-4" /> {contact.email}
                        </a>
                      )}
                    </div>

                    {contact.message && (
                      <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700 flex gap-2">
                        <MessageSquare className="w-4 h-4 mt-1 shrink-0 text-slate-400" />
                        <p>{contact.message}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center">
                    <Button variant="outline" size="icon" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(contact.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="text-center py-12 text-slate-400 italic bg-white rounded-xl border border-dashed">
            Chưa có yêu cầu tư vấn nào.
          </div>
        )}
      </div>
    </div>
  );
}
