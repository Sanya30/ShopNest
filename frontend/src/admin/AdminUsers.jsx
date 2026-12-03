
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/admin.css';

const AdminUsers = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/');
            return;
        }

        const fetchUsers = async () => {
            try {
                const res = await fetch('/api/auth/user', {
                    headers: {
                        Authorization: `Bearer ${user.token}`
                    }
                });

                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.message || 'Unable to fetch users');
                }

                setUsers(
                    Array.isArray(data)
                        ? data
                        : data.users || data.data || []
                );

            } catch (error) {
                console.error(error);
                alert(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchUsers();
    }, [user, navigate]);

    const filteredUsers = users.filter(item =>
        `${item.name} ${item.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="admin-container">

            <div className="admin-header">
                <div>
                    <h2 className="admin-title">Customers</h2>
                    <p className="admin-subtitle">
                        View registered ShopNest users.
                    </p>
                </div>
            </div>

            <div className="admin-section">

                <input
                    className="admin-input admin-search"
                    type="text"
                    placeholder="Search by name or email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />

                {loading ? (
                    <div className="admin-loading">Loading users...</div>
                ) : filteredUsers.length === 0 ? (
                    <div className="admin-empty">No users found.</div>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Email Verified</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map(item => (
                                    <tr key={item._id}>
                                        <td>{item.name}</td>
                                        <td>{item.email}</td>
                                        <td>{item.role}</td>
                                        <td>
                                            {item.verified ? 'Yes' : 'No'}
                                        </td>
                                        <td>
                                            {item.createdAt
                                                ? new Date(item.createdAt).toLocaleDateString()
                                                : '—'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUsers;
