import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { getErrorMessage } from '../utils/http';

export default function AcceptInvitePage() {
    const [sp] = useSearchParams();
    const nav = useNavigate();
    const token = sp.get('token') || '';
    const [msg, setMsg] = useState('Joining group…');

    useEffect(() => {
        if (!token) {
            setMsg('Invalid invite link.');
            return;
        }
        api.post('/groups/invites/join', null, { params: { token } })
            .then(res => {
                const g = res.data;
                setMsg('Joined! Redirecting…');
                setTimeout(() => nav(`/groups/${g.id}`), 400);
            })
            .catch(err => setMsg(getErrorMessage(err, 'Failed to join via invite.')));
    }, [token, nav]);

    return (
        <div className="min-h-[60vh] flex items-center justify-center">
            <div className="bg-white border border-stroke rounded-card shadow-soft p-8">
                <div className="text-xl">{msg}</div>
            </div>
        </div>
    );
}
